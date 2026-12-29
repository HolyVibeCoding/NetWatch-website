import { SolutionFile } from './projectTypes';

export const csharpWorkbenchV4Files: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/Modules/SnapshotDiffService.cs',
    name: 'SnapshotDiffService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Snapshots & Diff',
    summary: 'Збереження знімків стану (процеси, автозапуск, хости/порти, реєстр) у JSON/SQLite та порівняння До / Після.',
    content: `using System.Text.Json;
using Microsoft.Data.Sqlite;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record SnapshotItem(string Key, string Category, string Name, string Value, string Detail);

public sealed record SystemSnapshot(
    string Schema,
    string Id,
    string Label,
    DateTime CreatedAtUtc,
    string Host,
    IReadOnlyList<SnapshotItem> Items
);

public sealed record SnapshotDiffEntry(
    string Key,
    string Category,
    string Name,
    string Status, // new | changed | removed | unchanged
    string BeforeValue,
    string AfterValue
);

public sealed class SnapshotDiffService
{
    public SafeResult<string> ExportSnapshotJson(SystemSnapshot snapshot, string filePath)
    {
        try
        {
            var json = JsonSerializer.Serialize(snapshot, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(filePath, json);
            return SafeResult<string>.Ok(filePath);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Snapshot export error: {ex.Message}");
        }
    }

    public SafeResult<SystemSnapshot> ImportSnapshotJson(string filePath)
    {
        try
        {
            var raw = File.ReadAllText(filePath);
            var snap = JsonSerializer.Deserialize<SystemSnapshot>(raw);
            return snap is not null
                ? SafeResult<SystemSnapshot>.Ok(snap)
                : SafeResult<SystemSnapshot>.Fail("Invalid snapshot JSON format.");
        }
        catch (Exception ex)
        {
            return SafeResult<SystemSnapshot>.Fail($"Snapshot import error: {ex.Message}");
        }
    }

    public async Task<SafeResult<bool>> SaveSnapshotToSqliteAsync(string dbPath, SystemSnapshot snapshot)
    {
        try
        {
            await using var conn = new SqliteConnection($"Data Source={dbPath}");
            await conn.OpenAsync();
            await using var cmd = conn.CreateCommand();
            cmd.CommandText = """
                CREATE TABLE IF NOT EXISTS snapshots (
                    id TEXT PRIMARY KEY,
                    label TEXT NOT NULL,
                    created_at_utc TEXT NOT NULL,
                    payload_json TEXT NOT NULL
                );
                INSERT OR REPLACE INTO snapshots (id, label, created_at_utc, payload_json)
                VALUES ($id, $label, $created, $payload);
                """;
            cmd.Parameters.AddWithValue("$id", snapshot.Id);
            cmd.Parameters.AddWithValue("$label", snapshot.Label);
            cmd.Parameters.AddWithValue("$created", snapshot.CreatedAtUtc.ToString("O"));
            cmd.Parameters.AddWithValue("$payload", JsonSerializer.Serialize(snapshot));
            await cmd.ExecuteNonQueryAsync();
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"SQLite snapshot error: {ex.Message}");
        }
    }

    public IReadOnlyList<SnapshotDiffEntry> Compare(SystemSnapshot before, SystemSnapshot after)
    {
        var bMap = before.Items.ToDictionary(i => i.Key);
        var aMap = after.Items.ToDictionary(i => i.Key);
        var result = new List<SnapshotDiffEntry>();

        foreach (var (key, item) in aMap)
        {
            if (!bMap.TryGetValue(key, out var prev))
                result.Add(new(key, item.Category, item.Name, "new", "—", item.Value));
            else if (!string.Equals(prev.Value, item.Value, StringComparison.Ordinal))
                result.Add(new(key, item.Category, item.Name, "changed", prev.Value, item.Value));
            else
                result.Add(new(key, item.Category, item.Name, "unchanged", prev.Value, item.Value));
        }

        foreach (var (key, prev) in bMap)
        {
            if (!aMap.ContainsKey(key))
                result.Add(new(key, prev.Category, prev.Name, "removed", prev.Value, "—"));
        }

        return result;
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/IocRulesEngineService.cs',
    name: 'IocRulesEngineService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'IOC & Rules Engine',
    summary: 'Локальний рушій правил (domain, ip, path, sha256) із рівнями ризику та JSON імпортом/експортом.',
    content: `using System.Text.Json;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record IocRule(
    string Id,
    string Type,   // domain | ip | path | sha256
    string Pattern,
    string Risk,   // Low | Medium | High | Critical
    string Note,
    bool Enabled
);

public sealed class IocRulesEngineService
{
    public IReadOnlyList<IocRule> MatchConnection(ConnectionEntry conn, IEnumerable<IocRule> rules)
    {
        var hits = new List<IocRule>();
        foreach (var rule in rules.Where(r => r.Enabled && !string.IsNullOrWhiteSpace(r.Pattern)))
        {
            string pattern = rule.Pattern.Trim();
            bool matched = rule.Type.ToLowerInvariant() switch
            {
                "domain" => conn.Domain.Contains(pattern, StringComparison.OrdinalIgnoreCase),
                "ip" => conn.RemoteAddress.Contains(pattern, StringComparison.OrdinalIgnoreCase),
                "path" => conn.ExecutablePath.Contains(pattern, StringComparison.OrdinalIgnoreCase),
                "sha256" => (conn.Sha256Hash ?? string.Empty).Contains(pattern, StringComparison.OrdinalIgnoreCase),
                _ => false
            };
            if (matched) hits.Add(rule);
        }
        return hits;
    }

