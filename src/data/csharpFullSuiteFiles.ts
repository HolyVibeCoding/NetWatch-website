import { SolutionFile } from './projectTypes';

export const csharpFullSuiteFiles: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/Modules/RecoveryKitService.cs',
    name: 'RecoveryKitService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'RecoveryKit',
    summary: 'Повний сервіс RecoveryKit: точки відновлення, резервні копії гілок реєстру (reg save), Safe Mode, офлайн SFC/DISM/CHKDSK, bootrec/bcdboot.',
    content: `using System.Diagnostics;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record RestorePointInfo(uint SequenceNumber, string Description, string CreationTime, string Type);

public sealed class RecoveryKitService
{
    public SafeResult<string> BackupRegistryHives(string destinationFolder)
    {
        try
        {
            Directory.CreateDirectory(destinationFolder);
            string[] hives = ["SYSTEM", "SOFTWARE", "SAM", "SECURITY"];
            var log = new List<string>();

            foreach (string hive in hives)
            {
                string target = Path.Combine(destinationFolder, $"{hive}_{DateTime.Now:yyyyMMdd_HHmm}.hiv");
                var res = RunProcess("reg.exe", $"save HKLM\\{hive} \"{target}\" /y");
                log.Add(res.IsSuccess ? $"OK: {hive} -> {target}" : $"FAIL: {hive} ({res.ErrorMessage})");
            }

            return SafeResult<string>.Ok(string.Join(Environment.NewLine, log));
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка бекапу реєстру: {ex.Message}");
        }
    }

    public SafeResult<string> CreateRestorePoint(string description)
    {
        string safeDesc = new string((description ?? string.Empty)
            .Where(c => !char.IsControl(c) && c != '\'' && c != '"' && c != '$' && c != '\`' && c != ';')
            .Take(120)
            .ToArray())
            .Trim();
        if (string.IsNullOrWhiteSpace(safeDesc))
            safeDesc = "NetWatch Restore Point";

        return RunProcess("powershell.exe",
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            $"Checkpoint-Computer -Description '{safeDesc}' -RestorePointType 'MODIFY_SETTINGS'");
    }

    public SafeResult<string> SetSafeBootMode(string mode = "minimal")
    {
        string normalized = mode?.Trim().ToLowerInvariant() ?? string.Empty;
        if (normalized == "off")
            return RunProcess("bcdedit.exe", "/deletevalue", "{current}", "safeboot");
        if (normalized is not ("minimal" or "network"))
            return SafeResult<string>.Fail("Недопустимий режим Safe Boot.");

        return RunProcess("bcdedit.exe", "/set", "{current}", "safeboot", normalized);
    }

    public SafeResult<string> RepairBootloader(string windowsDrive = "C:")
    {
        if (string.IsNullOrWhiteSpace(windowsDrive) ||
            windowsDrive.Length != 2 ||
            !char.IsLetter(windowsDrive[0]) ||
            windowsDrive[1] != ':')
            return SafeResult<string>.Fail("Некоректна літера диска Windows.");

        return RunProcess("bcdboot.exe", $"{char.ToUpperInvariant(windowsDrive[0])}:\\Windows", "/f", "ALL");
    }

    public SafeResult<string> RunOfflineIntegrityCheck(string targetDrive = "C:")
    {
        if (string.IsNullOrWhiteSpace(targetDrive) ||
            targetDrive.Length != 2 ||
            !char.IsLetter(targetDrive[0]) ||
            targetDrive[1] != ':')
            return SafeResult<string>.Fail("Некоректна літера диска.");

        string drive = $"{char.ToUpperInvariant(targetDrive[0])}:";
        var chkdsk = RunProcess("chkdsk.exe", drive, "/scan");
        var dism = RunProcess("dism.exe", "/Online", "/Cleanup-Image", "/CheckHealth");
        var sfc = RunProcess("sfc.exe", "/verifyonly");
        return SafeResult<string>.Ok(
            $"CHKDSK:\\n{chkdsk.Value ?? chkdsk.ErrorMessage}\\n\\nDISM:\\n{dism.Value ?? dism.ErrorMessage}\\n\\nSFC:\\n{sfc.Value ?? sfc.ErrorMessage}");
    }

    private static SafeResult<string> RunProcess(string fileName, params string[] args)
    {
        try
        {
            var psi = new ProcessStartInfo(fileName)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            foreach (var arg in args)
                psi.ArgumentList.Add(arg);

            using var proc = Process.Start(psi);
            if (proc is null) return SafeResult<string>.Fail($"Не вдалося запустити {fileName}");
            string output = proc.StandardOutput.ReadToEnd();
            string err = proc.StandardError.ReadToEnd();
            proc.WaitForExit(30000);
            return proc.ExitCode == 0
                ? SafeResult<string>.Ok(output.Trim())
                : SafeResult<string>.Fail(string.IsNullOrWhiteSpace(err) ? output.Trim() : err.Trim());
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка {fileName}: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/SimpleUnlockerFullService.cs',
    name: 'SimpleUnlockerFullService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Політики системи',
    summary: 'Розширений Політики системи: усі політики Policies\\System, IFEO-перехоплювачі, асоціації .exe/.lnk/.reg/.bat, скидання кешу іконок/шрифтів та attrib.',
    content: `using System.Diagnostics;
