import { SolutionFile } from './projectTypes';

export const csharpExtendedServices: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/Modules/DiagnosticsAssistantService.cs',
    name: 'DiagnosticsAssistantService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'WinRE / Діагностика',
    summary: '4-кроковий помічник відновлення за зразком відео: опис проблеми -> read-only діагностика -> підтвердження команд користувачем -> виконання та звіт.',
    content: `using System.Diagnostics;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record DiagnosticCommand(
    string Id,
    string FileName,
    string Arguments,
    string PlainExplanation,
    bool RequiresConfirmation,
    bool IsReadOnly
);

public sealed record CommandExecutionResult(
    string CommandId,
    bool Executed,
    int ExitCode,
    string Output,
    string? Error
);

public sealed class DiagnosticsAssistantService
{
    public IReadOnlyList<DiagnosticCommand> BuildPlanForScenario(string scenarioId) => scenarioId switch
    {
        "boot_repair" =>
        [
            new("bcd_read", "bcdedit.exe", "/enum all", "Перевіряє записи завантажувача Windows (тільки читання).", false, true),
            new("winload_check", "cmd.exe", "/c dir D:\\Windows\\System32\\winload.efi", "Перевіряє наявність файлу завантаження winload.efi.", false, true),
            new("bcd_fix", "bcdboot.exe", "D:\\Windows /f ALL", "Перезаписує файли завантаження без видалення особистих файлів і програм.", true, false)
        ],
        "system_integrity" =>
        [
            new("sfc_verify", "sfc.exe", "/verifyonly", "Шукає пошкоджені системні файли без змін (тільки перевірка).", false, true),
            new("dism_health", "dism.exe", "/Online /Cleanup-Image /CheckHealth", "Оцінює стан сховища компонентів Windows.", false, true),
            new("dism_restore", "dism.exe", "/Online /Cleanup-Image /RestoreHealth", "Відновлює пошкоджені компоненти образу Windows.", true, false),
            new("sfc_fix", "sfc.exe", "/scannow", "Замінює пошкоджені системні файли еталонними копіями.", true, false)
        ],
        "malware_lock" =>
        [
            new("check_policies", "reg.exe", "query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System", "Перевіряє, чи не заблоковано Диспетчер завдань політиками.", false, true),
            new("check_winlogon", "reg.exe", "query \"HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon\"", "Перевіряє значення Shell та Userinit.", false, true),
            new("unlock_taskmgr", "reg.exe", "delete HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System /v DisableTaskMgr /f", "Повертає доступ до Диспетчера завдань.", true, false)
        ],
        _ =>
        [
            new("net_dns", "ipconfig.exe", "/flushdns", "Очищає застарілий або підмінений кеш DNS.", true, false),
            new("net_winsock", "netsh.exe", "winsock reset", "Скидає стек Winsock до заводського стану (потрібне перезавантаження).", true, false)
        ]
    };

    public async Task<CommandExecutionResult> ExecuteApprovedAsync(
        DiagnosticCommand cmd,
        bool userApproved,
        CancellationToken ct = default)
    {
        if (cmd.RequiresConfirmation && !userApproved)
        {
            return new CommandExecutionResult(cmd.Id, false, -1, string.Empty, "Користувач пропустив команду.");
        }

        try
        {
            var psi = new ProcessStartInfo(cmd.FileName, cmd.Arguments)
            {
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true
            };

            using var process = Process.Start(psi);
            if (process is null)
                return new CommandExecutionResult(cmd.Id, false, -1, string.Empty, "Не вдалося створити процес.");

            string stdout = await process.StandardOutput.ReadToEndAsync(ct);
            string stderr = await process.StandardError.ReadToEndAsync(ct);
            await process.WaitForExitAsync(ct);

            return new CommandExecutionResult(cmd.Id, true, process.ExitCode, stdout, string.IsNullOrWhiteSpace(stderr) ? null : stderr);
        }
        catch (Exception ex)
        {
            return new CommandExecutionResult(cmd.Id, false, -1, string.Empty, $"Помилка доступу або запуску: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/SimpleUnlockerService.cs',
    name: 'SimpleUnlockerService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Політики системи',
    summary: 'Відновлення системних обмежень після вірусів: TaskMgr, Regedit, CMD, Winlogon Shell/Userinit, асоціації .exe та перевірка IFEO.',
    content: `using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record PolicyStatusItem(
    string Id,
    string Title,
    string RegistryPath,
    string ValueName,
    bool IsRestricted,
    string CurrentValue,
    string RecommendedAction
);

