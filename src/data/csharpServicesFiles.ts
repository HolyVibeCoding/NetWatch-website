import { SolutionFile } from './projectTypes';

export const csharpServicesFiles: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/FilterEnricherService.cs',
    name: 'FilterEnricherService.cs',
    folder: 'src/NetWatch.Core/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Enricher',
    summary: 'Фільтр локальних IP, кеш TTL, опційний офлайн MaxMind GeoIP2, reverse DNS та перевірка цифрового підпису .exe.',
    content: `using System.Collections.Concurrent;
using System.Net;
using System.Net.Http;
using System.Net.Http.Json;
using System.Net.Sockets;
using System.Security.Cryptography.X509Certificates;
using System.Text.Json.Serialization;
using MaxMind.GeoIP2;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services;

public sealed class FilterEnricherService : IConnectionEnricher, IDisposable
{
    private readonly HttpClient _httpClient;
    private readonly DatabaseReader? _geoIpReader;
    private readonly TimeSpan _cacheTtl = TimeSpan.FromMinutes(30);
    private readonly ConcurrentDictionary<string, EnrichmentInfo> _ipCache = new();
    private readonly ConcurrentDictionary<string, (bool IsSigned, string Signer, DateTimeOffset At)> _sigCache = new();

    // Локальне обмеження паралельних операцій збагачення (зовнішні GeoIP HTTP-запити вимкнено)
    private readonly SemaphoreSlim _rateGate = new(2, 2);
    private readonly Queue<DateTimeOffset> _requestTimestamps = new();
    private readonly object _rateLock = new();
    private const int MaxRequestsPerMinute = 35;

    public FilterEnricherService(HttpClient? httpClient = null, string? maxMindMmdbPath = null)
    {
        _httpClient = httpClient ?? new HttpClient { Timeout = TimeSpan.FromSeconds(4) };

        if (!string.IsNullOrWhiteSpace(maxMindMmdbPath) && File.Exists(maxMindMmdbPath))
        {
            try
            {
                _geoIpReader = new DatabaseReader(maxMindMmdbPath);
            }
            catch
            {
                // Якщо .mmdb пошкоджено або недоступно — працюємо в офлайн-режимі без визначення країни
                _geoIpReader = null;
            }
        }
    }

    public bool IsLocalIp(string ipAddress)
    {
        if (string.IsNullOrWhiteSpace(ipAddress) || ipAddress == "*")
            return true;

        if (!IPAddress.TryParse(ipAddress, out var ip))
            return true;

        if (IPAddress.IsLoopback(ip) || ip.Equals(IPAddress.Any) || ip.Equals(IPAddress.IPv6Any))
            return true;

        if (ip.IsIPv6LinkLocal || ip.IsIPv6SiteLocal || ip.IsIPv6Multicast)
            return true;

        if (ip.AddressFamily == AddressFamily.InterNetwork)
        {
            byte[] b = ip.GetAddressBytes();
            if (b[0] == 10) return true;                                  // 10.0.0.0/8
            if (b[0] == 127) return true;                                 // 127.0.0.0/8
            if (b[0] == 169 && b[1] == 254) return true;                  // Link-local
            if (b[0] == 172 && b[1] >= 16 && b[1] <= 31) return true;     // 172.16.0.0/12
            if (b[0] == 192 && b[1] == 168) return true;                  // 192.168.0.0/16
            if (b[0] >= 224) return true;                                 // Multicast / Reserved
        }

        return false;
    }

    public async Task<EnrichmentInfo> EnrichAsync(
        string remoteIp,
        string executablePath,
        CancellationToken ct = default)
    {
        var (isSigned, signer) = CheckDigitalSignatureCached(executablePath);

        if (IsLocalIp(remoteIp))
        {
            return new EnrichmentInfo("Local", "Локальна мережа", "LAN", true, isSigned, signer, DateTimeOffset.UtcNow);
        }

        if (_ipCache.TryGetValue(remoteIp, out var cached) &&
            DateTimeOffset.UtcNow - cached.CachedAtUtc < _cacheTtl)
        {
            return cached with { IsSigned = isSigned, SignerName = signer };
        }

        string domain = await ResolveReverseDnsAsync(remoteIp, ct);
        var (country, code) = await ResolveGeoIpAsync(remoteIp, ct);

        var info = new EnrichmentInfo(
            string.IsNullOrWhiteSpace(domain) ? remoteIp : domain,
            country,
            code,
            false,
            isSigned,
            signer,
            DateTimeOffset.UtcNow);

        _ipCache[remoteIp] = info;
        return info;
    }

    private async Task<string> ResolveReverseDnsAsync(string ip, CancellationToken ct)
    {
        try
        {
            using var timeoutCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            timeoutCts.CancelAfter(TimeSpan.FromMilliseconds(1200));
            var entry = await Dns.GetHostEntryAsync(ip).WaitAsync(timeoutCts.Token);
            return entry.HostName;
        }
        catch
        {
            return string.Empty;
        }
    }

    private async Task<(string Country, string Code)> ResolveGeoIpAsync(string ip, CancellationToken ct)
    {
        // 1. Локальна база MaxMind.GeoIP2 (швидко, без мережі та лімітів)
        if (_geoIpReader is not null)
        {
            try
            {
                var resp = _geoIpReader.Country(ip);
                string name = resp.Country.Name ?? "Невідомо";
                string code = resp.Country.IsoCode ?? "??";
                return (name, code);
            }
            catch
            {
                // Зовнішні запити вимкнено: повертаємо офлайн-статус
            }
        }

        // 2. Зовнішні незашифровані HTTP-запити вимкнено:
        //    для офлайн-визначення країни використовується локальна база GeoLite2-Country.mmdb.
        return ("Офлайн (без БД GeoIP)", "—");
    }

    private bool TryAcquireRateLimitSlot()
    {
        var now = DateTimeOffset.UtcNow;
        lock (_rateLock)
        {
            while (_requestTimestamps.Count > 0 && now - _requestTimestamps.Peek() > TimeSpan.FromMinutes(1))
                _requestTimestamps.Dequeue();

            if (_requestTimestamps.Count >= MaxRequestsPerMinute)
                return false;

            _requestTimestamps.Enqueue(now);
            return true;
        }
    }

    private (bool IsSigned, string Signer) CheckDigitalSignatureCached(string exePath)
    {
        if (string.IsNullOrWhiteSpace(exePath))
            return (false, "Шлях недоступний");

        if (_sigCache.TryGetValue(exePath, out var cached) &&
            DateTimeOffset.UtcNow - cached.At < TimeSpan.FromHours(2))
        {
            return (cached.IsSigned, cached.Signer);
        }

        try
        {
            if (!File.Exists(exePath))
                return (false, "Файл відсутній");

            // Для повної перевірки ланцюга довіри в Stage 2 можна додати WinVerifyTrust (wintrust.dll)
#pragma warning disable SYSLIB0057
            using var cert = X509Certificate.CreateFromSignedFile(exePath);
#pragma warning restore SYSLIB0057
            using var cert2 = new X509Certificate2(cert);
            string subject = cert2.GetNameInfo(X509NameType.SimpleName, false) ?? cert2.Subject;
            _sigCache[exePath] = (true, subject, DateTimeOffset.UtcNow);
            return (true, subject);
        }
        catch
        {
            _sigCache[exePath] = (false, "Не підписано", DateTimeOffset.UtcNow);
            return (false, "Не підписано");
        }
    }

    public void Dispose()
    {
        _geoIpReader?.Dispose();
        _rateGate.Dispose();
    }

    private sealed record IpApiResponse(
        [property: JsonPropertyName("status")] string? Status,
        [property: JsonPropertyName("country")] string? Country,
        [property: JsonPropertyName("countryCode")] string? CountryCode
    );
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/ConnectionAnalyzer.cs',
    name: 'ConnectionAnalyzer.cs',
    folder: 'src/NetWatch.Core/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Analyzer',
    summary: 'Евристичний аналізатор ризиків: NEW з’єднання, запуск із Temp/AppData, рідкісні порти, підозрілий Parent PID, Allowlist.',
    content: `using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services;

