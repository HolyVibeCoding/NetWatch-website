import { SolutionFile } from './projectTypes';

export const csharpAppFiles: SolutionFile[] = [
  {
    path: 'src/NetWatch.App/NetWatch.App.csproj',
    name: 'NetWatch.App.csproj',
    folder: 'src/NetWatch.App',
    language: 'xml',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'WPF проєкт на .NET 8 із CommunityToolkit.Mvvm та Microsoft.Extensions.DependencyInjection.',
    content: `<Project Sdk="Microsoft.NET.Sdk">
  <PropertyGroup>
    <OutputType>WinExe</OutputType>
    <TargetFramework>net8.0-windows</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
    <UseWPF>true</UseWPF>
    <ApplicationManifest>app.manifest</ApplicationManifest>
    <Platforms>x64;AnyCPU</Platforms>
    <RootNamespace>NetWatch.App</RootNamespace>
    <AssemblyName>NetWatch</AssemblyName>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="CommunityToolkit.Mvvm" Version="8.3.2" />
    <PackageReference Include="Microsoft.Extensions.DependencyInjection" Version="8.0.1" />
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\\NetWatch.Core\\NetWatch.Core.csproj" />
  </ItemGroup>
</Project>
`,
  },
  {
    path: 'src/NetWatch.App/app.manifest',
    name: 'app.manifest',
    folder: 'src/NetWatch.App',
    language: 'xml',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Маніфест Windows UAC: asInvoker за замовчуванням із коментарем щодо прав адміністратора для HKLM та Unlocker.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<assembly manifestVersion="1.0" xmlns="urn:schemas-microsoft-com:asm.v1">
  <assemblyIdentity version="4.0.0.0" name="NetWatch.App"/>
  <trustInfo xmlns="urn:schemas-microsoft-com:asm.v2">
    <security>
      <requestedPrivileges xmlns="urn:schemas-microsoft-com:asm.v3">
        <!-- Замініть на requireAdministrator, якщо потрібна пряма правка HKLM, BootExecute та системних дескрипторів -->
        <requestedExecutionLevel level="asInvoker" uiAccess="false" />
      </requestedPrivileges>
    </security>
  </trustInfo>
  <compatibility xmlns="urn:schemas-microsoft-com:compatibility.v1">
    <application>
      <supportedOS Id="{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}" />
    </application>
  </compatibility>
</assembly>
`,
  },
  {
    path: 'src/NetWatch.App/App.xaml',
    name: 'App.xaml',
    folder: 'src/NetWatch.App',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Базові ресурси стилів, палітра кольорів і типографіка для Windows 10/11.',
    content: `<Application x:Class="NetWatch.App.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    <Application.Resources>
        <SolidColorBrush x:Key="CanvasBrush" Color="#F8FAFC"/>
        <SolidColorBrush x:Key="SurfaceBrush" Color="#FFFFFF"/>
        <SolidColorBrush x:Key="BorderBrushSubtle" Color="#E2E8F0"/>
        <SolidColorBrush x:Key="InkPrimaryBrush" Color="#0F172A"/>
        <SolidColorBrush x:Key="InkMutedBrush" Color="#475569"/>
        <SolidColorBrush x:Key="AccentBrush" Color="#2563EB"/>
        <SolidColorBrush x:Key="DangerBrush" Color="#DC2626"/>
        <SolidColorBrush x:Key="WarningBrush" Color="#D97706"/>
        <SolidColorBrush x:Key="SafeBrush" Color="#16A34A"/>

        <BooleanToVisibilityConverter x:Key="BoolToVis"/>

        <Style TargetType="Button">
            <Setter Property="Padding" Value="12,6"/>
            <Setter Property="Background" Value="#FFFFFF"/>
            <Setter Property="Foreground" Value="#0F172A"/>
            <Setter Property="BorderBrush" Value="#CBD5E1"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="Cursor" Value="Hand"/>
        </Style>

        <Style x:Key="PrimaryButton" TargetType="Button">
            <Setter Property="Padding" Value="14,6"/>
            <Setter Property="Background" Value="#2563EB"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="Cursor" Value="Hand"/>
        </Style>

        <Style x:Key="DangerButton" TargetType="Button">
            <Setter Property="Padding" Value="14,6"/>
            <Setter Property="Background" Value="#DC2626"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="Cursor" Value="Hand"/>
        </Style>
    </Application.Resources>
</Application>
`,
  },
  {
    path: 'src/NetWatch.App/App.xaml.cs',
    name: 'App.xaml.cs',
    folder: 'src/NetWatch.App',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Точка входу WPF: DI-реєстрація всіх сервісів, ініціалізація SQLite, глобальна обробка помилок.',
    content: `using System.Windows;
using System.Windows.Threading;
using Microsoft.Extensions.DependencyInjection;
using NetWatch.App.Services;
using NetWatch.App.ViewModels;
using NetWatch.App.Views;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Services;

namespace NetWatch.App;

public partial class App : Application
{
    public IServiceProvider Services { get; private set; } = null!;

    protected override async void OnStartup(StartupEventArgs e)
    {
        base.OnStartup(e);

        DispatcherUnhandledException += OnDispatcherUnhandledException;
        AppDomain.CurrentDomain.UnhandledException += OnDomainUnhandledException;

        var services = new ServiceCollection();

        // Core services
        services.AddSingleton<IConnectionCollector, NetworkCollectorService>();
        services.AddSingleton<IConnectionEnricher>(_ =>
        {
            string? mmdbPath = System.IO.Path.Combine(AppContext.BaseDirectory, "Data", "GeoLite2-Country.mmdb");
            return new FilterEnricherService(maxMindMmdbPath: mmdbPath);
        });
        services.AddSingleton<IConnectionAnalyzer, ConnectionAnalyzer>();
        services.AddSingleton<IStorageService, SqliteStorageService>();
        services.AddSingleton<ISystemSafetyService, SystemSafetyService>();
        services.AddSingleton<IConfirmationService, ConfirmationDialogService>();

        // ViewModels
        services.AddSingleton<NetworkViewModel>();
        services.AddSingleton<AutoRunViewModel>();
        services.AddSingleton<UninstallMonitorViewModel>();
        services.AddSingleton<UnlockerViewModel>();
        services.AddSingleton<CleanerViewModel>();
        services.AddSingleton<ExplorerCmdViewModel>();
        services.AddSingleton<HttpLogViewModel>();
        services.AddSingleton<MainViewModel>();

        // Main Window
        services.AddSingleton<MainWindow>();

        Services = services.BuildServiceProvider();

        try
        {
            var storage = Services.GetRequiredService<IStorageService>();
            await storage.InitializeAsync();
            await storage.LogAuditAsync("INFO", "App", "NetWatch v4 запущено.");
        }
        catch (Exception ex)
        {
            MessageBox.Show($"Помилка ініціалізації SQLite: {ex.Message}", "NetWatch v4", MessageBoxButton.OK, MessageBoxImage.Error);
        }

        var window = Services.GetRequiredService<MainWindow>();
        window.DataContext = Services.GetRequiredService<MainViewModel>();
        window.Show();
    }

    private void OnDispatcherUnhandledException(object sender, DispatcherUnhandledExceptionEventArgs e)
    {
        MessageBox.Show(
            $"Непередбачена помилка інтерфейсу:\\n{e.Exception.Message}",
            "NetWatch v4 — Безпечне перехоплення",
            MessageBoxButton.OK,
            MessageBoxImage.Warning);
        e.Handled = true;
    }

    private void OnDomainUnhandledException(object sender, UnhandledExceptionEventArgs e)
    {
        if (e.ExceptionObject is Exception ex)
        {
            MessageBox.Show($"Критична помилка фонового потоку: {ex.Message}", "NetWatch v4", MessageBoxButton.OK, MessageBoxImage.Error);
        }
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Services/ConfirmationDialogService.cs',
    name: 'ConfirmationDialogService.cs',
    folder: 'src/NetWatch.App/Services',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Реалізація вікон підтвердження для Kill, видалення файлів та правок реєстру.',
    content: `using System.Windows;
using NetWatch.App.Views;
using NetWatch.Core.Interfaces;

namespace NetWatch.App.Services;

public sealed class ConfirmationDialogService : IConfirmationService
{
    public bool ConfirmDangerousAction(string title, string message, string confirmButtonText = "Підтвердити")
    {
        var dialog = new ConfirmationDialog(title, message, confirmButtonText)
        {
            Owner = Application.Current?.MainWindow
        };
        return dialog.ShowDialog() == true;
    }

    public void ShowError(string title, string message)
    {
        MessageBox.Show(message, title, MessageBoxButton.OK, MessageBoxImage.Error);
    }

    public void ShowInfo(string title, string message)
    {
        MessageBox.Show(message, title, MessageBoxButton.OK, MessageBoxImage.Information);
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/MainViewModel.cs',
    name: 'MainViewModel.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Кореневий ViewModel головного вікна NetWatch v4 з модулями моніторингу та відновлення.',
    content: `using CommunityToolkit.Mvvm.ComponentModel;

namespace NetWatch.App.ViewModels;

public sealed partial class MainViewModel : ObservableObject
{
    public NetworkViewModel Network { get; }
    public AutoRunViewModel AutoRun { get; }
    public UninstallMonitorViewModel UninstallMonitor { get; }
    public UnlockerViewModel Unlocker { get; }
    public CleanerViewModel Cleaner { get; }
    public ExplorerCmdViewModel ExplorerCmd { get; }
    public HttpLogViewModel HttpLog { get; }

    [ObservableProperty]
    private int _selectedTabIndex;

    public string WindowTitle => "NetWatch v4 — Windows Network & Recovery Utility";

    public MainViewModel(
        NetworkViewModel network,
        AutoRunViewModel autoRun,
        UninstallMonitorViewModel uninstallMonitor,
        UnlockerViewModel unlocker,
        CleanerViewModel cleaner,
        ExplorerCmdViewModel explorerCmd,
        HttpLogViewModel httpLog)
    {
        Network = network;
        AutoRun = autoRun;
        UninstallMonitor = uninstallMonitor;
        Unlocker = unlocker;
        Cleaner = cleaner;
        ExplorerCmd = explorerCmd;
        HttpLog = httpLog;
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/NetworkViewModel.cs',
    name: 'NetworkViewModel.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Робочий Stage 1 ViewModel: live-опитування TCP/UDP, пошук, пауза, Allowlist, SHA-256, Kill, Open Folder, експорт CSV/JSONL, логи SQLite.',
    content: `using System.Collections.ObjectModel;
using System.Windows.Threading;
using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;
using Microsoft.Win32;
using NetWatch.Core.Interfaces;
using NetWatch.Core.Models;

namespace NetWatch.App.ViewModels;

public sealed partial class NetworkViewModel : ObservableObject
{
    private readonly IConnectionCollector _collector;
    private readonly IConnectionEnricher _enricher;
    private readonly IConnectionAnalyzer _analyzer;
    private readonly IStorageService _storage;
    private readonly ISystemSafetyService _safety;
    private readonly IConfirmationService _confirm;
    private readonly DispatcherTimer _pollTimer;

    private List<ConnectionEntry> _allConnections = [];
    private List<AllowlistEntry> _allowlist = [];
    private bool _isRefreshing;

    public ObservableCollection<ConnectionEntry> FilteredConnections { get; } = [];
    public ObservableCollection<AuditLogEntry> RecentLogs { get; } = [];

    [ObservableProperty] private ConnectionEntry? _selectedConnection;
    [ObservableProperty] private string _searchQuery = string.Empty;
    [ObservableProperty] private bool _isPaused;
    [ObservableProperty] private bool _hideLocalIps = true;
    [ObservableProperty] private bool _includeUdp = true;
    [ObservableProperty] private bool _onlySuspicious;
    [ObservableProperty] private string _statusMessage = "Ініціалізація моніторингу...";
    [ObservableProperty] private string _selectedSha256 = "Натисніть «SHA-256» для обчислення";

    public NetworkViewModel(
        IConnectionCollector collector,
        IConnectionEnricher enricher,
        IConnectionAnalyzer analyzer,
        IStorageService storage,
        ISystemSafetyService safety,
        IConfirmationService confirm)
    {
        _collector = collector;
        _enricher = enricher;
        _analyzer = analyzer;
        _storage = storage;
        _safety = safety;
        _confirm = confirm;

        _pollTimer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(2.5) };
        _pollTimer.Tick += async (_, _) =>
        {
            if (!IsPaused)
                await RefreshAsync();
        };

        _ = InitializeAndStartAsync();
    }

    private async Task InitializeAndStartAsync()
    {
        await ReloadAllowlistAndLogsAsync();
        await RefreshAsync();
        _pollTimer.Start();
    }

    partial void OnSearchQueryChanged(string value) => ApplyFilter();
    partial void OnHideLocalIpsChanged(bool value) => ApplyFilter();
    partial void OnOnlySuspiciousChanged(bool value) => ApplyFilter();
    partial void OnSelectedConnectionChanged(ConnectionEntry? value)
    {
        SelectedSha256 = string.IsNullOrWhiteSpace(value?.Sha256Hash)
            ? "Натисніть «SHA-256» для обчислення"
            : value.Sha256Hash;
    }

    [RelayCommand]
    private void TogglePause()
    {
        IsPaused = !IsPaused;
        StatusMessage = IsPaused ? "Пауза активована — оновлення призупинено." : "Моніторинг відновлено.";
    }

    [RelayCommand]
    private async Task RefreshAsync()
    {
        if (_isRefreshing) return;
        _isRefreshing = true;
        try
        {
            var collected = await _collector.CollectActiveConnectionsAsync(IncludeUdp);
            if (!collected.IsSuccess || collected.Value is null)
            {
                StatusMessage = collected.ErrorMessage ?? "Помилка збору сокетів.";
                return;
            }

            var list = collected.Value.ToList();

            // Паралельне збагачення обмеженим пакетом (офлайн-режим, локальний TTL-кеш)
            foreach (var entry in list.Take(80))
            {
                var info = await _enricher.EnrichAsync(entry.RemoteAddress, entry.ExecutablePath);
                entry.Domain = info.Domain;
                entry.Country = info.Country;
                entry.CountryCode = info.CountryCode;
                entry.IsLocal = info.IsLocal;
                entry.IsSigned = info.IsSigned;
                entry.SignerName = info.SignerName;
            }

            _analyzer.Analyze(list, _allowlist);
            _allConnections = list;
            ApplyFilter();

            int alertCount = list.Count(c =>
                c.Flags.HasFlag(RiskFlags.TempOrAppData) ||
                c.Flags.HasFlag(RiskFlags.SuspiciousParent) ||
                c.Flags.HasFlag(RiskFlags.RarePort));

            StatusMessage = $"Оновлено: {DateTime.Now:HH:mm:ss} · Всього: {list.Count} · Підозрілих: {alertCount}";

            var suspicious = list.Where(c => c.Flags != RiskFlags.None && !c.Flags.HasFlag(RiskFlags.Allowlisted)).Take(15);
            await _storage.LogConnectionsAsync(suspicious);
        }
        catch (Exception ex)
        {
            StatusMessage = $"Помилка циклу оновлення: {ex.Message}";
            await _storage.LogAuditAsync("ERROR", "Network", ex.Message);
        }
        finally
        {
            _isRefreshing = false;
        }
    }

    private void ApplyFilter()
    {
        string q = SearchQuery.Trim().ToLowerInvariant();
        var query = _allConnections.AsEnumerable();

        if (HideLocalIps)
            query = query.Where(c => !c.IsLocal);

        if (OnlySuspicious)
            query = query.Where(c => c.Flags != RiskFlags.None && !c.Flags.HasFlag(RiskFlags.Allowlisted));

        if (!string.IsNullOrWhiteSpace(q))
        {
            query = query.Where(c =>
                c.ProcessName.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                c.RemoteAddress.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                c.Domain.Contains(q, StringComparison.OrdinalIgnoreCase) ||
                c.ProcessId.ToString().Contains(q));
        }

        FilteredConnections.Clear();
        foreach (var item in query.Take(500))
            FilteredConnections.Add(item);
    }

    [RelayCommand]
    private async Task ComputeSha256Async()
    {
        if (SelectedConnection is null) return;
        SelectedSha256 = "Обчислення SHA-256...";
        var res = await _safety.ComputeSha256Async(SelectedConnection.ExecutablePath);
        if (res.IsSuccess && res.Value is not null)
        {
            SelectedConnection.Sha256Hash = res.Value;
            SelectedSha256 = res.Value;
            await _storage.LogAuditAsync("INFO", "SHA-256", $"{SelectedConnection.ProcessName}: {res.Value}", SelectedConnection.ProcessId);
            await ReloadAllowlistAndLogsAsync();
        }
        else
        {
            SelectedSha256 = res.ErrorMessage ?? "Помилка";
        }
    }

    [RelayCommand]
    private async Task KillSelectedProcessAsync()
    {
        if (SelectedConnection is null) return;
        var target = SelectedConnection;

        bool confirmed = _confirm.ConfirmDangerousAction(
            "Завершення процесу",
            $"Ви дійсно хочете примусово завершити процес {target.ProcessName} (PID: {target.ProcessId}) та його дочірні процеси?",
            "Завершити процес");

        if (!confirmed) return;

        var res = _safety.KillProcessTree(target.ProcessId);
        if (res.IsSuccess)
        {
            await _storage.LogAuditAsync("WARN", "Kill", $"Завершено {target.ProcessName} (PID {target.ProcessId})", target.ProcessId, target.RemoteAddress);
            await ReloadAllowlistAndLogsAsync();
            await RefreshAsync();
        }
        else
        {
            _confirm.ShowError("Не вдалося завершити процес", res.ErrorMessage ?? "Невідома помилка");
            await _storage.LogAuditAsync("ERROR", "Kill", res.ErrorMessage ?? "Помилка", target.ProcessId);
            await ReloadAllowlistAndLogsAsync();
        }
    }

    [RelayCommand]
    private void OpenSelectedFolder()
    {
        if (SelectedConnection is null) return;
        var res = _safety.OpenContainingFolder(SelectedConnection.ExecutablePath);
        if (!res.IsSuccess)
            _confirm.ShowError("Відкриття папки", res.ErrorMessage ?? "Не вдалося відкрити папку.");
    }

    [RelayCommand]
    private async Task AddToAllowlistAsync()
    {
        if (SelectedConnection is null) return;
        await _storage.AddAllowlistAsync(
            SelectedConnection.ProcessName,
            SelectedConnection.ExecutablePath,
            SelectedConnection.RemoteAddress,
            "Додано користувачем вручну");
        await _storage.LogAuditAsync("INFO", "Allowlist", $"Додано {SelectedConnection.ProcessName}", SelectedConnection.ProcessId, SelectedConnection.RemoteAddress);
        await ReloadAllowlistAndLogsAsync();
        _analyzer.ResetBaseline();
        await RefreshAsync();
    }

    [RelayCommand]
    private async Task ExportCsvAsync()
    {
        var dlg = new SaveFileDialog { Filter = "CSV файли (*.csv)|*.csv", FileName = $"netwatch_{DateTime.Now:yyyyMMdd_HHmm}.csv" };
        if (dlg.ShowDialog() != true) return;
        await _storage.ExportCsvAsync(dlg.FileName, FilteredConnections);
        await _storage.LogAuditAsync("INFO", "Export", $"Експортовано CSV: {dlg.FileName}");
        await ReloadAllowlistAndLogsAsync();
    }

    [RelayCommand]
    private async Task ExportJsonlAsync()
    {
        var dlg = new SaveFileDialog { Filter = "JSON Lines (*.jsonl)|*.jsonl", FileName = $"netwatch_{DateTime.Now:yyyyMMdd_HHmm}.jsonl" };
        if (dlg.ShowDialog() != true) return;
        await _storage.ExportJsonlAsync(dlg.FileName, FilteredConnections);
        await _storage.LogAuditAsync("INFO", "Export", $"Експортовано JSONL: {dlg.FileName}");
        await ReloadAllowlistAndLogsAsync();
    }

    private async Task ReloadAllowlistAndLogsAsync()
    {
        try
        {
            _allowlist = (await _storage.GetAllowlistAsync()).ToList();
            var logs = await _storage.GetRecentLogsAsync(80);
            RecentLogs.Clear();
            foreach (var l in logs) RecentLogs.Add(l);
        }
        catch { }
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/ModuleViewModels.cs',
    name: 'ModuleViewModels.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Модулі v4',
    summary: 'Каркасні ViewModel для модулів Stage 2/3: AutoRun, Uninstall & Monitor, Unlocker, Cleaner, Explorer + CMD, HTTP-лог.',
    content: `using CommunityToolkit.Mvvm.ComponentModel;

namespace NetWatch.App.ViewModels;

public sealed partial class AutoRunViewModel : ObservableObject
{
    public string Title => "AutoRun / Реєстр та служби";
    public string StageNote => "Stage 2: Run, RunOnce, Winlogon, AppInit_DLLs, BootExecute та ServiceController.";
}

public sealed partial class UninstallMonitorViewModel : ObservableObject
{
    public string Title => "Uninstall & Monitor";
    public string StageNote => "Stage 3: Список встановлених програм, пошук залишків і знімок До / Після.";
}

public sealed partial class UnlockerViewModel : ObservableObject
{
    public string Title => "Unlocker";
    public string StageNote => "Stage 2: Пошук блокуючих процесів через rstrtmgr.dll, Kill та MoveFileEx.";
}

public sealed partial class CleanerViewModel : ObservableObject
{
    public string Title => "Cleaner";
    public string StageNote => "Stage 3: Безпечне очищення Temp, кешу та логів з підрахунком МБ і Allowlist.";
}

public sealed partial class ExplorerCmdViewModel : ObservableObject
{
    public string Title => "Explorer + CMD";
    public string StageNote => "Stage 2: Вбудований менеджер файлів, SHA-256 і швидкий запуск cmd.exe у каталозі.";
}

public sealed partial class HttpLogViewModel : ObservableObject
{
    public string Title => "HTTP-лог / фільтри хостів";
    public string StageNote => "Stage 3: Фільтрація та аналіз запитів за доменом, процесом, типом і статусом.";
}
`,
  },
  {
    path: 'src/NetWatch.App/Views/MainWindow.xaml',
    name: 'MainWindow.xaml',
    folder: 'src/NetWatch.App/Views',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Головне вікно NetWatch v4 з вкладками для модулів моніторингу та обслуговування Windows.',
    content: `<Window x:Class="NetWatch.App.Views.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        xmlns:views="clr-namespace:NetWatch.App.Views"
        Title="{Binding WindowTitle}"
        Height="780" Width="1360"
        MinHeight="600" MinWidth="1024"
        Background="{StaticResource CanvasBrush}"
        WindowStartupLocation="CenterScreen">
    <Grid>
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto"/>
            <RowDefinition Height="*"/>
        </Grid.RowDefinitions>

        <Border Grid.Row="0" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="0,0,0,1" Padding="20,12">
            <DockPanel>
                <TextBlock Text="NetWatch v4" FontSize="18" FontWeight="Bold" Foreground="{StaticResource InkPrimaryBrush}" VerticalAlignment="Center"/>
                <TextBlock Text="  ·  Windows 10/11 x64  ·  .NET 8 WPF" FontSize="12" Foreground="{StaticResource InkMutedBrush}" VerticalAlignment="Center"/>
            </DockPanel>
        </Border>

        <TabControl Grid.Row="1" SelectedIndex="{Binding SelectedTabIndex}" Margin="12" Background="Transparent" BorderThickness="0">
            <TabItem Header="Мережа">
                <views:NetworkView DataContext="{Binding Network}"/>
            </TabItem>
            <TabItem Header="AutoRun / Реєстр">
                <Border Padding="24" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="1">
                    <StackPanel>
                        <TextBlock Text="{Binding AutoRun.Title}" FontSize="16" FontWeight="SemiBold"/>
                        <TextBlock Text="{Binding AutoRun.StageNote}" Margin="0,6,0,0" Foreground="{StaticResource InkMutedBrush}"/>
                    </StackPanel>
                </Border>
            </TabItem>
            <TabItem Header="Uninstall &amp; Monitor">
                <Border Padding="24" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="1">
                    <StackPanel>
                        <TextBlock Text="{Binding UninstallMonitor.Title}" FontSize="16" FontWeight="SemiBold"/>
                        <TextBlock Text="{Binding UninstallMonitor.StageNote}" Margin="0,6,0,0" Foreground="{StaticResource InkMutedBrush}"/>
                    </StackPanel>
                </Border>
            </TabItem>
            <TabItem Header="Unlocker">
                <Border Padding="24" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="1">
                    <StackPanel>
                        <TextBlock Text="{Binding Unlocker.Title}" FontSize="16" FontWeight="SemiBold"/>
                        <TextBlock Text="{Binding Unlocker.StageNote}" Margin="0,6,0,0" Foreground="{StaticResource InkMutedBrush}"/>
                    </StackPanel>
                </Border>
            </TabItem>
            <TabItem Header="Cleaner">
                <Border Padding="24" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="1">
                    <StackPanel>
                        <TextBlock Text="{Binding Cleaner.Title}" FontSize="16" FontWeight="SemiBold"/>
                        <TextBlock Text="{Binding Cleaner.StageNote}" Margin="0,6,0,0" Foreground="{StaticResource InkMutedBrush}"/>
                    </StackPanel>
                </Border>
            </TabItem>
            <TabItem Header="Explorer + CMD">
                <Border Padding="24" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="1">
                    <StackPanel>
                        <TextBlock Text="{Binding ExplorerCmd.Title}" FontSize="16" FontWeight="SemiBold"/>
                        <TextBlock Text="{Binding ExplorerCmd.StageNote}" Margin="0,6,0,0" Foreground="{StaticResource InkMutedBrush}"/>
                    </StackPanel>
                </Border>
            </TabItem>
            <TabItem Header="HTTP-лог">
                <Border Padding="24" Background="{StaticResource SurfaceBrush}" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="1">
                    <StackPanel>
                        <TextBlock Text="{Binding HttpLog.Title}" FontSize="16" FontWeight="SemiBold"/>
                        <TextBlock Text="{Binding HttpLog.StageNote}" Margin="0,6,0,0" Foreground="{StaticResource InkMutedBrush}"/>
                    </StackPanel>
                </Border>
            </TabItem>
        </TabControl>
    </Grid>
</Window>
`,
  },
  {
    path: 'src/NetWatch.App/Views/MainWindow.xaml.cs',
    name: 'MainWindow.xaml.cs',
    folder: 'src/NetWatch.App/Views',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WPF Shell',
    summary: 'Code-behind головного вікна WPF.',
    content: `using System.Windows;

namespace NetWatch.App.Views;

public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Views/NetworkView.xaml',
    name: 'NetworkView.xaml',
    folder: 'src/NetWatch.App/Views',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Інтерфейс модуля Мережі за ескізом: Пошук / Пауза / Експорт, таблиця TCP/UDP, права панель Деталі (Шлях, SHA-256, Kill, Whitelist), нижній SQLite-лог.',
    content: `<UserControl x:Class="NetWatch.App.Views.NetworkView"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml">
    <Grid Background="{StaticResource SurfaceBrush}">
        <Grid.RowDefinitions>
            <RowDefinition Height="Auto"/>
            <RowDefinition Height="*"/>
            <RowDefinition Height="150"/>
        </Grid.RowDefinitions>

        <!-- Верхня панель: Пошук | Фільтри | Пауза | Експорт -->
        <Border Grid.Row="0" Padding="12,10" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="0,0,0,1">
            <DockPanel LastChildFill="False">
                <TextBox Width="280" Text="{Binding SearchQuery, UpdateSourceTrigger=PropertyChanged}" VerticalContentAlignment="Center" Padding="8,4" Margin="0,0,12,0" ToolTip="Пошук за процесом, PID, IP або доменом"/>
                <CheckBox Content="Приховати локальні IP" IsChecked="{Binding HideLocalIps}" VerticalAlignment="Center" Margin="0,0,12,0"/>
                <CheckBox Content="Лише підозрілі" IsChecked="{Binding OnlySuspicious}" VerticalAlignment="Center" Margin="0,0,12,0"/>
                <CheckBox Content="UDP" IsChecked="{Binding IncludeUdp}" VerticalAlignment="Center" Margin="0,0,16,0"/>

                <Button Content="{Binding IsPaused, StringFormat=Пауза: {0}}" Command="{Binding TogglePauseCommand}" Margin="0,0,8,0"/>
                <Button Content="Оновити" Command="{Binding RefreshCommand}" Margin="0,0,8,0"/>

                <StackPanel DockPanel.Dock="Right" Orientation="Horizontal">
                    <Button Content="Експорт CSV" Command="{Binding ExportCsvCommand}" Margin="0,0,8,0"/>
                    <Button Content="JSONL" Command="{Binding ExportJsonlCommand}"/>
                </StackPanel>
            </DockPanel>
        </Border>

        <!-- Центр: Таблиця + Права панель Деталі -->
        <Grid Grid.Row="1">
            <Grid.ColumnDefinitions>
                <ColumnDefinition Width="*"/>
                <ColumnDefinition Width="320"/>
            </Grid.ColumnDefinitions>

            <DataGrid Grid.Column="0"
                      ItemsSource="{Binding FilteredConnections}"
                      SelectedItem="{Binding SelectedConnection}"
                      AutoGenerateColumns="False"
                      IsReadOnly="True"
                      GridLinesVisibility="Horizontal"
                      HeadersVisibility="Column"
                      BorderThickness="0,0,1,0"
                      BorderBrush="{StaticResource BorderBrushSubtle}"
                      RowHeight="30">
                <DataGrid.Columns>
                    <DataGridTextColumn Header="Протокол" Binding="{Binding Protocol}" Width="68"/>
                    <DataGridTextColumn Header="Процес" Binding="{Binding ProcessName}" Width="145"/>
                    <DataGridTextColumn Header="PID" Binding="{Binding ProcessId}" Width="65"/>
                    <DataGridTextColumn Header="PPID" Binding="{Binding ParentProcessId}" Width="65"/>
                    <DataGridTextColumn Header="IP:Порт" Binding="{Binding RemoteEndpoint}" Width="165"/>
                    <DataGridTextColumn Header="Статус" Binding="{Binding State}" Width="105"/>
                    <DataGridTextColumn Header="Домен" Binding="{Binding Domain}" Width="170"/>
                    <DataGridTextColumn Header="Країна" Binding="{Binding CountryCode}" Width="60"/>
                    <DataGridTextColumn Header="Ризик" Binding="{Binding RiskSummary}" Width="*"/>
                </DataGrid.Columns>
            </DataGrid>

            <!-- Права панель Деталі -->
            <Border Grid.Column="1" Padding="14" Background="{StaticResource CanvasBrush}">
                <StackPanel>
                    <TextBlock Text="Деталі з'єднання" FontSize="14" FontWeight="SemiBold" Margin="0,0,0,10"/>
                    <TextBlock Text="Процес / Батько" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBlock Text="{Binding SelectedConnection.ProcessName, FallbackValue=—}" FontWeight="SemiBold" Margin="0,2,0,8"/>

                    <TextBlock Text="Шлях до файлу" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBox Text="{Binding SelectedConnection.ExecutablePath, Mode=OneWay, FallbackValue=—}" IsReadOnly="True" TextWrapping="Wrap" Margin="0,2,0,8" Padding="6,4" FontSize="11"/>

                    <TextBlock Text="Цифровий підпис" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBlock Text="{Binding SelectedConnection.SignerName, FallbackValue=—}" Margin="0,2,0,8"/>

                    <TextBlock Text="SHA-256" FontSize="11" Foreground="{StaticResource InkMutedBrush}"/>
                    <TextBox Text="{Binding SelectedSha256, Mode=OneWay}" IsReadOnly="True" FontFamily="Consolas" FontSize="10" TextWrapping="Wrap" Margin="0,2,0,12" Padding="6,4"/>

                    <WrapPanel>
                        <Button Content="SHA-256" Command="{Binding ComputeSha256Command}" Margin="0,0,6,6"/>
                        <Button Content="Відкрити папку" Command="{Binding OpenSelectedFolderCommand}" Margin="0,0,6,6"/>
                        <Button Content="Allowlist" Command="{Binding AddToAllowlistCommand}" Margin="0,0,6,6"/>
                        <Button Content="Kill процес" Style="{StaticResource DangerButton}" Command="{Binding KillSelectedProcessCommand}" Margin="0,0,0,6"/>
                    </WrapPanel>
                </StackPanel>
            </Border>
        </Grid>

        <!-- Нижній журнал SQLite -->
        <Border Grid.Row="2" BorderBrush="{StaticResource BorderBrushSubtle}" BorderThickness="0,1,0,0" Padding="10,6">
            <DockPanel>
                <TextBlock DockPanel.Dock="Top" Text="{Binding StatusMessage}" FontSize="11" Foreground="{StaticResource InkMutedBrush}" Margin="0,0,0,4"/>
                <DataGrid ItemsSource="{Binding RecentLogs}" AutoGenerateColumns="False" IsReadOnly="True" HeadersVisibility="Column" GridLinesVisibility="Horizontal" RowHeight="24">
                    <DataGrid.Columns>
                        <DataGridTextColumn Header="Час" Binding="{Binding TimestampUtc, StringFormat=HH:mm:ss}" Width="75"/>
                        <DataGridTextColumn Header="Рівень" Binding="{Binding Level}" Width="65"/>
                        <DataGridTextColumn Header="Джерело" Binding="{Binding Source}" Width="90"/>
                        <DataGridTextColumn Header="Повідомлення" Binding="{Binding Message}" Width="*"/>
                    </DataGrid.Columns>
                </DataGrid>
            </DockPanel>
        </Border>
    </Grid>
</UserControl>
`,
  },
  {
    path: 'src/NetWatch.App/Views/NetworkView.xaml.cs',
    name: 'NetworkView.xaml.cs',
    folder: 'src/NetWatch.App/Views',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Мережа',
    summary: 'Code-behind для NetworkView.',
    content: `using System.Windows.Controls;

namespace NetWatch.App.Views;

public partial class NetworkView : UserControl
{
    public NetworkView()
    {
        InitializeComponent();
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/Views/ConfirmationDialog.xaml',
    name: 'ConfirmationDialog.xaml',
    folder: 'src/NetWatch.App/Views',
    language: 'xaml',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Модальне вікно підтвердження небезпечних дій (Kill, видалення файлів, правка реєстру).',
    content: `<Window x:Class="NetWatch.App.Views.ConfirmationDialog"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Підтвердження дії"
        Width="440" SizeToContent="Height"
        WindowStartupLocation="CenterOwner"
        ResizeMode="NoResize"
        Background="{StaticResource SurfaceBrush}">
    <StackPanel Margin="20">
        <TextBlock x:Name="TitleText" FontSize="15" FontWeight="SemiBold" Foreground="{StaticResource InkPrimaryBrush}"/>
        <TextBlock x:Name="MessageText" Margin="0,10,0,18" TextWrapping="Wrap" Foreground="{StaticResource InkMutedBrush}"/>
        <StackPanel Orientation="Horizontal" HorizontalAlignment="Right">
            <Button Content="Скасувати" IsCancel="True" Margin="0,0,8,0"/>
            <Button x:Name="ConfirmBtn" Style="{StaticResource DangerButton}" Click="OnConfirmClick"/>
        </StackPanel>
    </StackPanel>
</Window>
`,
  },
  {
    path: 'src/NetWatch.App/Views/ConfirmationDialog.xaml.cs',
    name: 'ConfirmationDialog.xaml.cs',
    folder: 'src/NetWatch.App/Views',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'Безпека',
    summary: 'Логіка підтвердження модального діалогу.',
    content: `using System.Windows;

namespace NetWatch.App.Views;

public partial class ConfirmationDialog : Window
{
    public ConfirmationDialog(string title, string message, string confirmLabel)
    {
        InitializeComponent();
        TitleText.Text = title;
        MessageText.Text = message;
        ConfirmBtn.Content = confirmLabel;
    }

    private void OnConfirmClick(object sender, RoutedEventArgs e)
    {
        DialogResult = true;
    }
}
`,
  },
  {
    path: 'README.md',
    name: 'README.md',
    folder: '',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'Документація',
    summary: 'Повна документація NetWatch v4: 16 модулів, архітектура Solution, WinRE/WinPE запуск, GitHub Actions білд .exe та безпека.',
    content: `# NetWatch v4 — Windows Network & Recovery Utility

Мінімалістичний десктопний застосунок на **C# (.NET 8, WPF, MVVM через CommunityToolkit.Mvvm)** для моніторингу активних TCP/UDP з'єднань, діагностики загроз, адміністрування та відновлення Windows 10/11 x64 (включаючи роботу у **WinRE / WinPE**).

## Швидкий старт

1. Встановіть **.NET 8 SDK** (Windows x64) та **Visual Studio 2022** (workload: *.NET desktop development*).
2. Відкрийте \`NetWatch.sln\` або виконайте у терміналі:
   \`\`\`powershell
   dotnet restore NetWatch.sln
   dotnet build NetWatch.sln -c Release
   dotnet run --project src/NetWatch.App/NetWatch.App.csproj
   \`\`\`
3. *(Опційно)* Для офлайн GeoIP покладіть \`GeoLite2-Country.mmdb\` у папку:
   \`src/NetWatch.App/bin/Debug/net8.0-windows/Data/GeoLite2-Country.mmdb\`
   База додається користувачем окремо за умовами її ліцензії; зовнішні HTTP-запити вимкнено.

## Склад Solution (\`NetWatch.sln\`)

- **\`src/NetWatch.Core\`** — незалежне ядро та сервіси:
  - \`IpHlpApiNative\` — P/Invoke над \`iphlpapi.dll\` (\`GetExtendedTcpTable\`, \`GetExtendedUdpTable\`) і \`CreateToolhelp32Snapshot\` (Parent PID).
  - \`NetworkCollectorService\` — збір сокетів і метаданих процесів у \`try/catch\`.
  - \`FilterEnricherService\` — фільтр локальних IP, DNS, опційний офлайн MaxMind GeoIP2, перевірка Authenticode.
  - \`ConnectionAnalyzer\` — детекція \`NEW\`, запусків із \`Temp/AppData\`, рідкісних портів, підозрілого Parent PID та Allowlist.
  - \`SqliteStorageService\` — база \`%LocalAppData%\\NetWatchV4\\netwatch.db\` (\`Microsoft.Data.Sqlite\`) + експорт CSV / JSONL.
  - \`SystemSafetyService\` — SHA-256, \`KillProcessTree\`, \`OpenContainingFolder\`, \`MoveFileEx\`.
  - \`Services/Modules/*\` — Автозапуск, Розблокування (\`rstrtmgr.dll\`), Cleaner, Uninstall & Monitor, Файловий менеджер, NHelper, Інспектор процесів, Політики системи, RecoveryKit, Сканер 21/21, EFI/BCD аудит, T-Helper / DMHelper, WinRE-середовище.
- **\`src/NetWatch.App\`** — WPF інтерфейс (\`MainWindow\`, \`NetworkView\`, \`ConfirmationDialog\`, ViewModels та офлайн-міні-ігри).
- **\`.github/workflows/build-exe.yml\`** — автоматичний білд \`.exe\` для Windows x64 та WinRE.
- **\`scripts/publish-winre.ps1\`** — локальна збірка портативного single-file \`.exe\` на флешку відновлення.

## Усі 16 модулів

| Група | Модулі |
| :--- | :--- |
| **Моніторинг** | Мережа (TCP/UDP) · Інспектор процесів · HTTP-лог · Сканер загроз 21/21 |
| **Відновлення** | WinRE / RecoveryKit · EFI / Завантажувачі · T-Helper / DMHelper · WinRE / Build EXE |
| **Система** | Політики системи · Автозапуск / Служби · Uninstall & Monitor · NHelper |
| **Інструменти** | Розблокування файлів (\`rstrtmgr.dll\`) · Cleaner · Файловий менеджер / CMD · Офлайн міні-ігри (Сапер, Змійка, 2048) |

## Збірка .exe для WinRE / WinPE

### Локально (PowerShell)
\`\`\`powershell
./scripts/publish-winre.ps1 -UsbDrive "E:\\"
\`\`\`
Або напряму:
\`\`\`powershell
dotnet publish src/NetWatch.App/NetWatch.App.csproj -c Release -r win-x64 --self-contained true -p:PublishSingleFile=true -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true -o publish/winre-x64
\`\`\`
У середовищі відновлення (WinRE) відкрийте командний рядок та запустіть:
\`\`\`cmd
X:\\> E:\\NetWatch\\NetWatch.exe
\`\`\`

### Через GitHub Actions
Workflow \`.github/workflows/build-exe.yml\` автоматично збирає:
- \`NetWatch-v4-win-x64-WinRE.exe\` — self-contained single-file (не потребує встановленого .NET 8).
- \`NetWatch-v4-win-x64-compact.zip\` — компактна framework-dependent збірка.
- \`SHA256SUMS.txt\` — контрольні суми.

При створенні тегу \`v*\` артефакти автоматично публікуються у **GitHub Releases**.

## Безпека та права доступу

- Усі системні операції (\`Process\`, файлова система, реєстр, P/Invoke) обгорнуті в \`try/catch\` і повертають \`SafeResult<T>\`.
- Небезпечні дії (Kill процесу, видалення файлів, правка реєстру, \`bcdboot\`, Shredder) вимагають явного підтвердження через \`ConfirmationDialogService\`.
- Завершення критичних системних процесів PID 0 і PID 4 заблоковано.
- Функції перевірки \`sethc.exe\` / \`utilman.exe\` реалізовані виключно як перевірка цілісності та SFC-відновлення.
- За замовчуванням \`app.manifest\` використовує \`asInvoker\`; для правок \`HKLM\`, \`BootExecute\` і BCD запускайте застосунок **від імені адміністратора**.
`,
  },
];