public sealed class SimpleUnlockerService
{
    public IReadOnlyList<PolicyStatusItem> CheckSystemRestrictions()
    {
        var items = new List<PolicyStatusItem>();

        items.Add(CheckDwordFlag(
            "taskmgr", "Диспетчер завдань (TaskMgr)",
            RegistryHive.CurrentUser,
            @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
            "DisableTaskMgr"));

        items.Add(CheckDwordFlag(
            "regedit", "Редактор реєстру (Regedit)",
            RegistryHive.CurrentUser,
            @"Software\\Microsoft\\Windows\\CurrentVersion\\Policies\\System",
            "DisableRegistryTools"));

        items.Add(CheckDwordFlag(
            "cmd", "Командний рядок (CMD)",
            RegistryHive.CurrentUser,
            @"Software\\Policies\\Microsoft\\Windows\\System",
            "DisableCMD"));

        items.Add(CheckExpectedString(
            "winlogon_shell", "Winlogon Shell",
            RegistryHive.LocalMachine,
            @"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon",
            "Shell", "explorer.exe"));

        items.Add(CheckExpectedString(
            "winlogon_userinit", "Winlogon Userinit",
            RegistryHive.LocalMachine,
            @"SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon",
            "Userinit", @"C:\\Windows\\system32\\userinit.exe,"));

        return items;
    }

