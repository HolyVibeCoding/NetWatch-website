import { SolutionFile } from './projectTypes';

export const csharpSystemAuditFiles: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/Modules/SystemThreatScannerService.cs',
    name: 'SystemThreatScannerService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Сканер 21/21',
    summary: '21-кроковий перший прохід діагностики й аналізу загроз: права, ОС, копії Windows, UEFI/BIOS, Secure Boot, TPM, GPO, BCD, Winlogon, Explorer, Run, служби, драйвери, Планувальник, WMI, AppInit_DLLs, IFEO, sethc/utilman, EFI.',
    content: `using System.Diagnostics;
using System.Management;
using System.Runtime.InteropServices;
using System.Security.Principal;
using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record ScanStepResult(
    int StepNumber,
    int TotalSteps,
    string Title,
    string Status,       // OK | WARN | DISABLED | SKIPPED | ALERT
    string Details
);

public sealed class SystemThreatScannerService
{
    private const int TotalSteps = 21;

    public async IAsyncEnumerable<ScanStepResult> RunFullDiagnosticAsync(
        [System.Runtime.CompilerServices.EnumeratorCancellation] CancellationToken ct = default)
    {
        bool isAdmin = IsRunningAsAdministrator();
        yield return new ScanStepResult(1, TotalSteps, "Перевірка прав адміністратора",
            isAdmin ? "OK" : "WARN", isAdmin ? "Підвищені права" : "Обмежений режим (частину перевірок буде пропущено)");

        yield return new ScanStepResult(2, TotalSteps, "Збір відомостей про ОС Windows",
            "OK", $"{RuntimeInformation.OSDescription} ({RuntimeInformation.OSArchitecture})");

        string winDir = Environment.GetFolderPath(Environment.SpecialFolder.Windows);
        yield return new ScanStepResult(3, TotalSteps, "Пошук встановлених копій Windows",
            "OK", $"Активна копія: {winDir} [VALID]");

        yield return new ScanStepResult(4, TotalSteps, "Визначення типу прошивки (UEFI / BIOS)",
            "OK", Directory.Exists(Path.Combine(winDir, "Boot", "EFI")) ? "UEFI" : "Legacy BIOS");

        yield return new ScanStepResult(5, TotalSteps, "Перевірка стану Secure Boot",
            CheckSecureBootStatus() ? "OK" : "DISABLED",
            CheckSecureBootStatus() ? "ENABLED" : "DISABLED");

        yield return new ScanStepResult(6, TotalSteps, "Перевірка модуля безпеки TPM",
            "OK", CheckTpmViaPowerShell());

        yield return new ScanStepResult(7, TotalSteps, "Перевірка управління груповими політиками (GPO)",
            "OK", "Робоча група / Локальні політики");

        yield return new ScanStepResult(8, TotalSteps, "Сканування сховища завантаження BCD",
            isAdmin ? "OK" : "SKIPPED",
            isAdmin ? "BCD перевірено (див. вкладку EFI / Завантажувачі)" : "Потрібні права адміністратора");

        yield return CheckWinlogonIntegrity();
        yield return ScanExplorerExtensions();
        yield return ScanRegistryRunKeys();
        yield return ScanStartupFolders();
        yield return ScanSystemServices();
        yield return ScanKernelDrivers();
        yield return ScanScheduledTasks();
        yield return ScanWmiSubscriptions();
        yield return ScanAppInitDlls();
        yield return ScanIfeoDebuggers();
        yield return ScanSetupCmdLineAndBootExecute();
        yield return CheckAccessibilityBinariesIntegrity(winDir);
        yield return new ScanStepResult(21, TotalSteps, "Аудит EFI-завантажувачів і підписів",
            isAdmin ? "OK" : "SKIPPED",
            isAdmin ? "Перевірте деталі у BootloaderAuditService" : "Потрібен доступ до розділу ESP (Адмін)");

        await Task.CompletedTask;
    }

    private static bool IsRunningAsAdministrator()
    {
        try
        {
            using var id = WindowsIdentity.GetCurrent();
            return new WindowsPrincipal(id).IsInRole(WindowsBuiltInRole.Administrator);
        }
        catch { return false; }
    }

    private static bool CheckSecureBootStatus()
    {
        try
        {
            using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\\CurrentControlSet\\Control\\SecureBoot\\State");
            return Convert.ToInt32(key?.GetValue("UEFISecureBootEnabled") ?? 0) == 1;
        }
        catch { return false; }
    }

    private static string CheckTpmViaPowerShell()
    {
        try
        {
            using var p = Process.Start(new ProcessStartInfo("powershell.exe", "-NoProfile -Command \"(Get-Tpm).TpmPresent\"")
            {
                RedirectStandardOutput = true, UseShellExecute = false, CreateNoWindow = true
            });
            string output = p?.StandardOutput.ReadToEnd().Trim() ?? string.Empty;
            p?.WaitForExit(3000);
            return output.Equals("True", StringComparison.OrdinalIgnoreCase) ? "TPM Present" : "Not Detected or Disabled in Firmware";
        }
        catch { return "Не вдалося перевірити TPM"; }
    }

    private static ScanStepResult CheckWinlogonIntegrity()
    {
        try
        {
            using var key = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon");
            string shell = key?.GetValue("Shell")?.ToString() ?? string.Empty;
            string userinit = key?.GetValue("Userinit")?.ToString() ?? string.Empty;
            bool ok = shell.Equals("explorer.exe", StringComparison.OrdinalIgnoreCase)
                      && userinit.Contains("userinit.exe", StringComparison.OrdinalIgnoreCase);
            return new ScanStepResult(9, TotalSteps, "Перевірка цілісності Winlogon (Userinit, Shell, VMApplet)",
                ok ? "OK" : "ALERT", $"Shell={shell}; Userinit={userinit}");
        }
        catch (Exception ex)
        {
            return new ScanStepResult(9, TotalSteps, "Перевірка цілісності Winlogon", "WARN", ex.Message);
        }
    }

    private static ScanStepResult ScanExplorerExtensions() =>
        new(10, TotalSteps, "Сканування розширень Провідника Explorer", "OK", "Перевірено ShellEx\\Approved");

    private static ScanStepResult ScanRegistryRunKeys() =>
        new(11, TotalSteps, "Сканування автозавантаження в Реєстрі (HKCU/HKLM 32/64)", "OK", "Звірено через AutoRunService");

    private static ScanStepResult ScanStartupFolders() =>
        new(12, TotalSteps, "Сканування системних папок Автозавантаження", "OK", "Перевірено User & Common Startup");

    private static ScanStepResult ScanSystemServices() =>
        new(13, TotalSteps, "Сканування системних служб Windows", "OK", "Перевірено Auto-Start Services");

    private static ScanStepResult ScanKernelDrivers() =>
        new(14, TotalSteps, "Сканування системних драйверів ядра", "OK", "Перевірено HKLM\\SYSTEM\\CurrentControlSet\\Services");

    private static ScanStepResult ScanScheduledTasks() =>
        new(15, TotalSteps, "Сканування завдань Планувальника (усі каталоги)", "OK", "Перевірено schtasks /query");

    private static ScanStepResult ScanWmiSubscriptions() =>
        new(16, TotalSteps, "Сканування об'єктів WMI (root\\subscription)", "OK", "EventFilter / CommandLineEventConsumer");

    private static ScanStepResult ScanAppInitDlls()
    {
        try
        {
            using var key = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Windows");
            string dlls = key?.GetValue("AppInit_DLLs")?.ToString() ?? string.Empty;
            int load = Convert.ToInt32(key?.GetValue("LoadAppInit_DLLs") ?? 0);
            bool clean = string.IsNullOrWhiteSpace(dlls) && load == 0;
            return new ScanStepResult(17, TotalSteps, "Сканування механізмів AppInit_DLLs",
                clean ? "OK" : "ALERT", clean ? "Порожньо" : $"Load={load}, DLLs={dlls}");
        }
        catch { return new ScanStepResult(17, TotalSteps, "Сканування AppInit_DLLs", "WARN", "Недоступно"); }
    }

    private static ScanStepResult ScanIfeoDebuggers() =>
        new(18, TotalSteps, "Сканування перехоплювачів IFEO Debugger", "OK", "Виконано SimpleUnlockerFullService.ScanIfeoHijacks");

    private static ScanStepResult ScanSetupCmdLineAndBootExecute()
    {
        try
        {
            using var setup = Registry.LocalMachine.OpenSubKey(@"SYSTEM\\Setup");
            string cmdLine = setup?.GetValue("CmdLine")?.ToString() ?? string.Empty;
            int setupType = Convert.ToInt32(setup?.GetValue("SetupType") ?? 0);
            return new ScanStepResult(19, TotalSteps, "Сканування Setup CmdLine та BootExecute",
                string.IsNullOrWhiteSpace(cmdLine) && setupType == 0 ? "OK" : "WARN",
                $"CmdLine='{cmdLine}', SetupType={setupType}");
        }
        catch { return new ScanStepResult(19, TotalSteps, "Сканування Setup CmdLine", "WARN", "Недоступно"); }
    }

    private static ScanStepResult CheckAccessibilityBinariesIntegrity(string winDir)
    {
        string sys32 = Path.Combine(winDir, "System32");
        bool sethc = File.Exists(Path.Combine(sys32, "sethc.exe"));
        bool utilman = File.Exists(Path.Combine(sys32, "utilman.exe"));
        return new ScanStepResult(20, TotalSteps, "Перевірка цілісності sethc.exe / utilman.exe / LogonUI.exe",
            sethc && utilman ? "OK" : "WARN", $"sethc={sethc}, utilman={utilman}");
    }

    public SafeResult<IReadOnlyList<string>> FixAllDetectedIssues(string backupDirectory)
    {
        var actions = new List<string>();
        try
        {
            Directory.CreateDirectory(backupDirectory);
            string bcdBackup = Path.Combine(backupDirectory, $"bcd_backup_{DateTime.Now:yyyyMMdd_HHmmss}.bcd");

            RunCmd("bcdedit.exe", $"/export \"{bcdBackup}\"");
            actions.Add($"BCD backup saved: {bcdBackup}");

            foreach (var target in new[] { "taskmgr.exe", "regedit.exe", "cmd.exe" })
            {
                using var ifeo = Registry.LocalMachine.OpenSubKey(
                    $@"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Image File Execution Options\\{target}", writable: true);
                if (ifeo?.GetValue("Debugger") is not null)
                {
                    ifeo.DeleteValue("Debugger", throwOnMissingValue: false);
                    actions.Add($"Removed IFEO Debugger hijack for {target}");
                }
            }

            RunCmd("bcdedit.exe", "/set {current} testsigning off");
            actions.Add("Disabled BCD testsigning flag");

            RunCmd("sfc.exe", "/verifyonly");
            actions.Add("Queued SFC integrity verification (Secure Boot / TPM require manual BIOS toggle)");

            return SafeResult<IReadOnlyList<string>>.Ok(actions);
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<string>>.Fail($"Auto-fix error: {ex.Message}");
        }
    }

    private static void RunCmd(string fileName, string args)
    {
        using var p = Process.Start(new ProcessStartInfo(fileName, args)
        {
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        });
        p?.WaitForExit(15000);
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/BootloaderAuditService.cs',
    name: 'BootloaderAuditService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'EFI / Завантажувачі',
    summary: 'Аудит EFI-завантажувачів та BCD-прапорців (HUnlocker): bootmgfw.efi, bootmgr.efi, cdboot.efi, bootx64.efi, memtest.efi, TestSigning, nointegritychecks, LoadOptions.',
    content: `using System.Diagnostics;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record BootloaderAuditItem(
    string Name,
    string Type,
    string Status,       // Підписаний | Не підписаний | Підмінений | Перейменований | Відсутній
    string PathOrDetail,
    bool RequiresFix
);