public sealed class ConnectionAnalyzer : IConnectionAnalyzer
{
    private readonly HashSet<string> _seenBaseline = new(StringComparer.OrdinalIgnoreCase);

    private static readonly HashSet<int> CommonPorts =
    [
        20, 21, 22, 25, 53, 80, 110, 123, 143, 443, 465, 587, 993, 995, 1900, 3389, 5353, 8080, 8443
    ];

    private static readonly HashSet<string> SuspiciousChildren = new(StringComparer.OrdinalIgnoreCase)
    {
        "powershell.exe", "pwsh.exe", "cmd.exe", "wscript.exe", "cscript.exe", "mshta.exe", "rundll32.exe"
    };

    private static readonly HashSet<string> OfficeOrBrowserParents = new(StringComparer.OrdinalIgnoreCase)
    {
        "winword.exe", "excel.exe", "powerpnt.exe", "outlook.exe", "chrome.exe", "msedge.exe", "firefox.exe"
    };

    public void Analyze(IReadOnlyList<ConnectionEntry> connections, IReadOnlyCollection<AllowlistEntry> allowlist)
    {
        foreach (var entry in connections)
        {
            var flags = RiskFlags.None;
            var notes = new List<string>();

            bool isAllowed = allowlist.Any(a =>
                (!string.IsNullOrWhiteSpace(a.ExecutablePath) &&
                 string.Equals(a.ExecutablePath, entry.ExecutablePath, StringComparison.OrdinalIgnoreCase)) ||
                (!string.IsNullOrWhiteSpace(a.ProcessName) &&
                 string.Equals(a.ProcessName, entry.ProcessName, StringComparison.OrdinalIgnoreCase) &&
                 (string.IsNullOrWhiteSpace(a.RemoteIp) || a.RemoteIp == entry.RemoteAddress)));

            if (isAllowed)
            {
                entry.Flags = RiskFlags.Allowlisted;
                entry.RiskSummary = "Allowlist";
                continue;
            }

            if (!_seenBaseline.Contains(entry.UniqueKey))
            {
                flags |= RiskFlags.NewConnection;
                notes.Add("NEW");
                _seenBaseline.Add(entry.UniqueKey);
            }

            string pathLower = entry.ExecutablePath.ToLowerInvariant();
            if (pathLower.Contains(@"\temp\") ||
                pathLower.Contains(@"\appdata\local\temp") ||
                pathLower.Contains(@"\appdata\roaming\"))
            {
                flags |= RiskFlags.TempOrAppData;
                notes.Add("Temp/AppData");
            }

            if (!entry.IsLocal && entry.RemotePort > 0 && !CommonPorts.Contains(entry.RemotePort))
            {
                flags |= RiskFlags.RarePort;
                notes.Add($"Рідкісний порт :{entry.RemotePort}");
            }

            if (!entry.IsSigned && !string.IsNullOrWhiteSpace(entry.ExecutablePath))
            {
                flags |= RiskFlags.UnsignedBinary;
                notes.Add("Без підпису");
            }

            if (SuspiciousChildren.Contains(entry.ProcessName) &&
                OfficeOrBrowserParents.Contains(entry.ParentProcessName))
            {
                flags |= RiskFlags.SuspiciousParent;
                notes.Add($"Батько: {entry.ParentProcessName}");
            }

            entry.Flags = flags;
            entry.RiskSummary = notes.Count == 0 ? "Норма" : string.Join(" · ", notes);
        }
    }

    public void ResetBaseline() => _seenBaseline.Clear();
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/SqliteStorageService.cs',
    name: 'SqliteStorageService.cs',
    folder: 'src/NetWatch.Core/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Storage',
    summary: 'Збереження логів з’єднань, Allowlist, тегів процесів і аудиту в SQLite (Microsoft.Data.Sqlite) + експорт CSV / JSONL.',
    content: `using System.Text;
using System.Text.Json;
using Microsoft.Data.Sqlite;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services;

public sealed class SqliteStorageService : IStorageService
{
    private readonly string _connectionString;

    public SqliteStorageService(string? customDbPath = null)
    {
        string appDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "NetWatchV4");
        Directory.CreateDirectory(appDir);
        string dbPath = customDbPath ?? Path.Combine(appDir, "netwatch.db");
        _connectionString = new SqliteConnectionStringBuilder { DataSource = dbPath }.ToString();
    }

    public async Task InitializeAsync(CancellationToken ct = default)
    {
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync(ct);

        const string sql = """
            CREATE TABLE IF NOT EXISTS allowlist (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                process_name TEXT NOT NULL,
                executable_path TEXT NOT NULL DEFAULT '',
                remote_ip TEXT NOT NULL DEFAULT '',
                reason TEXT NOT NULL DEFAULT '',
                created_at_utc TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS process_tags (
                executable_path TEXT PRIMARY KEY,
                tag TEXT NOT NULL,
                updated_at_utc TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS audit_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp_utc TEXT NOT NULL,
                level TEXT NOT NULL,
                source TEXT NOT NULL,
                message TEXT NOT NULL,
                process_id INTEGER NULL,
                remote_ip TEXT NULL
            );

            CREATE TABLE IF NOT EXISTS connection_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                captured_at_utc TEXT NOT NULL,
                protocol TEXT NOT NULL,
                process_name TEXT NOT NULL,
                pid INTEGER NOT NULL,
                parent_pid INTEGER NOT NULL,
                local_endpoint TEXT NOT NULL,
                remote_endpoint TEXT NOT NULL,
                state TEXT NOT NULL,
                domain TEXT NOT NULL,
                country_code TEXT NOT NULL,
                is_signed INTEGER NOT NULL,
                risk_summary TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_conn_captured ON connection_logs(captured_at_utc);
            CREATE INDEX IF NOT EXISTS idx_audit_time ON audit_events(timestamp_utc);
            """;

        await using var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        await cmd.ExecuteNonQueryAsync(ct);
    }

    public async Task LogConnectionsAsync(IEnumerable<ConnectionEntry> entries, CancellationToken ct = default)
    {
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync(ct);
        await using var tx = await conn.BeginTransactionAsync(ct);

        const string sql = """
            INSERT INTO connection_logs
            (captured_at_utc, protocol, process_name, pid, parent_pid, local_endpoint, remote_endpoint, state, domain, country_code, is_signed, risk_summary)
            VALUES ($ts, $proto, $proc, $pid, $ppid, $local, $remote, $state, $domain, $cc, $signed, $risk);
            """;

        await using var cmd = conn.CreateCommand();
        cmd.CommandText = sql;
        cmd.Transaction = (SqliteTransaction)tx;

        foreach (var e in entries)
        {
            cmd.Parameters.Clear();
            cmd.Parameters.AddWithValue("$ts", DateTimeOffset.UtcNow.ToString("O"));
            cmd.Parameters.AddWithValue("$proto", e.Protocol.ToString());
            cmd.Parameters.AddWithValue("$proc", e.ProcessName);
            cmd.Parameters.AddWithValue("$pid", e.ProcessId);
            cmd.Parameters.AddWithValue("$ppid", e.ParentProcessId);
            cmd.Parameters.AddWithValue("$local", e.LocalEndpoint);
            cmd.Parameters.AddWithValue("$remote", e.RemoteEndpoint);
            cmd.Parameters.AddWithValue("$state", e.State);
            cmd.Parameters.AddWithValue("$domain", e.Domain);
            cmd.Parameters.AddWithValue("$cc", e.CountryCode);
            cmd.Parameters.AddWithValue("$signed", e.IsSigned ? 1 : 0);
            cmd.Parameters.AddWithValue("$risk", e.RiskSummary);
            await cmd.ExecuteNonQueryAsync(ct);
        }

        await tx.CommitAsync(ct);
    }

    public async Task LogAuditAsync(string level, string source, string message, int? pid = null, string? remoteIp = null)
    {
        try
        {
            await using var conn = new SqliteConnection(_connectionString);
            await conn.OpenAsync();
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = """
                INSERT INTO audit_events (timestamp_utc, level, source, message, process_id, remote_ip)
                VALUES ($ts, $lvl, $src, $msg, $pid, $ip);
                """;
            cmd.Parameters.AddWithValue("$ts", DateTimeOffset.UtcNow.ToString("O"));
            cmd.Parameters.AddWithValue("$lvl", level);
            cmd.Parameters.AddWithValue("$src", source);
            cmd.Parameters.AddWithValue("$msg", message);
            cmd.Parameters.AddWithValue("$pid", (object?)pid ?? DBNull.Value);
            cmd.Parameters.AddWithValue("$ip", (object?)remoteIp ?? DBNull.Value);
            await cmd.ExecuteNonQueryAsync();
        }
        catch
        {
            // Журнал не повинен ламати основний робочий цикл
        }
    }

    public async Task<IReadOnlyList<AuditLogEntry>> GetRecentLogsAsync(int limit = 150, CancellationToken ct = default)
    {
        var items = new List<AuditLogEntry>();
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync(ct);
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            SELECT id, timestamp_utc, level, source, message, process_id, remote_ip
            FROM audit_events
            ORDER BY id DESC
            LIMIT $limit;
            """;
        cmd.Parameters.AddWithValue("$limit", limit);

        await using var reader = await cmd.ExecuteReaderAsync(ct);
        while (await reader.ReadAsync(ct))
        {
            items.Add(new AuditLogEntry(
                reader.GetInt64(0),
                DateTimeOffset.Parse(reader.GetString(1)),
                reader.GetString(2),
                reader.GetString(3),
                reader.GetString(4),
                reader.IsDBNull(5) ? null : reader.GetInt32(5),
                reader.IsDBNull(6) ? null : reader.GetString(6)
            ));
        }

        return items;
    }

    public async Task<IReadOnlyList<AllowlistEntry>> GetAllowlistAsync(CancellationToken ct = default)
    {
        var list = new List<AllowlistEntry>();
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync(ct);
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT id, process_name, executable_path, remote_ip, reason, created_at_utc FROM allowlist ORDER BY id DESC;";
        await using var reader = await cmd.ExecuteReaderAsync(ct);
        while (await reader.ReadAsync(ct))
        {
            list.Add(new AllowlistEntry(
                reader.GetInt64(0),
                reader.GetString(1),
                reader.GetString(2),
                reader.GetString(3),
                reader.GetString(4),
                DateTimeOffset.Parse(reader.GetString(5))
            ));
        }
        return list;
    }

    public async Task AddAllowlistAsync(string processName, string executablePath, string remoteIp, string reason)
    {
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO allowlist (process_name, executable_path, remote_ip, reason, created_at_utc)
            VALUES ($proc, $path, $ip, $reason, $ts);
            """;
        cmd.Parameters.AddWithValue("$proc", processName);
        cmd.Parameters.AddWithValue("$path", executablePath);
        cmd.Parameters.AddWithValue("$ip", remoteIp);
        cmd.Parameters.AddWithValue("$reason", reason);
        cmd.Parameters.AddWithValue("$ts", DateTimeOffset.UtcNow.ToString("O"));
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task RemoveAllowlistAsync(long id)
    {
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "DELETE FROM allowlist WHERE id = $id;";
        cmd.Parameters.AddWithValue("$id", id);
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task SetProcessTagAsync(string executablePath, string tag)
    {
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = """
            INSERT INTO process_tags (executable_path, tag, updated_at_utc)
            VALUES ($path, $tag, $ts)
            ON CONFLICT(executable_path) DO UPDATE SET tag = $tag, updated_at_utc = $ts;
            """;
        cmd.Parameters.AddWithValue("$path", executablePath);
        cmd.Parameters.AddWithValue("$tag", tag);
        cmd.Parameters.AddWithValue("$ts", DateTimeOffset.UtcNow.ToString("O"));
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<Dictionary<string, string>> GetProcessTagsAsync()
    {
        var dict = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        await using var conn = new SqliteConnection(_connectionString);
        await conn.OpenAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = "SELECT executable_path, tag FROM process_tags;";
        await using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
            dict[reader.GetString(0)] = reader.GetString(1);
        return dict;
    }

    public async Task ExportCsvAsync(string filePath, IEnumerable<ConnectionEntry> entries, CancellationToken ct = default)
    {
        var sb = new StringBuilder();
        sb.AppendLine("Protocol,Process,PID,ParentPID,LocalEndpoint,RemoteEndpoint,State,Domain,Country,Signed,Signer,Risk,Path");

        foreach (var e in entries)
        {
            sb.AppendLine(string.Join(",",
                Csv(e.Protocol.ToString()),
                Csv(e.ProcessName),
                e.ProcessId,
                e.ParentProcessId,
                Csv(e.LocalEndpoint),
                Csv(e.RemoteEndpoint),
                Csv(e.State),
                Csv(e.Domain),
                Csv(e.Country),
                e.IsSigned ? "true" : "false",
                Csv(e.SignerName),
                Csv(e.RiskSummary),
                Csv(e.ExecutablePath)));
        }

        await File.WriteAllTextAsync(filePath, sb.ToString(), new UTF8Encoding(true), ct);
    }

    public async Task ExportJsonlAsync(string filePath, IEnumerable<ConnectionEntry> entries, CancellationToken ct = default)
    {
        await using var writer = new StreamWriter(filePath, false, Encoding.UTF8);
        foreach (var e in entries)
        {
            ct.ThrowIfCancellationRequested();
            string line = JsonSerializer.Serialize(e);
            await writer.WriteLineAsync(line);
        }
    }

    private static string Csv(string value)
    {
        if (string.IsNullOrEmpty(value)) return "\"\"";
        return $"\"{value.Replace("\"", "\"\"")}\"";
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/SystemSafetyService.cs',
    name: 'SystemSafetyService.cs',
    folder: 'src/NetWatch.Core/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Безпечні системні дії з повним try/catch: SHA-256, KillProcessTree, OpenContainingFolder, MoveFileEx (Reboot Delete).',
    content: `using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services;

public sealed class SystemSafetyService : ISystemSafetyService
{
    private const int MOVEFILE_DELAY_UNTIL_REBOOT = 0x4;

    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    private static extern bool MoveFileEx(string lpExistingFileName, string? lpNewFileName, int dwFlags);

    public async Task<SafeResult<string>> ComputeSha256Async(string filePath, CancellationToken ct = default)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(filePath) || !File.Exists(filePath))
                return SafeResult<string>.Fail("Файл не знайдено або шлях недоступний.");

            await using var stream = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            byte[] hash = await SHA256.HashDataAsync(stream, ct);
            return SafeResult<string>.Ok(Convert.ToHexString(hash).ToLowerInvariant());
        }
        catch (UnauthorizedAccessException)
        {
            return SafeResult<string>.Fail("Відмовлено в доступі до файлу. Запустіть від імені адміністратора.");
        }
        catch (IOException ex)
        {
            return SafeResult<string>.Fail($"Помилка читання файлу: {ex.Message}");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Не вдалося обчислити SHA-256: {ex.Message}");
        }
    }

    public SafeResult<bool> KillProcessTree(int pid)
    {
        if (pid is 0 or 4)
            return SafeResult<bool>.Fail("Завершення критичних процесів ядра Windows заблоковано.");

        try
        {
            using var process = Process.GetProcessById(pid);
            process.Kill(entireProcessTree: true);
            return SafeResult<bool>.Ok(true);
        }
        catch (UnauthorizedAccessException)
        {
            return SafeResult<bool>.Fail("Недостатньо прав для завершення процесу.");
        }
        catch (Win32Exception ex)
        {
            return SafeResult<bool>.Fail($"Системна помилка завершення (Win32 {ex.NativeErrorCode}): {ex.Message}");
        }
        catch (ArgumentException)
        {
            return SafeResult<bool>.Fail("Процес уже завершено.");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Не вдалося завершити процес PID {pid}: {ex.Message}");
        }
    }

    public SafeResult<bool> OpenContainingFolder(string filePath)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(filePath))
                return SafeResult<bool>.Fail("Шлях до виконуваного файлу порожній.");

