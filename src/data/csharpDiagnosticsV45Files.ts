import { SolutionFile } from './projectTypes';

export const csharpDiagnosticsV45Files: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/Modules/NtfsAdsCheckerService.cs',
    name: 'NtfsAdsCheckerService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Файловий менеджер / ADS',
    summary: 'Читання та безпечне видалення прихованих потоків NTFS Alternate Data Streams (Zone.Identifier тощо) через Win32 API.',
    content: `using System.Runtime.InteropServices;
using System.Text;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record AdsStreamInfo(string Name, long SizeBytes, string Preview);

public sealed class NtfsAdsCheckerService
{
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct WIN32_FIND_STREAM_DATA
    {
        public long StreamSize;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 296)]
        public string cStreamName;
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr FindFirstStreamW(string lpFileName, int infoLevel, out WIN32_FIND_STREAM_DATA lpFindStreamData, int dwFlags);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool FindNextStreamW(IntPtr hFindStream, out WIN32_FIND_STREAM_DATA lpFindStreamData);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool FindClose(IntPtr hFindFile);

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool DeleteFileW(string lpFileName);

    public SafeResult<IReadOnlyList<AdsStreamInfo>> ListStreams(string filePath)
    {
        var streams = new List<AdsStreamInfo>();
        try
        {
            var handle = FindFirstStreamW(filePath, 0, out var data, 0);
            if (handle == new IntPtr(-1))
                return SafeResult<IReadOnlyList<AdsStreamInfo>>.Ok(streams);

            try
            {
                do
                {
                    if (string.Equals(data.cStreamName, "::$DATA", StringComparison.OrdinalIgnoreCase))
                        continue;

                    var cleanName = data.cStreamName.TrimStart(':');
                    if (cleanName.EndsWith(":$DATA", StringComparison.OrdinalIgnoreCase))
                        cleanName = cleanName[..^6];

                    var preview = ReadStreamPreview(filePath, cleanName, 2048);
                    streams.Add(new AdsStreamInfo(cleanName, data.StreamSize, preview));
                } while (FindNextStreamW(handle, out data));
            }
            finally
            {
                FindClose(handle);
            }

            return SafeResult<IReadOnlyList<AdsStreamInfo>>.Ok(streams);
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<AdsStreamInfo>>.Fail($"ADS scan error: {ex.Message}");
        }
    }

    public string ReadStreamPreview(string filePath, string streamName, int maxBytes = 2048)
    {
        try
        {
            using var fs = new FileStream($"{filePath}:{streamName}", FileMode.Open, FileAccess.Read, FileShare.ReadWrite);
            var buffer = new byte[Math.Min(maxBytes, (int)Math.Max(0, fs.Length))];
            var read = fs.Read(buffer, 0, buffer.Length);
            return Encoding.UTF8.GetString(buffer, 0, read);
        }
        catch (Exception ex)
        {
            return $"[Unreadable: {ex.Message}]";
        }
    }

    public SafeResult<bool> DeleteStream(string filePath, string streamName, bool safeModeActive)
    {
        if (safeModeActive)
            return SafeResult<bool>.Fail("Safe Mode active: ADS deletion is blocked.");

        try
        {
            var ok = DeleteFileW($"{filePath}:{streamName}");
            return ok
                ? SafeResult<bool>.Ok(true)
                : SafeResult<bool>.Fail($"DeleteFileW failed: Win32={Marshal.GetLastWin32Error()}");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"ADS delete error: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/HostsDnsAuditService.cs',
    name: 'HostsDnsAuditService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'NHelper / DNS & Hosts',
    summary: 'Аудит файлу hosts з підсвіткою нестандартних записів, автоматичним бекапом перед змінами та читанням локального DNS-кешу.',
    content: `using System.Diagnostics;
using System.Text.RegularExpressions;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record HostsAuditRow(int LineNumber, string Raw, string Ip, string Domain, bool IsStandard, bool IsSuspicious, string Reason);
public sealed record DnsCacheRow(string Domain, string ResolvedIp, string RecordType, int TtlSeconds);