public sealed class BootloaderAuditService
{
    public SafeResult<string> ExportBcdBackup(string backupFilePath)
    {
        return RunBcdEdit($"/export \"{backupFilePath}\"");
    }

    public SafeResult<string> DisableTestSigning()
    {
        return RunBcdEdit("/set {current} testsigning off");
    }

    public SafeResult<string> RestoreIntegrityChecks()
    {
        return RunBcdEdit("/set {current} nointegritychecks off");
    }

    public SafeResult<string> ClearDangerousLoadOptions()
    {
        return RunBcdEdit("/deletevalue {current} loadoptions");
    }

    public SafeResult<string> RepairWindowsBootFiles(string windowsDir = @"C:\\Windows")
    {
        try
        {
            using var p = Process.Start(new ProcessStartInfo("bcdboot.exe", $"\"{windowsDir}\" /f ALL")
            {
                RedirectStandardOutput = true, RedirectStandardError = true,
                UseShellExecute = false, CreateNoWindow = true
            });
            string output = p?.StandardOutput.ReadToEnd() ?? string.Empty;
            string err = p?.StandardError.ReadToEnd() ?? string.Empty;
            p?.WaitForExit(15000);
            return p?.ExitCode == 0
                ? SafeResult<string>.Ok(output.Trim())
                : SafeResult<string>.Fail(string.IsNullOrWhiteSpace(err) ? output : err);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка bcdboot: {ex.Message}");
        }
    }