            string fullPath = Path.GetFullPath(filePath);
            if (File.Exists(fullPath))
            {
                var psi = new ProcessStartInfo("explorer.exe")
                {
                    UseShellExecute = false
                };
                psi.ArgumentList.Add($"/select,{fullPath}");
                Process.Start(psi);
                return SafeResult<bool>.Ok(true);
            }

            string? dir = Path.GetDirectoryName(fullPath);
            if (!string.IsNullOrWhiteSpace(dir) && Directory.Exists(dir))
            {
                var psi = new ProcessStartInfo("explorer.exe")
                {
                    UseShellExecute = false
                };
                psi.ArgumentList.Add(dir);
                Process.Start(psi);
                return SafeResult<bool>.Ok(true);
            }

            return SafeResult<bool>.Fail("Папку не знайдено.");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Не вдалося відкрити провідник: {ex.Message}");
        }
    }

    public SafeResult<bool> ScheduleDeleteOnReboot(string filePath)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(filePath) || !File.Exists(filePath))
                return SafeResult<bool>.Fail("Файл не існує.");

            bool ok = MoveFileEx(filePath, null, MOVEFILE_DELAY_UNTIL_REBOOT);
            if (!ok)
            {
                int err = Marshal.GetLastWin32Error();
                return SafeResult<bool>.Fail($"MoveFileEx повернув помилку Win32 {err} (потрібні права адміністратора).");
            }
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка планування видалення: {ex.Message}");
        }
    }
}
`,
  },
];
