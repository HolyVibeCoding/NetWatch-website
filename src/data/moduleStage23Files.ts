import { SolutionFile } from './projectTypes';

export const moduleStage23Files: SolutionFile[] = [
  {
    path: 'src/NetWatch.Core/Services/Modules/AutoRunService.cs',
    name: 'AutoRunService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'AutoRun / Реєстр',
    summary: 'Безпечне читання та редагування ключів автозавантаження Run, RunOnce, Winlogon, AppInit_DLLs, BootExecute і служб Windows.',
    content: `using System.ServiceProcess;
using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class AutoRunService
{
    private static readonly (RegistryHive Hive, string SubKey, string SourceType)[] RegistryLocations =
    [
        (RegistryHive.CurrentUser, @"Software\Microsoft\Windows\CurrentVersion\Run", "HKCU_Run"),
        (RegistryHive.CurrentUser, @"Software\Microsoft\Windows\CurrentVersion\RunOnce", "HKCU_RunOnce"),
        (RegistryHive.LocalMachine, @"SOFTWARE\Microsoft\Windows\CurrentVersion\Run", "HKLM_Run"),
        (RegistryHive.LocalMachine, @"SOFTWARE\Microsoft\Windows\CurrentVersion\RunOnce", "HKLM_RunOnce"),
        (RegistryHive.LocalMachine, @"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon", "Winlogon"),
        (RegistryHive.LocalMachine, @"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Windows", "AppInit_DLLs"),
        (RegistryHive.LocalMachine, @"SYSTEM\CurrentControlSet\Control\Session Manager", "BootExecute")
    ];

    public SafeResult<IReadOnlyList<AutoRunEntry>> ScanAll()
    {
        var items = new List<AutoRunEntry>();
        try
        {
            foreach (var loc in RegistryLocations)
            {
                try
                {
                    using var baseKey = RegistryKey.OpenBaseKey(loc.Hive, RegistryView.Registry64);
                    using var subKey = baseKey.OpenSubKey(loc.SubKey, writable: false);
                    if (subKey is null) continue;

                    foreach (string name in subKey.GetValueNames())
                    {
                        if (loc.SourceType == "AppInit_DLLs" && name is not ("AppInit_DLLs" or "LoadAppInit_DLLs"))
                            continue;
                        if (loc.SourceType == "BootExecute" && name != "BootExecute")
                            continue;
                        if (loc.SourceType == "Winlogon" && name is not ("Shell" or "Userinit"))
                            continue;

                        object? rawVal = subKey.GetValue(name);
                        string valText = rawVal is string[] arr ? string.Join(" ; ", arr) : rawVal?.ToString() ?? string.Empty;
                        if (string.IsNullOrWhiteSpace(valText)) continue;

                        string risk = (loc.SourceType is "AppInit_DLLs" or "BootExecute" or "Winlogon")
                            ? "Перевірити"
                            : "Безпечно";

                        items.Add(new AutoRunEntry(
                            loc.SourceType,
                            $@"{loc.Hive}\{loc.SubKey}",
                            name,
                            valText,
                            "—",
                            true,
                            risk));
                    }
                }
                catch
                {
                    // Пропускаємо гілки без прав доступу, не перериваючи сканування
                }
            }

            foreach (var svc in ServiceController.GetServices())
            {
                try
                {
                    if (svc.StartType == ServiceStartMode.Automatic)
                    {
                        items.Add(new AutoRunEntry(
                            "Service",
                            $"HKLM\\SYSTEM\\CurrentControlSet\\Services\\{svc.ServiceName}",
                            svc.DisplayName,
                            svc.ServiceName,
                            svc.Status.ToString(),
                            svc.Status == ServiceControllerStatus.Running,
                            "Безпечно"));
                    }
                }
                catch { }
                finally { svc.Dispose(); }
            }

            return SafeResult<IReadOnlyList<AutoRunEntry>>.Ok(items);
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<AutoRunEntry>>.Fail($"Помилка читання автозавантаження: {ex.Message}");
        }
    }

    public SafeResult<bool> DeleteRegistryValue(RegistryHive hive, string subKeyPath, string valueName)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
            using var key = baseKey.OpenSubKey(subKeyPath, writable: true);
            if (key is null)
                return SafeResult<bool>.Fail("Ключ реєстру не знайдено.");

            key.DeleteValue(valueName, throwOnMissingValue: true);
            return SafeResult<bool>.Ok(true);
        }
        catch (UnauthorizedAccessException)
        {
            return SafeResult<bool>.Fail("Немає прав на правку HKLM. Запустіть NetWatch від імені адміністратора.");
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка редагування реєстру: {ex.Message}");
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/RestartManagerUnlockerService.cs',
    name: 'RestartManagerUnlockerService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Unlocker',
    summary: 'Визначення процесів, що блокують вибраний файл/папку, через Windows Restart Manager API (rstrtmgr.dll).',
    content: `using System.Runtime.InteropServices;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class RestartManagerUnlockerService
{
    private const int CCH_RM_MAX_APP_NAME = 255;
    private const int CCH_RM_MAX_SVC_NAME = 63;
    private const int ERROR_MORE_DATA = 234;

    [StructLayout(LayoutKind.Sequential)]
    private struct RM_UNIQUE_PROCESS
    {
        public int dwProcessId;
        public System.Runtime.InteropServices.ComTypes.FILETIME ProcessStartTime;
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct RM_PROCESS_INFO
    {
        public RM_UNIQUE_PROCESS Process;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = CCH_RM_MAX_APP_NAME + 1)]
        public string strAppName;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = CCH_RM_MAX_SVC_NAME + 1)]
        public string strServiceShortName;
        public int ApplicationType;
        public uint AppStatus;
        public uint TSSessionId;
        [MarshalAs(UnmanagedType.Bool)]
        public bool bRestartable;
    }

    [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)]
    private static extern int RmStartSession(out uint pSessionHandle, int dwSessionFlags, string strSessionKey);

    [DllImport("rstrtmgr.dll")]
    private static extern int RmEndSession(uint pSessionHandle);

    [DllImport("rstrtmgr.dll", CharSet = CharSet.Unicode)]
    private static extern int RmRegisterResources(
        uint pSessionHandle,
        uint nFiles, string[] rgsFilenames,
        uint nApplications, RM_UNIQUE_PROCESS[]? rgApplications,
        uint nServices, string[]? rgsServiceNames);

    [DllImport("rstrtmgr.dll")]
    private static extern int RmGetList(
        uint dwSessionHandle,
        out uint pnProcInfoNeeded,
        ref uint pnProcInfo,
        [In, Out] RM_PROCESS_INFO[]? rgAffectedApps,
        ref uint lpdwRebootReasons);

    public SafeResult<IReadOnlyList<LockingProcessInfo>> FindLockingProcesses(string targetPath)
    {
        if (string.IsNullOrWhiteSpace(targetPath) || !File.Exists(targetPath))
            return SafeResult<IReadOnlyList<LockingProcessInfo>>.Fail("Вкажіть існуючий файл.");

        string key = Guid.NewGuid().ToString("N");
        int res = RmStartSession(out uint handle, 0, key);
        if (res != 0)
            return SafeResult<IReadOnlyList<LockingProcessInfo>>.Fail($"RmStartSession error: {res}");

        try
        {
            res = RmRegisterResources(handle, 1, [targetPath], 0, null, 0, null);
            if (res != 0)
                return SafeResult<IReadOnlyList<LockingProcessInfo>>.Fail($"RmRegisterResources error: {res}");

            uint pnProcInfoNeeded = 0;
            uint pnProcInfo = 0;
            uint lpdwRebootReasons = 0;

            res = RmGetList(handle, out pnProcInfoNeeded, ref pnProcInfo, null, ref lpdwRebootReasons);
            if (res != ERROR_MORE_DATA && res != 0)
                return SafeResult<IReadOnlyList<LockingProcessInfo>>.Fail($"RmGetList error: {res}");

            if (pnProcInfoNeeded == 0)
                return SafeResult<IReadOnlyList<LockingProcessInfo>>.Ok([]);

            var infos = new RM_PROCESS_INFO[pnProcInfoNeeded];
            pnProcInfo = pnProcInfoNeeded;
            res = RmGetList(handle, out pnProcInfoNeeded, ref pnProcInfo, infos, ref lpdwRebootReasons);
            if (res != 0)
                return SafeResult<IReadOnlyList<LockingProcessInfo>>.Fail($"RmGetList(fill) error: {res}");

            var result = infos.Take((int)pnProcInfo).Select(i => new LockingProcessInfo(
                i.Process.dwProcessId,
                i.strAppName,
                i.ApplicationType.ToString(),
                i.bRestartable,
                string.Empty)).ToList();

            return SafeResult<IReadOnlyList<LockingProcessInfo>>.Ok(result);
        }
        catch (Exception ex)
        {
            return SafeResult<IReadOnlyList<LockingProcessInfo>>.Fail($"Помилка Unlocker: {ex.Message}");
        }
        finally
        {
            RmEndSession(handle);
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/CleanerService.cs',
    name: 'CleanerService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 3',
    module: 'Cleaner',
    summary: 'Сканування і безпечне очищення Temp, кешу та логів з попереднім підрахунком МБ і підтримкою Allowlist.',
    content: `using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class CleanerService
{
    public Task<IReadOnlyList<CleanerTarget>> ScanAsync(
        IReadOnlySet<string> allowlistedPaths,
        CancellationToken ct = default)
    {
        return Task.Run<IReadOnlyList<CleanerTarget>>(() =>
        {
            var candidates = new (string Id, string Category, string Dir, string Note)[]
            {
                ("user_temp", "Тимчасові файли користувача", Path.GetTempPath(), "Безпечно очищати після закриття інсталяторів."),
                ("win_temp", "Системний Temp", Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows), "Temp"), "Потрібні права адміністратора."),
                ("crash_dumps", "Локальні дампи збоїв", Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "CrashDumps"), "Корисні лише для налагодження."),
                ("win_logs", "Логи CBS/DISM", Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows), "Logs", "CBS"), "Архівні системні логи.")
            };

            var results = new List<CleanerTarget>();
            foreach (var c in candidates)
            {
                ct.ThrowIfCancellationRequested();
                var (size, count) = MeasureDirectorySafe(c.Dir);
                bool allowlisted = allowlistedPaths.Contains(c.Dir);

                results.Add(new CleanerTarget(
                    c.Id, c.Category, c.Dir, size, count,
                    IsSelected: !allowlisted && size > 0,
                    IsAllowlisted: allowlisted,
                    Note: c.Note));
            }
            return results;
        }, ct);
    }

    public Task<SafeResult<long>> CleanSelectedAsync(IEnumerable<CleanerTarget> targets, CancellationToken ct = default)
    {
        return Task.Run(() =>
        {
            long reclaimedBytes = 0;
            try
            {
                foreach (var t in targets.Where(x => x.IsSelected && !x.IsAllowlisted))
                {
                    if (!Directory.Exists(t.DirectoryPath)) continue;

                    foreach (string file in Directory.EnumerateFiles(t.DirectoryPath, "*", SearchOption.AllDirectories))
                    {
                        ct.ThrowIfCancellationRequested();
                        try
                        {
                            long len = new FileInfo(file).Length;
                            File.Delete(file);
                            reclaimedBytes += len;
                        }
                        catch
                        {
                            // Файл зайнятий іншим процесом або захищений — пропускаємо
                        }
                    }
                }
                return SafeResult<long>.Ok(reclaimedBytes);
            }
            catch (Exception ex)
            {
                return SafeResult<long>.Fail($"Помилка очищення: {ex.Message}");
            }
        }, ct);
    }

    private static (long Bytes, int Files) MeasureDirectorySafe(string dir)
    {
        long bytes = 0;
        int files = 0;
        try
        {
            if (!Directory.Exists(dir)) return (0, 0);
            foreach (string file in Directory.EnumerateFiles(dir, "*", SearchOption.AllDirectories))
            {
                try
                {
                    bytes += new FileInfo(file).Length;
                    files++;
                }
                catch { }
            }
        }
        catch { }
        return (bytes, files);
    }
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/InstallSnapshotService.cs',
    name: 'InstallSnapshotService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 3',
    module: 'Uninstall & Monitor',
    summary: 'Знімок стану файлової системи і реєстру «До / Після» для відстеження змін під час інсталяції програм.',
    content: `using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed class InstallSnapshotService
{
    public SystemSnapshot CaptureSnapshot(IEnumerable<string> rootFolders)
    {
        var files = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var regValues = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        foreach (string root in rootFolders)
        {
            try
            {
                if (!Directory.Exists(root)) continue;
                foreach (string f in Directory.EnumerateFiles(root, "*", new EnumerationOptions
                {
                    IgnoreInaccessible = true,
                    RecurseSubdirectories = true
                }))
                {
                    files.Add(f);
                }
            }
            catch { }
        }

        ReadUninstallRegistry(RegistryHive.LocalMachine, @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall", regValues);
        ReadUninstallRegistry(RegistryHive.CurrentUser, @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall", regValues);

        return new SystemSnapshot(DateTimeOffset.UtcNow, files, regValues);
    }

    public SnapshotDiffResult Compare(SystemSnapshot before, SystemSnapshot after)
    {
        var addedFiles = after.FilePaths.Except(before.FilePaths, StringComparer.OrdinalIgnoreCase).Take(2000).ToList();
        var removedFiles = before.FilePaths.Except(after.FilePaths, StringComparer.OrdinalIgnoreCase).Take(2000).ToList();
        var addedReg = after.RegistryValues.Keys.Except(before.RegistryValues.Keys, StringComparer.OrdinalIgnoreCase).ToList();
        var modifiedReg = after.RegistryValues
            .Where(kv => before.RegistryValues.TryGetValue(kv.Key, out var oldVal) && oldVal != kv.Value)
            .Select(kv => kv.Key)
            .ToList();

        return new SnapshotDiffResult(addedFiles, removedFiles, addedReg, modifiedReg);
    }

    private static void ReadUninstallRegistry(RegistryHive hive, string subKeyPath, Dictionary<string, string> target)
    {
        try
        {
            using var baseKey = RegistryKey.OpenBaseKey(hive, RegistryView.Registry64);
            using var root = baseKey.OpenSubKey(subKeyPath, writable: false);
            if (root is null) return;

            foreach (string childName in root.GetSubKeyNames())
            {
                using var child = root.OpenSubKey(childName, writable: false);
                string? display = child?.GetValue("DisplayName")?.ToString();
                if (!string.IsNullOrWhiteSpace(display))
                    target[$"{hive}\\{subKeyPath}\\{childName}"] = $"{display} ({child?.GetValue("DisplayVersion")})";
            }
        }
        catch { }
    }
}
`,
  },
];