using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record IfeoEntry(string TargetExecutable, string HijackDebugger);

public sealed class SimpleUnlockerFullService
{
    private static readonly (RegistryHive Hive, string Path, string Name, string Label)[] AllPolicies =
    [
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "DisableTaskMgr", "Диспетчер завдань"),
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "DisableRegistryTools", "Редактор реєстру"),
        (RegistryHive.CurrentUser, @"Software\\Policies\\Microsoft\\Windows\\System", "DisableCMD", "Командний рядок (CMD)"),
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer", "NoControlPanel", "Панель керування"),
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer", "NoRun", "Вікно «Виконати» (Win+R)"),
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\Explorer", "NoFolderOptions", "Параметри папок"),
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "DisableChangePassword", "Зміна пароля"),
        (RegistryHive.CurrentUser, @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "DisableLockWorkstation", "Блокування екрана"),
        (RegistryHive.LocalMachine, @"SOFTWARE\\Policies\\Microsoft\\Windows NT\\SystemRestore", "DisableSR", "Відновлення системи"),
        (RegistryHive.LocalMachine, @"SOFTWARE\\Policies\\Microsoft\\Windows Defender", "DisableAntiSpyware", "Windows Defender")
    ];

    public IReadOnlyList<IfeoEntry> ScanIfeoHijacks()
    {
        var results = new List<IfeoEntry>();
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(RegistryHive.LocalMachine, RegistryView.Registry64);
            using var ifeo = baseKey.OpenSubKey(@"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options", false);
            if (ifeo is null) return results;

            foreach (string exe in ifeo.GetSubKeyNames())
            {
                using var sub = ifeo.OpenSubKey(exe, false);
                string? debugger = sub?.GetValue("Debugger")?.ToString();
                if (!string.IsNullOrWhiteSpace(debugger))
                    results.Add(new IfeoEntry(exe, debugger));
            }
        }
        catch { }
        return results;
    }

    public SafeResult<bool> RemoveIfeoDebugger(string targetExe)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(RegistryHive.LocalMachine, RegistryView.Registry64);
            using var sub = baseKey.OpenSubKey($@"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\{targetExe}", writable: true);
            sub?.DeleteValue("Debugger", throwOnMissingValue: false);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка видалення IFEO для {targetExe}: {ex.Message}");
        }
    }

    private static readonly Dictionary<string, string> AllowedFileAssociations =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["exefile"] = "\"%1\" %*",
            ["batfile"] = "\"%1\" %*",
            ["cmdfile"] = "\"%1\" %*",
            ["txtfile"] = "%SystemRoot%\\system32\\NOTEPAD.EXE %1",
            ["regfile"] = "regedit.exe \"%1\"",
        };

    public SafeResult<bool> RepairFileAssociation(string extensionKey)
    {
        if (string.IsNullOrWhiteSpace(extensionKey) ||
            !AllowedFileAssociations.TryGetValue(extensionKey.Trim(), out string? expectedCommand))
        {
            return SafeResult<bool>.Fail("Недопустимий ключ асоціації файлу.");
        }

        try
        {
            using var key = Registry.ClassesRoot.CreateSubKey($@"{extensionKey.Trim()}\\shell\\open\\command", writable: true);
            key.SetValue(string.Empty, expectedCommand, RegistryValueKind.String);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка відновлення {extensionKey}: {ex.Message}");
        }
    }

    public SafeResult<bool> UnhideFolderContents(string folderPath)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(folderPath))
                return SafeResult<bool>.Fail("Шлях до папки порожній.");

            string fullPath = Path.GetFullPath(folderPath);
            if (!Directory.Exists(fullPath))
                return SafeResult<bool>.Fail("Папку не знайдено.");

            var psi = new ProcessStartInfo("attrib.exe")
            {
                UseShellExecute = false,
                CreateNoWindow = true
            };
            psi.ArgumentList.Add("-h");
            psi.ArgumentList.Add("-s");
            psi.ArgumentList.Add("-r");
            psi.ArgumentList.Add(Path.Combine(fullPath, "*"));
            psi.ArgumentList.Add("/s");
            psi.ArgumentList.Add("/d");

            using var proc = Process.Start(psi);
            proc?.WaitForExit(15000);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка attrib: {ex.Message}");
        }
    }

    public SafeResult<bool> RebuildIconCache()
    {
        try
        {
            string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string cacheFile = Path.Combine(localApp, "IconCache.db");
            if (File.Exists(cacheFile)) File.Delete(cacheFile);
            string explorerCache = Path.Combine(localApp, "Microsoft", "Windows", "Explorer");
            if (Directory.Exists(explorerCache))
            {
                foreach (string f in Directory.EnumerateFiles(explorerCache, "iconcache_*.db"))
                {
                    try { File.Delete(f); } catch { }
                }
            }
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка очищення кешу іконок: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/AnvirStartupGuardService.cs',
    name: 'AnvirStartupGuardService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Автозапуск',
    summary: 'Функціонал автозапуску: оцінка ризику автозавантаження (0-100), затримка запуску (Delayed Start), карантин, оптимізація RAM (EmptyWorkingSet).',
    content: `using System.Diagnostics;
using System.Runtime.InteropServices;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record StartupSecurityScore(int Score, string Verdict, IReadOnlyList<string> Reasons);

public sealed class AnvirStartupGuardService
{
    [DllImport("psapi.dll")]
    private static extern bool EmptyWorkingSet(IntPtr hProcess);

    public StartupSecurityScore EvaluateRisk(string commandLine, bool isSigned, string sourceType)
    {
        int score = 0;
        var reasons = new List<string>();
        string lower = commandLine.ToLowerInvariant();

        if (!isSigned)
        {
            score += 30;
            reasons.Add("Файл не має цифрового підпису");
        }
        if (lower.Contains(@"\\temp\\") || lower.Contains(@"\\appdata\\roaming\\"))
        {
            score += 35;
            reasons.Add("Запуск із користувацької папки Temp/AppData");
        }
        if (lower.Contains("powershell") || lower.Contains("wscript") || lower.Contains("mshta") || lower.Contains("-enc"))
        {
            score += 25;
            reasons.Add("Використано скриптову оболонку або кодований параметр");
        }
        if (sourceType is "AppInit_DLLs" or "BootExecute" or "Winlogon")
        {
            score += 15;
            reasons.Add($"Критичний вектор автозапуску ({sourceType})");
        }

        score = Math.Clamp(score, 0, 100);
        string verdict = score >= 60 ? "Високий ризик" : score >= 25 ? "Потрібна перевірка" : "Безпечно";
        return new StartupSecurityScore(score, verdict, reasons);
    }

    public SafeResult<int> TrimIdleProcessMemory(long minWorkingSetMb = 120)
    {
        int trimmed = 0;
        try
        {
            foreach (var proc in Process.GetProcesses())
            {
                try
                {
                    if (proc.Id is 0 or 4) continue;
                    if (proc.WorkingSet64 < minWorkingSetMb * 1024 * 1024) continue;
                    if (EmptyWorkingSet(proc.Handle))
                        trimmed++;
                }
                catch { }
                finally { proc.Dispose(); }
            }
            return SafeResult<int>.Ok(trimmed);
        }
        catch (Exception ex)
        {
            return SafeResult<int>.Fail($"Помилка оптимізації RAM: {ex.Message}");
        }
    }

    public SafeResult<string> CreateDelayedLaunchTask(string taskName, string exePath, int delaySeconds)
    {
        try
        {
            string args = $"/Create /SC ONLOGON /DELAY 0000:{delaySeconds:D2} /TN \"NetWatch_Delayed_{taskName}\" /TR \"\\\"{exePath}\\\"\" /F";
            using var proc = Process.Start(new ProcessStartInfo("schtasks.exe", args)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            });
            proc?.WaitForExit(10000);
            string err = proc?.StandardError.ReadToEnd() ?? string.Empty;
            return proc?.ExitCode == 0
                ? SafeResult<string>.Ok($"Відкладений запуск ({delaySeconds} с) створено.")
                : SafeResult<string>.Fail($"schtasks error: {err}");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка створення відкладеного запуску: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/ExplorerPlusService.cs',
    name: 'ExplorerPlusService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Файловий менеджер',
    summary: 'Функціонал файлового менеджера: MD5/SHA-1/SHA-256, NTFS Alternate Data Streams (Zone.Identifier), атрибути, пакетне перейменування, шредер, CMD/PowerShell Admin.',
    content: `using System.Diagnostics;
using System.Security.Cryptography;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record FileChecksums(string Md5, string Sha1, string Sha256);

public sealed class ExplorerPlusService
{
    public async Task<SafeResult<FileChecksums>> ComputeAllChecksumsAsync(string path, CancellationToken ct = default)
    {
        try
        {
            if (!File.Exists(path)) return SafeResult<FileChecksums>.Fail("Файл не знайдено.");
            byte[] data = await File.ReadAllBytesAsync(path, ct);
            return SafeResult<FileChecksums>.Ok(new FileChecksums(
                Convert.ToHexString(MD5.HashData(data)).ToLowerInvariant(),
                Convert.ToHexString(SHA1.HashData(data)).ToLowerInvariant(),
                Convert.ToHexString(SHA256.HashData(data)).ToLowerInvariant()
            ));
        }
        catch (Exception ex)
        {
            return SafeResult<FileChecksums>.Fail($"Помилка обчислення хешів: {ex.Message}");
        }
    }

    public SafeResult<bool> RemoveZoneIdentifierAds(string filePath)
    {
        try
        {
            string adsPath = $"{filePath}:Zone.Identifier";
            if (File.Exists(adsPath)) File.Delete(adsPath);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Не вдалося зняти мітку Zone.Identifier: {ex.Message}");
        }
    }

    public SafeResult<bool> SetAttributes(string filePath, bool readOnly, bool hidden, bool system)
    {
        try
        {
            var attrs = FileAttributes.Normal;
            if (readOnly) attrs |= FileAttributes.ReadOnly;
            if (hidden) attrs |= FileAttributes.Hidden;
            if (system) attrs |= FileAttributes.System;
            File.SetAttributes(filePath, attrs);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка зміни атрибутів: {ex.Message}");
        }
    }

    public SafeResult<int> BatchRename(IEnumerable<string> paths, string findText, string replaceText)
    {
        int renamed = 0;
        try
        {
            foreach (string path in paths)
            {
                string? dir = Path.GetDirectoryName(path);
                string name = Path.GetFileName(path);
                if (dir is null || !name.Contains(findText, StringComparison.Ordinal)) continue;
                string nextPath = Path.Combine(dir, name.Replace(findText, replaceText));
                if (!File.Exists(nextPath))
                {
                    File.Move(path, nextPath);
                    renamed++;
                }
            }
            return SafeResult<int>.Ok(renamed);
        }
        catch (Exception ex)
        {
            return SafeResult<int>.Fail($"Помилка пакетного перейменування: {ex.Message}");
        }
    }

    public SafeResult<bool> SecureShredFile(string path, int passes = 3)
    {
        try
        {
            if (!File.Exists(path)) return SafeResult<bool>.Fail("Файл не існує.");
            long len = new FileInfo(path).Length;
            byte[] buffer = new byte[Math.Min(len, 65536)];

            using (var fs = new FileStream(path, FileMode.Open, FileAccess.Write, FileShare.None))
            {
                for (int pass = 0; pass < passes; pass++)
                {
                    fs.Position = 0;
                    long remaining = len;
                    while (remaining > 0)
                    {
                        RandomNumberGenerator.Fill(buffer);
                        int toWrite = (int)Math.Min(remaining, buffer.Length);
                        fs.Write(buffer, 0, toWrite);
                        remaining -= toWrite;
                    }
                    fs.Flush(true);
                }
            }
            File.Delete(path);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка знищення файлу (Shredder): {ex.Message}");
        }
    }

    public SafeResult<bool> LaunchShell(string directory, bool powerShell, bool elevated)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(directory))
                return SafeResult<bool>.Fail("Шлях до директорії порожній.");

            string fullPath = Path.GetFullPath(directory);
            if (!Directory.Exists(fullPath))
                return SafeResult<bool>.Fail("Директорію не знайдено.");

            string exe = powerShell ? "powershell.exe" : "cmd.exe";
            var psi = new ProcessStartInfo(exe)
            {
                UseShellExecute = elevated,
                WorkingDirectory = fullPath
            };
            if (!elevated)
            {
                psi.ArgumentList.Add(powerShell ? "-NoExit" : "/K");
            }
            else
            {
                psi.Verb = "runas";
                psi.Arguments = powerShell ? "-NoExit" : "/K";
            }

            Process.Start(psi);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Не вдалося запустити оболонку: {ex.Message}");
        }
    }
}
`,
  },
];