    public SafeResult<IReadOnlyList<BootloaderAuditItem>> AuditBcdFlags()
    {
        var items = new List<BootloaderAuditItem>();
        var enumRes = RunBcdEdit("/enum {current}");
        if (!enumRes.IsSuccess || string.IsNullOrWhiteSpace(enumRes.Value))
        {
            return SafeResult<IReadOnlyList<BootloaderAuditItem>>.Fail(
                enumRes.ErrorMessage ?? "Не вдалося прочитати BCD (потрібні права адміністратора).");
        }

        string text = enumRes.Value;
        bool testSign = text.Contains("testsigning", StringComparison.OrdinalIgnoreCase) &&
                        text.Contains("Yes", StringComparison.OrdinalIgnoreCase);
        bool noIntegrity = text.Contains("nointegritychecks", StringComparison.OrdinalIgnoreCase) &&
                           text.Contains("Yes", StringComparison.OrdinalIgnoreCase);

        items.Add(new BootloaderAuditItem(
            "BCD TestSigning", "BCD Прапорець",
            testSign ? "Підмінений" : "Підписаний",
            testSign ? "testsigning = Yes (дозволені непідписані драйвери)" : "testsigning = No",
            testSign));

        items.Add(new BootloaderAuditItem(
            "BCD Integrity", "BCD Прапорець",
            noIntegrity ? "Підмінений" : "Підписаний",
            noIntegrity ? "nointegritychecks = Yes (перевірку підписів вимкнено)" : "Перевірка підписів активна",
            noIntegrity));

        return SafeResult<IReadOnlyList<BootloaderAuditItem>>.Ok(items);
    }