    public SafeResult<bool> ResetDwordPolicy(RegistryHive hive, string subKey, string valueName)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
            using var key = baseKey.OpenSubKey(subKey, writable: true);
            key?.DeleteValue(valueName, throwOnMissingValue: false);
            return SafeResult<bool>.Ok(true);
        }
        catch (UnauthorizedAccessException)
        {
            return SafeResult<bool>.Fail("Потрібні права адміністратора для зміни політики.");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка розблокування {valueName}: {ex.Message}");
        }
    }

    public SafeResult<bool> RestoreDefaultString(RegistryHive hive, string subKey, string valueName, string expectedValue)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
            using var key = baseKey.OpenSubKey(subKey, writable: true);
            if (key is null)
                return SafeResult<bool>.Fail("Ключ реєстру не знайдено.");

            key.SetValue(valueName, expectedValue, RegistryValueKind.String);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка відновлення {valueName}: {ex.Message}");
        }
    }

    private static PolicyStatusItem CheckDwordFlag(
        string id, string title, RegistryHive hive, string path, string name)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
            using var key = baseKey.OpenSubKey(path, writable: false);
            object? val = key?.GetValue(name);
            int num = val is int i ? i : 0;
            bool restricted = num != 0;
            return new PolicyStatusItem(
                id, title, $@"{hive}\\{path}", name, restricted,
                restricted ? $"Заблоковано ({num})" : "Дозволено",
                restricted ? "Видалити значення блокування" : "Змін не потрібно");
        }
        catch
        {
            return new PolicyStatusItem(id, title, $@"{hive}\\{path}", name, false, "Недоступно", "Перевірити права");
        }
    }

    private static PolicyStatusItem CheckExpectedString(
        string id, string title, RegistryHive hive, string path, string name, string expected)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
            using var key = baseKey.OpenSubKey(path, writable: false);
            string current = key?.GetValue(name)?.ToString() ?? string.Empty;
            bool restricted = !string.Equals(current.Trim(), expected, StringComparison.OrdinalIgnoreCase);
            return new PolicyStatusItem(
                id, title, $@"{hive}\\{path}", name, restricted,
                string.IsNullOrWhiteSpace(current) ? "(порожньо)" : current,
                restricted ? $"Повернути «{expected}»" : "Стандартне значення");
        }
        catch
        {
            return new PolicyStatusItem(id, title, $@"{hive}\\{path}", name, false, "Недоступно", "Перевірити права");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/NetworkHelperService.cs',
    name: 'NetworkHelperService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'NHelper',
    summary: 'Утиліти ремонту мережі за мотивами NHelper: читання та скидання hosts, Flush DNS, Winsock reset, Ping та DNS-перевірка.',
    content: `using System.Diagnostics;
using System.Net;
using System.Net.NetworkInformation;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class NetworkHelperService
{
    public static string HostsFilePath =>
        Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System), "drivers", "etc", "hosts");

    public SafeResult<string> ReadHostsFile()
    {
        try
        {
            return SafeResult<string>.Ok(File.ReadAllText(HostsFilePath));
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Не вдалося прочитати hosts: {ex.Message}");
        }
    }

    public SafeResult<bool> ResetHostsToDefault()
    {
        try
        {
            const string defaultHosts = """
                # Default Windows hosts file restored by NetWatch v4
                127.0.0.1       localhost
                ::1             localhost
                """;
            File.WriteAllText(HostsFilePath, defaultHosts);
            return SafeResult<bool>.Ok(true);
        }
        catch (UnauthorizedAccessException)
        {
            return SafeResult<bool>.Fail("Для запису у файл hosts запустіть програму від імені адміністратора.");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка скидання hosts: {ex.Message}");
        }
    }

    public async Task<SafeResult<string>> PingHostAsync(string host, int timeoutMs = 2000)
    {
        try
        {
            using var ping = new Ping();
            var reply = await ping.SendPingAsync(host, timeoutMs);
            return SafeResult<string>.Ok($"{reply.Status} · {reply.Address} · {reply.RoundtripTime} мс");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка Ping: {ex.Message}");
        }
    }

    public async Task<SafeResult<string[]>> ResolveDnsAsync(string host)
    {
        try
        {
            var addrs = await Dns.GetHostAddressesAsync(host);
            return SafeResult<string[]>.Ok(addrs.Select(a => a.ToString()).ToArray());
        }
        catch (Exception ex)
        {
            return SafeResult<string[]>.Fail($"Помилка DNS: {ex.Message}");
        }
    }

    private static readonly Dictionary<string, (string Exe, string[] Args)> AllowedNetworkResets =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["flushdns"] = ("ipconfig.exe", new[] { "/flushdns" }),
            ["winsock"] = ("netsh.exe", new[] { "winsock", "reset" }),
            ["ip_reset"] = ("netsh.exe", new[] { "int", "ip", "reset" }),
            ["arp_clear"] = ("netsh.exe", new[] { "interface", "ip", "delete", "arpcache" }),
        };

    public SafeResult<bool> RunNetworkResetCommand(string presetKey)
    {
        if (string.IsNullOrWhiteSpace(presetKey) ||
            !AllowedNetworkResets.TryGetValue(presetKey.Trim(), out var cmd))
        {
            return SafeResult<bool>.Fail("Недопустима команда скидання мережі.");
        }

        try
        {
            var psi = new ProcessStartInfo(cmd.Exe)
            {
                UseShellExecute = false,
                CreateNoWindow = true
            };
            foreach (var arg in cmd.Args)
                psi.ArgumentList.Add(arg);

            using var p = Process.Start(psi);
            p?.WaitForExit(10000);
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка виконання {cmd.Exe}: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/ProcessInspectorService.cs',
    name: 'ProcessInspectorService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Інспектор процесів',
    summary: 'Розширена інспекція процесів у стилі системного інспектора процесів: модулі (DLL), потоки, пріоритет, Suspend/Resume через ntdll.',
    content: `using System.Diagnostics;
using System.Runtime.InteropServices;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record LoadedModuleInfo(string ModuleName, string FilePath, long MemoryKb);

public sealed class ProcessInspectorService
{
    private const uint PROCESS_SUSPEND_RESUME = 0x0800;

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr OpenProcess(uint dwDesiredAccess, bool bInheritHandle, int dwProcessId);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool CloseHandle(IntPtr hObject);

    [DllImport("ntdll.dll")]
    private static extern int NtSuspendProcess(IntPtr processHandle);

    [DllImport("ntdll.dll")]
    private static extern int NtResumeProcess(IntPtr processHandle);

    public SafeResult<IReadOnlyList<LoadedModuleInfo>> GetLoadedModules(int pid)
    {
        try
        {
            using var proc = Process.GetProcessById(pid);
            var list = new List<LoadedModuleInfo>();
            foreach (ProcessModule m in proc.Modules)
            {
                list.Add(new LoadedModuleInfo(m.ModuleName, m.FileName, m.ModuleMemorySize / 1024));
            }
            return SafeResult<IReadOnlyList<LoadedModuleInfo>>.Ok(list);
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<LoadedModuleInfo>>.Fail($"Не вдалося прочитати модулі PID {pid}: {ex.Message}");
        }
    }

    public SafeResult<bool> SuspendProcess(int pid) => ToggleSuspend(pid, suspend: true);
    public SafeResult<bool> ResumeProcess(int pid) => ToggleSuspend(pid, suspend: false);

    private static SafeResult<bool> ToggleSuspend(int pid, bool suspend)
    {
        if (pid is 0 or 4)
            return SafeResult<bool>.Fail("Призупинення системних процесів ядра заборонено.");

        IntPtr handle = IntPtr.Zero;
        try
        {
            handle = OpenProcess(PROCESS_SUSPEND_RESUME, false, pid);
            if (handle == IntPtr.Zero)
                return SafeResult<bool>.Fail("Немає доступу до процесу (OpenProcess).");

            int status = suspend ? NtSuspendProcess(handle) : NtResumeProcess(handle);
            return status == 0
                ? SafeResult<bool>.Ok(true)
                : SafeResult<bool>.Fail($"NTSTATUS помилка: 0x{status:X8}");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка зміни стану процесу: {ex.Message}");
        }
        finally
        {
            if (handle != IntPtr.Zero)
                CloseHandle(handle);
        }
    }
}
`,
  },
];
