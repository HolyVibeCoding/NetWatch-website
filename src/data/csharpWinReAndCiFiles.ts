import { SolutionFile } from './projectTypes';

export const csharpWinReAndCiFiles: SolutionFile[] = [
  {
    path: '.github/workflows/build-exe.yml',
    name: 'build-exe.yml',
    folder: '.github/workflows',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'GitHub Actions',
    summary: 'GitHub Actions workflow для автоматичного білду self-contained single-file NetWatch.exe (Windows x64, готовий до WinRE/WinPE), генерації SHA-256 та публікації релізу.',
    content: `name: Build NetWatch v4 EXE (WinRE Ready)

on:
  push:
    branches: [ main, master ]
    tags: [ 'v*' ]
  pull_request:
    branches: [ main, master ]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build-windows-exe:
    runs-on: windows-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup .NET 8 SDK
        uses: actions/setup-dotnet@v4
        with:
          dotnet-version: '8.0.x'

      - name: Restore NuGet dependencies
        run: dotnet restore NetWatch.sln

      - name: Build Release configuration
        run: dotnet build NetWatch.sln -c Release --no-restore

      - name: Publish Standalone Single-File EXE (WinRE / WinPE ready)
        run: |
          dotnet publish src/NetWatch.App/NetWatch.App.csproj \`
            -c Release \`
            -r win-x64 \`
            --self-contained true \`
            -p:PublishSingleFile=true \`
            -p:IncludeNativeLibrariesForSelfExtract=true \`
            -p:EnableCompressionInSingleFile=true \`
            -p:DebugType=None \`
            -p:DebugSymbols=false \`
            -o publish/win-x64-standalone

      - name: Publish Compact Framework-Dependent Build
        run: |
          dotnet publish src/NetWatch.App/NetWatch.App.csproj \`
            -c Release \`
            -r win-x64 \`
            --self-contained false \`
            -o publish/win-x64-compact

      - name: Generate SHA-256 Checksums
        shell: pwsh
        run: |
          $exeHash = (Get-FileHash publish/win-x64-standalone/NetWatch.exe -Algorithm SHA256).Hash
          "SHA256 (NetWatch-v4-win-x64-WinRE.exe) = $exeHash" | Out-File -Encoding utf8 publish/SHA256SUMS.txt
          Copy-Item publish/win-x64-standalone/NetWatch.exe publish/NetWatch-v4-win-x64-WinRE.exe
          Compress-Archive -Path publish/win-x64-compact/* -DestinationPath publish/NetWatch-v4-win-x64-compact.zip -Force

      - name: Upload Build Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: NetWatch-v4-Windows-x64
          path: |
            publish/NetWatch-v4-win-x64-WinRE.exe
            publish/NetWatch-v4-win-x64-compact.zip
            publish/SHA256SUMS.txt
          retention-days: 30

  publish-release:
    if: startsWith(github.ref, 'refs/tags/v')
    needs: build-windows-exe
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - name: Download Build Artifacts
        uses: actions/download-artifact@v4
        with:
          name: NetWatch-v4-Windows-x64
          path: publish

      - name: Publish GitHub Release on Tag
        uses: softprops/action-gh-release@v2
        with:
          files: |
            publish/NetWatch-v4-win-x64-WinRE.exe
            publish/NetWatch-v4-win-x64-compact.zip
            publish/SHA256SUMS.txt
          generate_release_notes: true
`,
  },
  {
    path: 'scripts/publish-winre.ps1',
    name: 'publish-winre.ps1',
    folder: 'scripts',
    language: 'markdown',
    stage: 'Stage 1',
    module: 'WinRE / WinPE',
    summary: 'Локальний PowerShell-скрипт для збірки портативного NetWatch.exe (self-contained, без залежності від встановленого .NET у WinRE) та копіювання на флешку.',
    content: `# Локальна збірка портативного NetWatch.exe для Windows Recovery Environment (WinRE / WinPE)
param(
    [string]$OutputDir = ".\\publish\\winre-x64",
    [string]$UsbDrive = ""
)

$ErrorActionPreference = "Stop"

Write-Host "Збірка NetWatch v4 Standalone Single-File (win-x64)..." -ForegroundColor Cyan

dotnet publish "src/NetWatch.App/NetWatch.App.csproj" \`
    -c Release \`
    -r win-x64 \`
    --self-contained true \`
    -p:PublishSingleFile=true \`
    -p:IncludeNativeLibrariesForSelfExtract=true \`
    -p:EnableCompressionInSingleFile=true \`
    -p:DebugType=None \`
    -p:DebugSymbols=false \`
    -o $OutputDir

$exePath = Join-Path $OutputDir "NetWatch.exe"
$hash = (Get-FileHash $exePath -Algorithm SHA256).Hash
Write-Host "Готово: $exePath" -ForegroundColor Green
Write-Host "SHA-256: $hash" -ForegroundColor DarkGray

if ($UsbDrive -ne "" -and (Test-Path $UsbDrive)) {
    $dest = Join-Path $UsbDrive "NetWatch"
    New-Item -ItemType Directory -Force -Path $dest | Out-Null
    Copy-Item $exePath (Join-Path $dest "NetWatch.exe") -Force
    Write-Host "Скопійовано на носій відновлення: $dest\\NetWatch.exe" -ForegroundColor Green
    Write-Host "У WinRE запустіть командний рядок і виконайте: $dest\\NetWatch.exe"
}
`,
  },
  {
    path: 'src/NetWatch.Core/Services/Modules/WinReEnvironmentService.cs',
    name: 'WinReEnvironmentService.cs',
    folder: 'src/NetWatch.Core/Services/Modules',
    language: 'csharp',
    stage: 'Stage 1',
    module: 'WinRE / WinPE',
    summary: 'Автовизначення середовища відновлення (WinRE / WinPE), пошук офлайн-інсталяцій Windows на всіх дисках (C:-Z:) та безпечна робота без мережі.',
    content: `using System.Diagnostics;
using Microsoft.Win32;
using NetWatch.Core.Models;

namespace NetWatch.Core.Services.Modules;

public sealed record OfflineWindowsInstallation(
    string DriveRoot,
    string WindowsDirectory,
    string System32Directory,
    string SoftwareHivePath,
    string SystemHivePath,
    bool IsActiveOs
);

public sealed class WinReEnvironmentService
{
    public bool IsRunningInWinReOrWinPe()
    {
        try
        {
            string sysRoot = Environment.GetEnvironmentVariable("SystemRoot") ?? string.Empty;
            if (sysRoot.StartsWith("X:\\\\", StringComparison.OrdinalIgnoreCase))
                return true;

            using var key = Registry.LocalMachine.OpenSubKey(@"SYSTEM\\CurrentControlSet\\Control\\MiniNT");
            return key is not null;
        }
        catch
        {
            return false;
        }
    }

    public IReadOnlyList<OfflineWindowsInstallation> DiscoverWindowsInstallations()
    {
        var results = new List<OfflineWindowsInstallation>();
        string activeWin = Environment.GetFolderPath(Environment.SpecialFolder.Windows);

        foreach (var drive in DriveInfo.GetDrives())
        {
            try
            {
                if (!drive.IsReady || drive.DriveType is not (DriveType.Fixed or DriveType.Removable))
                    continue;

                string winDir = Path.Combine(drive.RootDirectory.FullName, "Windows");
                string sys32 = Path.Combine(winDir, "System32");
                string configDir = Path.Combine(sys32, "config");

                if (!File.Exists(Path.Combine(sys32, "ntoskrnl.exe")))
                    continue;

                results.Add(new OfflineWindowsInstallation(
                    drive.RootDirectory.FullName,
                    winDir,
                    sys32,
                    Path.Combine(configDir, "SOFTWARE"),
                    Path.Combine(configDir, "SYSTEM"),
                    string.Equals(winDir.TrimEnd('\\\\'), activeWin.TrimEnd('\\\\'), StringComparison.OrdinalIgnoreCase)
                ));
            }
            catch
            {
                // Ігноруємо зашифровані BitLocker або недоступні томи
            }
        }

        return results;
    }

    public SafeResult<string> MountOfflineHives(OfflineWindowsInstallation target, string prefix = "NW_Offline")
    {
        if (target.IsActiveOs)
            return SafeResult<string>.Fail("Активну ОС не потрібно монтувати як офлайн-реєстр.");

        try
        {
            RunReg($"load HKLM\\\\{prefix}_SOFTWARE \"{target.SoftwareHivePath}\"");
            RunReg($"load HKLM\\\\{prefix}_SYSTEM \"{target.SystemHivePath}\"");
            return SafeResult<string>.Ok($"Змонтовано HKLM\\\\{prefix}_SOFTWARE та HKLM\\\\{prefix}_SYSTEM");
        }
        catch (Exception ex)
        {
            return SafeResult<string>.Fail($"Помилка монтування офлайн-кущів: {ex.Message}");
        }
    }

    public SafeResult<bool> UnmountOfflineHives(string prefix = "NW_Offline")
    {
        if (string.IsNullOrWhiteSpace(prefix) ||
            !System.Text.RegularExpressions.Regex.IsMatch(prefix, "^[A-Za-z0-9_]+$"))
        {
            return SafeResult<bool>.Fail("Некоректний префікс гілки реєстру.");
        }

        try
        {
            RunReg("unload", $"HKLM\\\\{prefix}_SOFTWARE");
            RunReg("unload", $"HKLM\\\\{prefix}_SYSTEM");
            return SafeResult<bool>.Ok(true);
        }
        catch (Exception ex)
        {
            return SafeResult<bool>.Fail($"Помилка розмонтування: {ex.Message}");
        }
    }

    private static void RunReg(params string[] args)
    {
        var psi = new ProcessStartInfo("reg.exe")
        {
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };
        foreach (var arg in args)
            psi.ArgumentList.Add(arg);

        using var p = Process.Start(psi);
        p?.WaitForExit(10000);
    }
}
`,
  },
  {
    path: 'src/NetWatch.App/ViewModels/MiniGamesViewModel.cs',
    name: 'MiniGamesViewModel.cs',
    folder: 'src/NetWatch.App/ViewModels',
    language: 'csharp',
    stage: 'Stage 2',
    module: 'Міні-ігри',
    summary: 'Офлайн-модуль міні-ігор (Сапер, Змійка, 2048) для WPF-застосунку під час тривалого виконання SFC / DISM / CHKDSK у WinRE.',
    content: `using CommunityToolkit.Mvvm.ComponentModel;
using CommunityToolkit.Mvvm.Input;

namespace NetWatch.App.ViewModels;

public sealed partial class MiniGamesViewModel : ObservableObject
{
    [ObservableProperty] private string _activeGame = "Сапер";
    [ObservableProperty] private int _minesweeperFlagsLeft = 10;
    [ObservableProperty] private int _snakeScore;
    [ObservableProperty] private int _game2048Score;
    [ObservableProperty] private string _statusNote = "Працює повністю офлайн у WinRE та Windows 10/11.";

    [RelayCommand]
    private void SelectGame(string gameName)
    {
        ActiveGame = gameName;
        StatusNote = $"Активна міні-гра: {gameName} (офлайн).";
    }
}
`,
  },
];