    public SafeResult<string> ExportRulesJson(IEnumerable<IocRule> rules, string filePath)
    {
        try
        {
            var json = JsonSerializer.Serialize(rules, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(filePath, json);
            return SafeResult<string>.Ok(filePath);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"IOC export failed: {ex.Message}");
        }
    }

    public SafeResult<IReadOnlyList<IocRule>> ImportRulesJson(string filePath)
    {
        try
        {
            var rules = JsonSerializer.Deserialize<List<IocRule>>(File.ReadAllText(filePath));
            return rules is not null
                ? SafeResult<IReadOnlyList<IocRule>>.Ok(rules)
                : SafeResult<IReadOnlyList<IocRule>>.Fail("Invalid IOC rules JSON.");
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<IocRule>>.Fail($"IOC import failed: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/IncidentTriageExportService.cs',
    name: 'IncidentTriageExportService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Incident Triage',
    summary: 'Формування єдиного звіту інциденту (JSON + Markdown) з метаданими, тегами, SHA-256, IOC-збігами та нотатками.',
    content: `using System.Text;
using System.Text.Json;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class IncidentTriageExportService
{
    public SafeResult<(string JsonPath, string MarkdownPath)> ExportCase(
        ConnectionEntry entry,
        IReadOnlyList<IocRule> iocMatches,
        IReadOnlyList<string> tags,
        string notes,
        string outputDirectory)
    {
        try
        {
            Directory.CreateDirectory(outputDirectory);
            string stem = $"netwatch-case-{entry.ProcessName}-{entry.ProcessId}-{DateTime.UtcNow:yyyyMMddHHmmss}";
            string jsonPath = Path.Combine(outputDirectory, $"{stem}.json");
            string mdPath = Path.Combine(outputDirectory, $"{stem}.md");

            var payload = new
            {
                schema = "netwatch.incident.v1",
                generatedAtUtc = DateTime.UtcNow.ToString("O"),
                tags,
                notes,
                entry,
                iocMatches
            };

            File.WriteAllText(jsonPath, JsonSerializer.Serialize(payload, new JsonSerializerOptions { WriteIndented = true }));

            var sb = new StringBuilder();
            sb.AppendLine($"# Incident Case: {entry.ProcessName} (PID {entry.ProcessId})");
            sb.AppendLine();
            sb.AppendLine($"- **Path:** \`{entry.ExecutablePath}\`");
            sb.AppendLine($"- **SHA-256:** \`{entry.Sha256Hash ?? "N/A"}\`");
            sb.AppendLine($"- **Endpoint:** \`{entry.Protocol} {entry.RemoteAddress}:{entry.RemotePort}\`");
            sb.AppendLine($"- **Tags:** {string.Join(", ", tags)}");
            sb.AppendLine();
            sb.AppendLine("## Analyst Notes");
            sb.AppendLine(string.IsNullOrWhiteSpace(notes) ? "_No notes_" : notes);
            File.WriteAllText(mdPath, sb.ToString());

            return SafeResult<(string, string)>.Ok((jsonPath, mdPath));
        }
        catch (Exception ex)
        {
            return SafeResult<(string, string)>.Fail($"Case export failed: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/SafeModeProfileService.cs',
    name: 'SafeModeProfileService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Safe Mode & Profiles',
    summary: 'Управління режимом Safe Mode (блокування деструктивних дій) та імпорт/експорт профілю налаштувань і Allowlist.',
    content: `using System.Text.Json;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record WorkbenchProfile(
    string Schema,
    string Language,
    bool SafeModeEnabled,
    bool HideLocalIps,
    bool IncludeUdp,
    IReadOnlyList<string> AllowlistEntries,
    IReadOnlyList<IocRule> IocRules
);

public sealed class SafeModeProfileService
{
    public bool IsSafeModeEnabled { get; private set; }

    public void EnableSafeMode() => IsSafeModeEnabled = true;

    public bool TryUnlockSafeMode(bool userConfirmed)
    {
        if (!userConfirmed) return false;
        IsSafeModeEnabled = false;
        return true;
    }

    public SafeResult<string> ExportProfile(WorkbenchProfile profile, string filePath)
    {
        try
        {
            var json = JsonSerializer.Serialize(profile, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(filePath, json);
            return SafeResult<string>.Ok(filePath);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Profile export error: {ex.Message}");
        }
    }

    public SafeResult<WorkbenchProfile> ImportProfile(string filePath)
    {
        try
        {
            var profile = JsonSerializer.Deserialize<WorkbenchProfile>(File.ReadAllText(filePath));
            return profile is not null
                ? SafeResult<WorkbenchProfile>.Ok(profile)
                : SafeResult<WorkbenchProfile>.Fail("Invalid profile JSON.");
        }
        catch (Exception ex)
        {
            return SafeResult<WorkbenchProfile>.Fail($"Profile import error: {ex.Message}");
        }
    }
}
`,
  },
];
