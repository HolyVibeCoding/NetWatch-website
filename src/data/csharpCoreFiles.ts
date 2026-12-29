import { SolutionFile } from './projectTypes';

export const csharpCoreFiles: SolutionFile[] = [
  {
    path: 'NetWatch.sln',
    name: 'NetWatch.sln',
    folder: '',
    language: 'sln',
    stage: 'Stage 1',
    module: 'Solution',
    summary: 'Файл рішення Visual Studio 2022 із двома проєктами: NetWatch.Core (net8.0) та NetWatch.App (net8.0-windows WPF).',
    content: `Microsoft Visual Studio Solution File, Format Version 12.00
# Visual Studio Version 17
VisualStudioVersion = 17.10.35027.167
MinimumVisualStudioVersion = 10.0.40219.1
Project("{9A19103F-16F7-4668-BE54-9A1E7A4F7556}") = "NetWatch.Core", "src\\NetWatch.Core\\NetWatch.Core.csproj", "{A12B34C5-D67E-48F9-90AB-1234567890AB}"
EndProject
Project("{9A19103F-16F7-4668-BE54-9A1E7A4F7556}") = "NetWatch.App", "src\\NetWatch.App\\NetWatch.App.csproj", "{B23C45D6-E78F-4901-A1BC-2345678901BC}"
EndProject
Global
\tGlobalSection(SolutionConfigurationPlatforms) = preSolution
\t\tDebug|x64 = Debug|x64
\t\tRelease|x64 = Release|x64
\tEndGlobalSection
\tGlobalSection(ProjectConfigurationPlatforms) = postSolution
\t\t{A12B34C5-D67E-48F9-90AB-1234567890AB}.Debug|x64.ActiveCfg = Debug|Any CPU
\t\t{A12B34C5-D67E-48F9-90AB-1234567890AB}.Debug|x64.Build.0 = Debug|Any CPU
\t\t{A12B34C5-D67E-48F9-90AB-1234567890AB}.Release|x64.ActiveCfg = Release|Any CPU
\t\t{A12B34C5-D67E-48F9-90AB-1234567890AB}.Release|x64.Build.0 = Release|Any CPU
\t\t{B23C45D6-E78F-4901-A1BC-2345678901BC}.Debug|x64.ActiveCfg = Debug|Any CPU
\t\t{B23C45D6-E78F-4901-A1BC-2345678901BC}.Debug|x64.Build.0 = Debug|Any CPU
\t\t{B23C45D6-E78F-4901-A1BC-2345678901BC}.Release|x64.ActiveCfg = Release|Any CPU
\t\t{B23C45D6-E78F-4901-A1BC-2345678901BC}.Release|x64.Build.0 = Release|Any CPU
\tEndGlobalSection
\tGlobalSection(SolutionProperties) = preSolution
\t\tHideSolutionNode = FALSE
\tEndGlobalSection
EndGlobal
`,
  },
  {
    path: 'src/NetWatch.Core/NetWatch.Core.csproj',
    name: 'NetWatch.Core.csproj',
    folder: 'src/NetWatch.Core',
    language: 'xml',
    stage: 'Stage 1',
    module: 'Core',
    summary: 'Бібліотека ядра: моделі, Windows API P/Invoke, GeoIP2, SQLite та сервіси безпеки.',
    content: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <AllowUnsafeBlocks>false</AllowUnsafeBlocks>
    <Platforms>x64;AnyCPU</Platforms>
    <RootNamespace>NetWatch.Core</RootNamespace>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.Data.Sqlite" Version="8.0.10" />
    <PackageReference Include="MaxMind.GeoIP2" Version="5.2.0" />
    <PackageReference Include="System.ServiceProcess.ServiceController" Version="8.0.1" />
  </ItemGroup>
</Project>
`,
  },
  {
    path: 'src/NetWatch.Core/Models/NetworkModels.cs',
    name: 'NetworkModels.cs',
    folder: 'src/NetWatch.Core/Models',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Моделі TCP/UDP з’єднань, прапорців аналізу ризику, кешу GeoIP/DNS, Allowlist та подій SQLite.',
    content: `using System.Text.Json.Serialization;

namespace NetWatch.Core.Models;

public enum ConnectionProtocol
{
    Tcp,
    Udp
}

[Flags]
public enum RiskFlags
{
    None = 0,
    NewConnection = 1 << 0,
    TempOrAppData = 1 << 1,
    RarePort = 1 << 2,
    UnsignedBinary = 1 << 3,
    SuspiciousParent = 1 << 4,
    Allowlisted = 1 << 5
}

public sealed record SafeResult<T>(bool IsSuccess, T? Value, string? ErrorMessage)
{
    public static SafeResult<T> Ok(T value) => new(true, value, null);
    public static SafeResult<T> Fail(string error) => new(false, default, error);
}

public sealed record RawConnectionRecord(
    ConnectionProtocol Protocol,
    string LocalAddress,
    int LocalPort,
    string RemoteAddress,
    int RemotePort,
    string State,
    int ProcessId
);

public sealed record ProcessMetadata(
    int ProcessId,
    string ProcessName,
    string ExecutablePath,
    int ParentProcessId,
    string ParentProcessName,
    string? AccessError
);

public sealed record EnrichmentInfo(
    string Domain,
    string Country,
    string CountryCode,
    bool IsLocal,
    bool IsSigned,
    string SignerName,
    DateTimeOffset CachedAtUtc
);

public sealed class ConnectionEntry
{
    public string UniqueKey => $"{Protocol}:{ProcessId}:{RemoteAddress}:{RemotePort}";
    public ConnectionProtocol Protocol { get; init; }
    public int ProcessId { get; init; }
    public int ParentProcessId { get; init; }
    public string ParentProcessName { get; init; } = string.Empty;
    public string ProcessName { get; init; } = "Unknown";
    public string ExecutablePath { get; init; } = string.Empty;
    public string LocalAddress { get; init; } = string.Empty;
    public int LocalPort { get; init; }
    public string RemoteAddress { get; init; } = string.Empty;
    public int RemotePort { get; init; }
    public string State { get; init; } = string.Empty;
    public string Domain { get; set; } = string.Empty;
    public string Country { get; set; } = "—";
    public string CountryCode { get; set; } = string.Empty;
    public bool IsLocal { get; set; }
    public bool IsSigned { get; set; }
    public string SignerName { get; set; } = "Невідомо";
    public string Sha256Hash { get; set; } = string.Empty;
    public string UserTag { get; set; } = string.Empty;
    public DateTimeOffset FirstSeenUtc { get; init; } = DateTimeOffset.UtcNow;
    public RiskFlags Flags { get; set; } = RiskFlags.None;
    public string RiskSummary { get; set; } = string.Empty;

    [JsonIgnore]
    public string RemoteEndpoint =>
        Protocol == ConnectionProtocol.Udp && string.IsNullOrWhiteSpace(RemoteAddress)
            ? "*"
            : $"{RemoteAddress}:{RemotePort}";

    [JsonIgnore]
    public string LocalEndpoint => $"{LocalAddress}:{LocalPort}";
}

public sealed record AllowlistEntry(
    long Id,
    string ProcessName,
    string ExecutablePath,
    string RemoteIp,
    string Reason,
    DateTimeOffset CreatedAtUtc
);

public sealed record AuditLogEntry(
    long Id,
    DateTimeOffset TimestampUtc,
    string Level,
    string Source,
    string Message,
    int? ProcessId = null,
    string? RemoteIp = null
);
`,
  },
  {
    path: 'src/NetWatch.Core/Models/ModuleModels.cs',
    name: 'ModuleModels.cs',
    folder: 'src/NetWatch.Core/Models',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Модулі v3',
    summary: 'DTO-моделі для 6 нових модулів v3: AutoRun, Uninstall/Monitor, Unlocker, Cleaner, Explorer+CMD, HTTP-лог.',
    content: `namespace NetWatch.Core.Models;

// 1. AutoRun / Реєстр та Служби Windows
public sealed record AutoRunEntry(
    string SourceType,      // HKCU_Run, HKLM_Run, Winlogon, AppInit_DLLs, BootExecute, Service
    string RegistryPath,
    string EntryName,
    string Command,
    string Publisher,
    bool IsEnabled,
    string RiskLevel
);

// 2. Uninstall & Monitor (знімок до/після)
public sealed record InstalledProgramEntry(
    string DisplayName,
    string Publisher,
    string DisplayVersion,
    string InstallLocation,
    string UninstallString,
    long EstimatedSizeKb,
    string RegistryKeyPath
);

public sealed record SystemSnapshot(
    DateTimeOffset TakenAtUtc,
    HashSet<string> FilePaths,
    Dictionary<string, string> RegistryValues
);

public sealed record SnapshotDiffResult(
    IReadOnlyList<string> AddedFiles,
    IReadOnlyList<string> RemovedFiles,
    IReadOnlyList<string> AddedRegistryKeys,
    IReadOnlyList<string> ModifiedRegistryKeys
);

// 3. Unlocker
public sealed record LockingProcessInfo(
    int ProcessId,
    string ProcessName,
    string ApplicationType,
    bool IsRestartable,
    string ExecutablePath
);

// 4. Cleaner
public sealed record CleanerTarget(
    string Id,
    string Category,
    string DirectoryPath,
    long SizeBytes,
    int FileCount,
    bool IsSelected,
    bool IsAllowlisted,
    string Note
);

// 5. Explorer + CMD
public sealed record ExplorerItem(
    string Name,
    string FullPath,
    bool IsDirectory,
    long SizeBytes,
    DateTime LastModifiedUtc,
    string Sha256Hash
);

// 6. HTTP-лог / фільтри хостів
public sealed record HttpLogEntry(
    DateTimeOffset TimestampUtc,
    string ProcessName,
    int ProcessId,
    string Method,
    string Domain,
    string RequestPath,
    string ContentType,
    int StatusCode,
    long ResponseSizeBytes,
    int DurationMs
);
`,
  },
  {
    path: 'src/NetWatch.Core/Interfaces/IServices.cs',
    name: 'IServices.cs',
    folder: 'src/NetWatch.Core/Interfaces',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Core',
    summary: 'Інтерфейси для DI-контейнера, розділення Collector, Enricher, Analyzer, Storage та вікон підтвердження.',
    content: `using NetWatch.Core.Models;

namespace NetWatch.Core.Interfaces;

public interface IConnectionCollector
{
    Task<SafeResult<IReadOnlyList<ConnectionEntry>>> CollectActiveConnectionsAsync(
        bool includeUdp = true,
        CancellationToken ct = default);
}

public interface IConnectionEnricher
{
    bool IsLocalIp(string ipAddress);
    Task<EnrichmentInfo> EnrichAsync(
        string remoteIp,
        string executablePath,
        CancellationToken ct = default);
}

public interface IConnectionAnalyzer
{
    void Analyze(IReadOnlyList<ConnectionEntry> connections, IReadOnlyCollection<AllowlistEntry> allowlist);
    void ResetBaseline();
}

public interface IStorageService
{
    Task InitializeAsync(CancellationToken ct = default);
    Task LogConnectionsAsync(IEnumerable<ConnectionEntry> entries, CancellationToken ct = default);
    Task LogAuditAsync(string level, string source, string message, int? pid = null, string? remoteIp = null);
    Task<IReadOnlyList<AuditLogEntry>> GetRecentLogsAsync(int limit = 150, CancellationToken ct = default);
    Task<IReadOnlyList<AllowlistEntry>> GetAllowlistAsync(CancellationToken ct = default);
    Task AddAllowlistAsync(string processName, string executablePath, string remoteIp, string reason);
    Task RemoveAllowlistAsync(long id);
    Task SetProcessTagAsync(string executablePath, string tag);
    Task<Dictionary<string, string>> GetProcessTagsAsync();
    Task ExportCsvAsync(string filePath, IEnumerable<ConnectionEntry> entries, CancellationToken ct = default);
    Task ExportJsonlAsync(string filePath, IEnumerable<ConnectionEntry> entries, CancellationToken ct = default);
}

public interface ISystemSafetyService
{
    Task<SafeResult<string>> ComputeSha256Async(string filePath, CancellationToken ct = default);
    SafeResult<bool> KillProcessTree(int pid);
    SafeResult<bool> OpenContainingFolder(string filePath);
    SafeResult<bool> ScheduleDeleteOnReboot(string filePath);
}

public interface IConfirmationService
{
    bool ConfirmDangerousAction(string title, string message, string confirmButtonText = "Підтвердити");
    void ShowError(string title, string message);
    void ShowInfo(string title, string message);
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/IpHlpApiNative.cs',
    name: 'IpHlpApiNative.cs',
    folder: 'src/NetWatch.Core/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Collector',
    summary: 'P/Invoke обгортка над iphlpapi.dll (GetExtendedTcpTable / GetExtendedUdpTable) та kernel32 CreateToolhelp32Snapshot для Parent PID.',
    content: `using System.Net;
using System.Runtime.InteropServices;

namespace NetWatch.Core.Services;

internal static class IpHlpApiNative
{
    public const int AF_INET = 2;
    public const int AF_INET6 = 23;
    public const int ERROR_INSUFFICIENT_BUFFER = 122;
    public const int NO_ERROR = 0;

    public enum TCP_TABLE_CLASS
    {
        TCP_TABLE_BASIC_LISTENER,
        TCP_TABLE_BASIC_CONNECTIONS,
        TCP_TABLE_BASIC_ALL,
        TCP_TABLE_OWNER_PID_LISTENER,
        TCP_TABLE_OWNER_PID_CONNECTIONS,
        TCP_TABLE_OWNER_PID_ALL,
        TCP_TABLE_OWNER_MODULE_LISTENER,
        TCP_TABLE_OWNER_MODULE_CONNECTIONS,
        TCP_TABLE_OWNER_MODULE_ALL
    }

    public enum UDP_TABLE_CLASS
    {
        UDP_TABLE_BASIC,
        UDP_TABLE_OWNER_PID,
        UDP_TABLE_OWNER_MODULE
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct MIB_TCPROW_OWNER_PID
    {
        public uint state;
        public uint localAddr;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 4)]
        public byte[] localPort;
        public uint remoteAddr;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 4)]
        public byte[] remotePort;
        public uint owningPid;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct MIB_UDPROW_OWNER_PID
    {
        public uint localAddr;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 4)]
        public byte[] localPort;
        public uint owningPid;
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct MIB_TCP6ROW_OWNER_PID
    {
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 16)]
        public byte[] localAddr;
        public uint localScopeId;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 4)]
        public byte[] localPort;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 16)]
        public byte[] remoteAddr;
        public uint remoteScopeId;
        [MarshalAs(UnmanagedType.ByValArray, SizeConst = 4)]
        public byte[] remotePort;
        public uint state;
        public uint owningPid;
    }

    [DllImport("iphlpapi.dll", SetLastError = true)]
    public static extern uint GetExtendedTcpTable(
        IntPtr pTcpTable,
        ref int pdwSize,
        bool bOrder,
        int ulAf,
        TCP_TABLE_CLASS tableClass,
        uint reserved = 0);

    [DllImport("iphlpapi.dll", SetLastError = true)]
    public static extern uint GetExtendedUdpTable(
        IntPtr pUdpTable,
        ref int pdwSize,
        bool bOrder,
        int ulAf,
        UDP_TABLE_CLASS tableClass,
        uint reserved = 0);

    // Отримання Parent PID через Toolhelp32 Snapshot
    public const uint TH32CS_SNAPPROCESS = 0x00000002;

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public struct PROCESSENTRY32W
    {
        public uint dwSize;
        public uint cntUsage;
        public uint th32ProcessID;
        public IntPtr th32DefaultHeapID;
        public uint th32ModuleID;
        public uint cntThreads;
        public uint th32ParentProcessID;
        public int pcPriClassBase;
        public uint dwFlags;
        [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)]
        public string szExeFile;
    }

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern IntPtr CreateToolhelp32Snapshot(uint dwFlags, uint th32ProcessID);

    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern bool Process32FirstW(IntPtr hSnapshot, ref PROCESSENTRY32W lppe);

    [DllImport("kernel32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern bool Process32NextW(IntPtr hSnapshot, ref PROCESSENTRY32W lppe);

    [DllImport("kernel32.dll", SetLastError = true)]
    public static extern bool CloseHandle(IntPtr hObject);

    public static int ConvertPort(byte[] portBytes)
    {
        if (portBytes is null || portBytes.Length < 2) return 0;
        return (portBytes[0] << 8) | portBytes[1];
    }

    public static string ConvertIpv4(uint addr) => new IPAddress(addr).ToString();

    public static string MapTcpState(uint state) => state switch
    {
        1 => "CLOSED",
        2 => "LISTENING",
        3 => "SYN_SENT",
        4 => "SYN_RCVD",
        5 => "ESTABLISHED",
        6 => "FIN_WAIT1",
        7 => "FIN_WAIT2",
        8 => "CLOSE_WAIT",
        9 => "CLOSING",
        10 => "LAST_ACK",
        11 => "TIME_WAIT",
        12 => "DELETE_TCB",
        _ => $"STATE_{state}"
    };
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/NetworkCollectorService.cs',
    name: 'NetworkCollectorService.cs',
    folder: 'src/NetWatch.Core/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Collector',
    summary: 'Збір активних TCP (IPv4/IPv6) та UDP (IPv4) сокетів із безпечною прив’язкою Process Name, Path і Parent PID.',
    content: `using System.ComponentModel;
using System.Diagnostics;
using System.Net;
using System.Runtime.InteropServices;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services;

public sealed class NetworkCollectorService : IConnectionCollector
{
    public Task<SafeResult<IReadOnlyList<ConnectionEntry>>> CollectActiveConnectionsAsync(
        bool includeUdp = true,
        CancellationToken ct = default)
    {
        return Task.Run(() =>
        {
            try
            {
                var parentMap = ReadParentPidSnapshot();
                var rawRecords = new List<RawConnectionRecord>(256);

                rawRecords.AddRange(ReadTcpV4());
                rawRecords.AddRange(ReadTcpV6());

                if (includeUdp)
                {
                    rawRecords.AddRange(ReadUdpV4());
                }

                var procCache = new Dictionary<int, ProcessMetadata>();
                var results = new List<ConnectionEntry>(rawRecords.Count);

                foreach (var row in rawRecords)
                {
                    ct.ThrowIfCancellationRequested();

                    if (!procCache.TryGetValue(row.ProcessId, out var meta))
                    {
                        meta = ResolveProcessMetadata(row.ProcessId, parentMap);
                        procCache[row.ProcessId] = meta;
                    }

                    results.Add(new ConnectionEntry
                    {
                        Protocol = row.Protocol,
                        ProcessId = row.ProcessId,
                        ParentProcessId = meta.ParentProcessId,
                        ParentProcessName = meta.ParentProcessName,
                        ProcessName = meta.ProcessName,
                        ExecutablePath = meta.ExecutablePath,
                        LocalAddress = row.LocalAddress,
                        LocalPort = row.LocalPort,
                        RemoteAddress = row.RemoteAddress,
                        RemotePort = row.RemotePort,
                        State = row.State
                    });
                }

                return SafeResult<IReadOnlyList<ConnectionEntry>>.Ok(results);
            }
            catch (OperationCanceledException)
            {
                return SafeResult<IReadOnlyList<ConnectionEntry>>.Fail("Збір з’єднань скасовано.");
            }
            catch (Exception ex)
            {
                return SafeResult<IReadOnlyList<ConnectionEntry>>.Fail($"Помилка iphlpapi.dll: {ex.Message}");
            }
        }, ct);
    }

    private static IEnumerable<RawConnectionRecord> ReadTcpV4()
    {
        var list = new List<RawConnectionRecord>();
        int bufferSize = 0;
        uint res = IpHlpApiNative.GetExtendedTcpTable(
            IntPtr.Zero, ref bufferSize, true,
            IpHlpApiNative.AF_INET,
            IpHlpApiNative.TCP_TABLE_CLASS.TCP_TABLE_OWNER_PID_ALL);

        if (res != IpHlpApiNative.ERROR_INSUFFICIENT_BUFFER && res != IpHlpApiNative.NO_ERROR)
            return list;

        IntPtr buffer = Marshal.AllocHGlobal(bufferSize);
        try
        {
            res = IpHlpApiNative.GetExtendedTcpTable(
                buffer, ref bufferSize, true,
                IpHlpApiNative.AF_INET,
                IpHlpApiNative.TCP_TABLE_CLASS.TCP_TABLE_OWNER_PID_ALL);

            if (res != IpHlpApiNative.NO_ERROR)
                return list;

            int rowCount = Marshal.ReadInt32(buffer);
            IntPtr rowPtr = IntPtr.Add(buffer, 4);
            int rowSize = Marshal.SizeOf<IpHlpApiNative.MIB_TCPROW_OWNER_PID>();

            for (int i = 0; i < rowCount; i++)
            {
                var row = Marshal.PtrToStructure<IpHlpApiNative.MIB_TCPROW_OWNER_PID>(rowPtr);
                list.Add(new RawConnectionRecord(
                    ConnectionProtocol.Tcp,
                    IpHlpApiNative.ConvertIpv4(row.localAddr),
                    IpHlpApiNative.ConvertPort(row.localPort),
                    IpHlpApiNative.ConvertIpv4(row.remoteAddr),
                    IpHlpApiNative.ConvertPort(row.remotePort),
                    IpHlpApiNative.MapTcpState(row.state),
                    (int)row.owningPid
                ));
                rowPtr = IntPtr.Add(rowPtr, rowSize);
            }
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }

        return list;
    }

    private static IEnumerable<RawConnectionRecord> ReadTcpV6()
    {
        var list = new List<RawConnectionRecord>();
        int bufferSize = 0;
        uint res = IpHlpApiNative.GetExtendedTcpTable(
            IntPtr.Zero, ref bufferSize, true,
            IpHlpApiNative.AF_INET6,
            IpHlpApiNative.TCP_TABLE_CLASS.TCP_TABLE_OWNER_PID_ALL);

        if (res != IpHlpApiNative.ERROR_INSUFFICIENT_BUFFER && res != IpHlpApiNative.NO_ERROR)
            return list;

        IntPtr buffer = Marshal.AllocHGlobal(bufferSize);
        try
        {
            res = IpHlpApiNative.GetExtendedTcpTable(
                buffer, ref bufferSize, true,
                IpHlpApiNative.AF_INET6,
                IpHlpApiNative.TCP_TABLE_CLASS.TCP_TABLE_OWNER_PID_ALL);

            if (res != IpHlpApiNative.NO_ERROR)
                return list;

            int rowCount = Marshal.ReadInt32(buffer);
            IntPtr rowPtr = IntPtr.Add(buffer, 4);
            int rowSize = Marshal.SizeOf<IpHlpApiNative.MIB_TCP6ROW_OWNER_PID>();

            for (int i = 0; i < rowCount; i++)
            {
                var row = Marshal.PtrToStructure<IpHlpApiNative.MIB_TCP6ROW_OWNER_PID>(rowPtr);
                list.Add(new RawConnectionRecord(
                    ConnectionProtocol.Tcp,
                    new IPAddress(row.localAddr, row.localScopeId).ToString(),
                    IpHlpApiNative.ConvertPort(row.localPort),
                    new IPAddress(row.remoteAddr, row.remoteScopeId).ToString(),
                    IpHlpApiNative.ConvertPort(row.remotePort),
                    IpHlpApiNative.MapTcpState(row.state),
                    (int)row.owningPid
                ));
                rowPtr = IntPtr.Add(rowPtr, rowSize);
            }
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }

        return list;
    }

    private static IEnumerable<RawConnectionRecord> ReadUdpV4()
    {
        var list = new List<RawConnectionRecord>();
        int bufferSize = 0;
        uint res = IpHlpApiNative.GetExtendedUdpTable(
            IntPtr.Zero, ref bufferSize, true,
            IpHlpApiNative.AF_INET,
            IpHlpApiNative.UDP_TABLE_CLASS.UDP_TABLE_OWNER_PID);

        if (res != IpHlpApiNative.ERROR_INSUFFICIENT_BUFFER && res != IpHlpApiNative.NO_ERROR)
            return list;

        IntPtr buffer = Marshal.AllocHGlobal(bufferSize);
        try
        {
            res = IpHlpApiNative.GetExtendedUdpTable(
                buffer, ref bufferSize, true,
                IpHlpApiNative.AF_INET,
                IpHlpApiNative.UDP_TABLE_CLASS.UDP_TABLE_OWNER_PID);

            if (res != IpHlpApiNative.NO_ERROR)
                return list;

            int rowCount = Marshal.ReadInt32(buffer);
            IntPtr rowPtr = IntPtr.Add(buffer, 4);
            int rowSize = Marshal.SizeOf<IpHlpApiNative.MIB_UDPROW_OWNER_PID>();

            for (int i = 0; i < rowCount; i++)
            {
                var row = Marshal.PtrToStructure<IpHlpApiNative.MIB_UDPROW_OWNER_PID>(rowPtr);
                list.Add(new RawConnectionRecord(
                    ConnectionProtocol.Udp,
                    IpHlpApiNative.ConvertIpv4(row.localAddr),
                    IpHlpApiNative.ConvertPort(row.localPort),
                    string.Empty,
                    0,
                    "UDP_BOUND",
                    (int)row.owningPid
                ));
                rowPtr = IntPtr.Add(rowPtr, rowSize);
            }
        }
        finally
        {
            Marshal.FreeHGlobal(buffer);
        }

        return list;
    }

    private static Dictionary<int, (int ParentPid, string Name)> ReadParentPidSnapshot()
    {
        var map = new Dictionary<int, (int, string)>();
        IntPtr snapshot = IntPtr.Zero;
        try
        {
            snapshot = IpHlpApiNative.CreateToolhelp32Snapshot(IpHlpApiNative.TH32CS_SNAPPROCESS, 0);
            if (snapshot == IntPtr.Zero || snapshot == new IntPtr(-1))
                return map;

            var entry = new IpHlpApiNative.PROCESSENTRY32W
            {
                dwSize = (uint)Marshal.SizeOf<IpHlpApiNative.PROCESSENTRY32W>()
            };

            if (IpHlpApiNative.Process32FirstW(snapshot, ref entry))
            {
                do
                {
                    map[(int)entry.th32ProcessID] = ((int)entry.th32ParentProcessID, entry.szExeFile);
                } while (IpHlpApiNative.Process32NextW(snapshot, ref entry));
            }
        }
        catch
        {
            // Fallback gracefully if snapshot fails
        }
        finally
        {
            if (snapshot != IntPtr.Zero && snapshot != new IntPtr(-1))
                IpHlpApiNative.CloseHandle(snapshot);
        }

        return map;
    }

    private static ProcessMetadata ResolveProcessMetadata(
        int pid,
        Dictionary<int, (int ParentPid, string Name)> parentMap)
    {
        if (pid == 0) return new ProcessMetadata(0, "System Idle", string.Empty, 0, string.Empty, null);
        if (pid == 4) return new ProcessMetadata(4, "System", "ntoskrnl.exe", 0, string.Empty, null);

        parentMap.TryGetValue(pid, out var selfInfo);
        string parentName = string.Empty;
        if (selfInfo.ParentPid > 0 && parentMap.TryGetValue(selfInfo.ParentPid, out var parentInfo))
            parentName = parentInfo.Name;

        string procName = string.IsNullOrWhiteSpace(selfInfo.Name) ? $"PID {pid}" : selfInfo.Name;
        string exePath = string.Empty;
        string? accessError = null;

        try
        {
            using var proc = Process.GetProcessById(pid);
            procName = proc.ProcessName + ".exe";
            exePath = proc.MainModule?.FileName ?? string.Empty;
        }
        catch (Win32Exception ex)
        {
            // Зазвичай системний/захищений процес без прав адміністратора
            accessError = $"Немає доступу (Win32 {ex.NativeErrorCode})";
        }
        catch (UnauthorizedAccessException)
        {
            accessError = "Немає прав доступу";
        }
        catch (ArgumentException)
        {
            accessError = "Процес уже завершився";
        }
        catch (InvalidOperationException)
        {
            accessError = "Процес недоступний";
        }

        return new ProcessMetadata(pid, procName, exePath, selfInfo.ParentPid, parentName, accessError);
    }
}
`,
  },
];