public sealed class HostsDnsAuditService
{
    private static readonly string HostsPath = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.System), "drivers", "etc", "hosts");

    private static readonly string BackupDir = Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "NetWatchV4", "Backups", "Hosts");

    public SafeResult<string> CreateBackup(string reason)
    {
        try
        {
            Directory.CreateDirectory(BackupDir);
            var target = Path.Combine(BackupDir, $"hosts_{DateTime.UtcNow:yyyyMMdd_HHmmss}.bak");
            File.Copy(HostsPath, target, overwrite: true);
            return SafeResult<string>.Ok(target);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Hosts backup failed ({reason}): {ex.Message}");
        }
    }

    public SafeResult<IReadOnlyList<HostsAuditRow>> AuditHostsFile()
    {
        try
        {
            var lines = File.ReadAllLines(HostsPath);
            var rows = new List<HostsAuditRow>(lines.Length);
            for (var i = 0; i < lines.Length; i++)
            {
                var raw = lines[i];
                var trimmed = raw.Trim();
                if (string.IsNullOrEmpty(trimmed) || trimmed.StartsWith('#'))
                    continue;

                var body = trimmed.Split('#')[0].Trim();
                var parts = Regex.Split(body, @"\\s+");
                if (parts.Length < 2) continue;

                var ip = parts[0];
                var domain = string.Join(" ", parts.Skip(1));
                var std = (ip is "127.0.0.1" or "::1") && domain.Equals("localhost", StringComparison.OrdinalIgnoreCase);
                var suspicious = !std && (ip is not ("0.0.0.0" or "127.0.0.1" or "::1")
                    || domain.Contains("microsoft", StringComparison.OrdinalIgnoreCase)
                    || domain.Contains("update", StringComparison.OrdinalIgnoreCase)
                    || domain.Contains("defender", StringComparison.OrdinalIgnoreCase));

                rows.Add(new HostsAuditRow(i + 1, raw, ip, domain, std, suspicious,
                    std ? "Standard loopback" : suspicious ? "Non-standard / security redirect" : "Custom entry"));
            }
            return SafeResult<IReadOnlyList<HostsAuditRow>>.Ok(rows);
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<HostsAuditRow>>.Fail($"Hosts audit error: {ex.Message}");
        }
    }

    public SafeResult<bool> SaveHostsWithBackup(string content, bool safeModeActive)
    {
        if (safeModeActive)
            return SafeResult<bool>.Fail("Safe Mode active: modifying hosts is blocked.");

        var backup = CreateBackup("pre-save");
        if (!backup.Success)
            return SafeResult<bool>.Fail(backup.Error ?? "Backup failed.");

        try
        {
            File.WriteAllText(HostsPath, content);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Hosts save failed: {ex.Message}");
        }
    }

    public async Task<SafeResult<string>> ReadDnsCacheRawAsync(CancellationToken ct = default)
    {
        try
        {
            var psi = new ProcessStartInfo("ipconfig.exe", "/displaydns")
            {
                RedirectStandardOutput = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            };
            using var proc = Process.Start(psi);
            if (proc is null) return SafeResult<string>.Fail("Failed to start ipconfig.");
            var output = await proc.StandardOutput.ReadToEndAsync(ct);
            await proc.WaitForExitAsync(ct);
            return SafeResult<string>.Ok(output);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"DNS cache error: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/ServicesTasksAuditorService.cs',
    name: 'ServicesTasksAuditorService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'AutoRun / Services & Tasks',
    summary: 'Аудит служб Windows і завдань Планувальника з фільтром «Підозрілі» (запуск із Temp/AppData або без цифрового підпису).',
    content: `using System.Security.Cryptography.X509Certificates;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record PersistenceAuditItem(
    string Category,
    string Name,
    string CommandPath,
    bool IsSigned,
    string Signer,
    bool IsTempOrAppData,
    bool IsSuspicious
);

public sealed class ServicesTasksAuditorService
{
    public static bool IsTempOrAppData(string command)
    {
        var low = command.ToLowerInvariant();
        return low.Contains(@"\\temp\\")
            || low.Contains(@"\\appdata\\local\\temp")
            || low.Contains(@"\\appdata\\roaming\\");
    }

    public static (bool IsSigned, string Signer) VerifyFileSignature(string exePath)
    {
        try
        {
            if (!File.Exists(exePath))
                return (false, "File not found");

            using var cert = X509Certificate.CreateFromSignedFile(exePath);
            using var x509 = new X509Certificate2(cert);
            return (true, x509.GetNameInfo(X509NameType.SimpleName, false) ?? "Signed");
        }
        catch
        {
            return (false, "Unsigned");
        }
    }

    public IReadOnlyList<PersistenceAuditItem> FilterSuspicious(IEnumerable<PersistenceAuditItem> items) =>
        items.Where(i => i.IsSuspicious || i.IsTempOrAppData || !i.IsSigned).ToList();
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/HashHistoryService.cs',
    name: 'HashHistoryService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Hash History',
    summary: 'Локальне сховище історії SHA-256 (хеш, шлях, вердикт, тег, дата) у SQLite або JSON без зовнішніх API-запитів.',
    content: `using System.Text.Json;
using Microsoft.Data.Sqlite;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record HashHistoryRecord(
    string Sha256,
    string FilePath,
    string Verdict,
    string Tag,
    string CheckedAtUtc
);

public sealed class HashHistoryService
{
    private readonly string _connectionString;

    public HashHistoryService(string dbPath)
    {
        _connectionString = $"Data Source={dbPath}";
        EnsureSchema();
    }

    private void EnsureSchema()
    {
        using var conn = new SqliteConnection(_connectionString);
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = @"
CREATE TABLE IF NOT EXISTS hash_history (
    sha256 TEXT PRIMARY KEY,
    file_path TEXT NOT NULL,
    verdict TEXT NOT NULL DEFAULT 'Unknown',
    tag TEXT NOT NULL DEFAULT '',
    checked_at_utc TEXT NOT NULL
);";
        cmd.ExecuteNonQuery();
    }

    public void Upsert(HashHistoryRecord record)
    {
        using var conn = new SqliteConnection(_connectionString);
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = @"
INSERT INTO hash_history (sha256, file_path, verdict, tag, checked_at_utc)
VALUES ($sha, $path, $verdict, $tag, $ts)
ON CONFLICT(sha256) DO UPDATE SET
    file_path = excluded.file_path,
    verdict = excluded.verdict,
    tag = excluded.tag,
    checked_at_utc = excluded.checked_at_utc;";
        cmd.Parameters.AddWithValue("$sha", record.Sha256);
        cmd.Parameters.AddWithValue("$path", record.FilePath);
        cmd.Parameters.AddWithValue("$verdict", record.Verdict);
        cmd.Parameters.AddWithValue("$tag", record.Tag);
        cmd.Parameters.AddWithValue("$ts", record.CheckedAtUtc);
        cmd.ExecuteNonQuery();
    }

    public SafeResult<string> ExportJson(string targetPath, IReadOnlyList<HashHistoryRecord> rows)
    {
        try
        {
            var json = JsonSerializer.Serialize(rows, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(targetPath, json);
            return SafeResult<string>.Ok(targetPath);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Hash history export error: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/EventTimelineService.cs',
    name: 'EventTimelineService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Timeline',
    summary: 'Зведена хронологічна стрічка подій (процес → мережа → реєстр/файл) із фільтрацією за PID, категорією та пошуком.',
    content: `using System.Collections.Concurrent;

namespace NetWatch.Core.Services.Modules;

public sealed record UnifiedTimelineEvent(
    DateTime TimestampUtc,
    int Pid,
    string ProcessName,
    string Category, // process | network | registry | file
    string Action,
    string Target,
    string Severity  // info | warn | alert
);

public sealed class EventTimelineService
{
    private readonly ConcurrentQueue<UnifiedTimelineEvent> _events = new();
    private const int MaxEvents = 2000;

    public void Append(UnifiedTimelineEvent ev)
    {
        _events.Enqueue(ev);
        while (_events.Count > MaxEvents && _events.TryDequeue(out _)) { }
    }

    public IReadOnlyList<UnifiedTimelineEvent> Query(int? pid = null, string? category = null, string? search = null)
    {
        IEnumerable<UnifiedTimelineEvent> q = _events;

        if (pid.HasValue)
            q = q.Where(e => e.Pid == pid.Value);

        if (!string.IsNullOrWhiteSpace(category) && !category.Equals("all", StringComparison.OrdinalIgnoreCase))
            q = q.Where(e => e.Category.Equals(category, StringComparison.OrdinalIgnoreCase));

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            q = q.Where(e =>
                e.ProcessName.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                e.Action.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                e.Target.Contains(term, StringComparison.OrdinalIgnoreCase) ||
                e.Pid.ToString().Contains(term));
        }

        return q.OrderByDescending(e => e.TimestampUtc).ToList();
    }
}
`,
  },
];