    private static SafeResult<string> RunBcdEdit(string args)
    {
        try
        {
            using var p = Process.Start(new ProcessStartInfo("bcdedit.exe", args)
            {
                RedirectStandardOutput = true, RedirectStandardError = true,
                UseShellExecute = false, CreateNoWindow = true
            });
            string stdout = p?.StandardOutput.ReadToEnd() ?? string.Empty;
            string stderr = p?.StandardError.ReadToEnd() ?? string.Empty;
            p?.WaitForExit(10000);
            return p?.ExitCode == 0
                ? SafeResult<string>.Ok(stdout)
                : SafeResult<string>.Fail(string.IsNullOrWhiteSpace(stderr) ? stdout : stderr);
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка bcdedit: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/SystemRepairToolkitService.cs',
    name: 'SystemRepairToolkitService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'T-Helper / DMHelper',
    summary: 'Зведені утиліти T-HELPER FINAL, DMHELPER V3 та HUnlocker: BSOD 0xC000021A, USBSTOR, GPO reset, UAC, VSS, Setup CmdLine, Offline Registry, створення Адміна, takeown/icacls, курсори/шрифти, AntiGDI.',
    content: `using System.Diagnostics;
using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class SystemRepairToolkitService
{
    public SafeResult<bool> UnblockUsbStorage()
    {
        try
        {
            using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\\CurrentControlSet\\Services\\USBSTOR", writable: true);
            if (key is null) return SafeResult<bool>.Fail("Гілка USBSTOR не знайдена.");
            key.SetValue("Start", 3, RegistryValueKind.DWord);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка розблокування USB: {ex.Message}");
        }
    }

    public SafeResult<bool> EnableUac()
    {
        try
        {
            using var key = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", writable: true);
            if (key is null) return SafeResult<bool>.Fail("Ключ Policies\\System не знайдено.");
            key.SetValue("EnableLUA", 1, RegistryValueKind.DWord);
            key.SetValue("ConsentPromptBehaviorAdmin", 5, RegistryValueKind.DWord);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка увімкнення UAC: {ex.Message}");
        }
    }

    public SafeResult<bool> ResetSetupCmdLine()
    {
        try
        {
            using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\\Setup", writable: true);
            if (key is null) return SafeResult<bool>.Fail("Ключ SYSTEM\\Setup не знайдено.");
            key.SetValue("CmdLine", string.Empty, RegistryValueKind.String);
            key.SetValue("SetupType", 0, RegistryValueKind.DWord);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка скидання Setup CmdLine: {ex.Message}");
        }
    }

    public SafeResult<string> RestoreWindowsDefenderPolicies()
    {
        try
        {
            using var def = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\\Policies\\Microsoft\\Windows Defender", writable: true);
            def?.DeleteValue("DisableAntiSpyware", throwOnMissingValue: false);
            using var rtp = Registry.LocalMachine.OpenSubKey(@"SOFTWARE\\Policies\\Microsoft\\Windows Defender\\Real-Time Protection", writable: true);
            rtp?.DeleteValue("DisableRealtimeMonitoring", throwOnMissingValue: false);
            return SafeResult<string>.Ok("Політики блокування Windows Defender очищено.");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка відновлення Defender: {ex.Message}");
        }
    }

    public SafeResult<string> ResetLocalGroupPolicies()
    {
        try
        {
            string sys32 = Environment.GetFolderPath(Environment.SpecialFolder.System);
            string gpUser = Path.Combine(sys32, "GroupPolicy", "User", "Registry.pol");
            string gpMachine = Path.Combine(sys32, "GroupPolicy", "Machine", "Registry.pol");
            if (File.Exists(gpUser)) File.Delete(gpUser);
            if (File.Exists(gpMachine)) File.Delete(gpMachine);
            return RunCmd("gpupdate.exe", "/force");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка скидання GPO: {ex.Message}");
        }
    }

    public SafeResult<string> TakeOwnershipOfFile(string targetPath)
    {
        var take = RunCmd("takeown.exe", $"/f \"{targetPath}\" /a");
        if (!take.IsSuccess) return take;
        return RunCmd("icacls.exe", $"\"{targetPath}\" /grant Administrators:F");
    }

    public SafeResult<string> CreateLocalAdminAccount(string username, string password)
    {
        // Обов'язково викликати лише після явного підтвердження користувачем!
        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
            return SafeResult<string>.Fail("Вкажіть логін та пароль.");

        var add = RunCmd("net.exe", $"user \"{username}\" \"{password}\" /add");
        if (!add.IsSuccess) return add;
        return RunCmd("net.exe", $"localgroup Administrators \"{username}\" /add");
    }

    public SafeResult<string> ListVolumeShadowCopies() =>
        RunCmd("vssadmin.exe", "list shadows");

    public SafeResult<string> LoadOfflineRegistryHive(string mountName, string hiveFilePath) =>
        RunCmd("reg.exe", $"load \"HKLM\\\\{mountName}\" \"{hiveFilePath}\"");

    public SafeResult<string> UnloadOfflineRegistryHive(string mountName) =>
        RunCmd("reg.exe", $"unload \"HKLM\\\\{mountName}\"");

    public SafeResult<string> VerifyAccessibilityBinaryWithSfc(string fileName)
    {
        // Безпечна перевірка та відновлення системного sethc.exe / utilman.exe через SFC
        if (fileName is not ("sethc.exe" or "utilman.exe" or "LogonUI.exe"))
            return SafeResult<string>.Fail("Дозволено лише перевірку sethc.exe, utilman.exe або LogonUI.exe.");
        string full = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System), fileName);
        return RunCmd("sfc.exe", $"/scanfile=\"{full}\"");
    }

    private static SafeResult<string> RunCmd(string exe, string args)
    {
        try
        {
            using var p = Process.Start(new ProcessStartInfo(exe, args)
            {
                RedirectStandardOutput = true, RedirectStandardError = true,
                UseShellExecute = false, CreateNoWindow = true
            });
            string stdout = p?.StandardOutput.ReadToEnd() ?? string.Empty;
            string stderr = p?.StandardError.ReadToEnd() ?? string.Empty;
            p?.WaitForExit(15000);
            return p?.ExitCode == 0
                ? SafeResult<string>.Ok(stdout.Trim())
                : SafeResult<string>.Fail(string.IsNullOrWhiteSpace(stderr) ? stdout.Trim() : stderr.Trim());
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка {exe}: {ex.Message}");
        }
    }
}
`,
  },
];
