# NetWatch v4

Мінімалістичний веб-воркбенч і готове рішення **C# (.NET 8, WPF, CommunityToolkit.Mvvm)** для моніторингу мережі, діагностики загроз, адміністрування та відновлення **Windows 10/11 x64** — включно із запуском у **WinRE / WinPE**.

## Що всередині

1. **Архітектура** — схема пайплайна (`Collector → Filter & Enricher → Analyzer → Storage & UI`), карта всіх 16 модулів, NuGet-залежності, стандарти безпеки та вихідні ескізи.
2. **Код C#** — повний огляд файлів `NetWatch.sln` із підсвіткою, копіюванням і завантаженням як одного файлу, так і всього архіву **`NetWatch-v4.zip`**.
3. **Макет UI** — інтерактивна мінімалістична симуляція WPF-вікна з боковою навігацією по 4 групах та згортаємим журналом SQLite.

> **Примітка:** браузер не має прямого доступу до `iphlpapi.dll`, реєстру чи процесів Windows, тому інтерактивний макет використовує демонстраційні дані. Повна нативна реалізація міститься у файлах C# / XAML.

## Усі 16 модулів

| Група | Модулі |
| :--- | :--- |
| **Моніторинг** | Мережа (TCP/UDP) · Інспектор процесів · HTTP-лог · Сканер загроз 21/21 |
| **Відновлення** | WinRE / RecoveryKit · EFI / Завантажувачі · T-Helper / DMHelper · WinRE / Build EXE |
| **Система** | Політики системи · Автозапуск / Служби · Uninstall & Monitor · NHelper |
| **Інструменти** | Розблокування файлів (`rstrtmgr.dll`) · Cleaner · Файловий менеджер / CMD · Офлайн міні-ігри (Сапер, Змійка, 2048) |

## Запуск веб-інтерфейсу

```bash
npm install
npm run dev
```

Збірка продакшн-версії:

```bash
npm run build
```

## Збірка десктопного застосунку (.NET 8 WPF)

1. Завантажте **`NetWatch-v4.zip`** із верхньої панелі інтерфейсу.
2. Розпакуйте архів і відкрийте `NetWatch.sln` у **Visual Studio 2022** або виконайте:

```powershell
dotnet restore NetWatch.sln
dotnet build NetWatch.sln -c Release
dotnet run --project src/NetWatch.App/NetWatch.App.csproj
```

3. *(Опційно)* Для локального офлайн-визначення країни за IP ви можете самостійно покласти файл `GeoLite2-Country.mmdb` у папку `Data/` відповідно до ліцензії постачальника бази (база не входить до репозиторію). Зовнішні HTTP-запити до сторонніх GeoIP-сервісів вимкнено.

## Запуск у WinRE / WinPE та збірка .exe

### Локальний PowerShell-скрипт
```powershell
./scripts/publish-winre.ps1 -UsbDrive "E:\"
```

### Пряма команда `dotnet publish`
```powershell
dotnet publish src/NetWatch.App/NetWatch.App.csproj `
  -c Release -r win-x64 --self-contained true `
  -p:PublishSingleFile=true `
  -p:IncludeNativeLibrariesForSelfExtract=true `
  -p:EnableCompressionInSingleFile=true `
  -o publish/winre-x64
```

Запуск із командного рядка середовища відновлення:
```cmd
X:\> E:\NetWatch\NetWatch.exe
```

### GitHub Actions workflow
Файл `.github/workflows/build-exe.yml` (включено до архіву `NetWatch-v4.zip`) автоматично збирає:
- `NetWatch-v4-win-x64-WinRE.exe` — self-contained single-file без залежності від встановленого .NET 8;
- `NetWatch-v4-win-x64-compact.zip` — компактна збірка;
- `SHA256SUMS.txt` — контрольні суми;
- автоматичну публікацію у **GitHub Releases** при створенні тегу `v*`.

## Структура проєкту

```text
├── README.md
├── index.html
├── package.json
└── src/
    ├── App.tsx                       # Каркас інтерфейсу (NetWatch v4)
    ├── index.css                     # Tailwind v4 + тема світла/темна
    ├── components/
    │   ├── ArchitectureView.tsx      # Архітектура, пайплайн, таблиця 16 модулів
    │   ├── DesktopPreview.tsx        # Мінімалістичне вікно WPF із боковим меню
    │   ├── SourceExplorerView.tsx    # Провідник файлів NetWatch.sln
    │   ├── CodeViewer.tsx            # Перегляд, копіювання, експорт коду
    │   ├── ConfirmActionModal.tsx    # Модальне підтвердження небезпечних дій
    │   ├── SecondaryModuleTabs.tsx   # Uninstall, Unlocker, Cleaner, HTTP-лог
    │   └── tabs/                     # Повні панелі модулів, WinRE/CI, міні-ігри
    └── data/
        ├── solutionCatalog.ts        # Каталог файлів і експорт NetWatch-v4.zip
        ├── csharpCoreFiles.ts        # NetWatch.sln, моделі, iphlpapi.dll
        ├── csharpServicesFiles.ts    # GeoIP, Analyzer, SQLite, Safety
        ├── csharpExtendedServices.ts # NHelper, Інспектор процесів, Політики системи
        ├── csharpFullSuiteFiles.ts   # RecoveryKit, Автозапуск, Файловий менеджер
        ├── csharpSystemAuditFiles.ts # Сканер 21/21, EFI/BCD, T-Helper/DMHelper
        ├── csharpWinReAndCiFiles.ts  # GitHub Actions, publish-winre.ps1, WinRE
        ├── csharpAppFiles.ts         # WPF App, MainWindow, NetworkView, README
        └── previewMockData.ts        # Демо-дані для браузерної симуляції
```

## Безпека

- Усі системні операції (`Process`, реєстр, файлова система, P/Invoke) обгорнуті в `try/catch` та повертають `SafeResult<T>`.
- Небезпечні дії (завершення процесів, видалення файлів, правка реєстру, `bcdboot`, Shredder) захищені підтвердженням через `ConfirmationDialogService`.
- Завершення системних процесів `PID 0` і `PID 4` заблоковано на рівні `SystemSafetyService`.
- Перевірка `sethc.exe` / `utilman.exe` реалізована виключно як контроль цілісності та відновлення через `SFC`.
- За замовчуванням `app.manifest` має рівень `asInvoker`; для правок `HKLM`, `BootExecute` і BCD запускайте програму від імені адміністратора.

## Ліцензія та відповідальне використання

- Проєкт розповсюджується за ліцензією **MIT** (`LICENSE`) і надається **«як є» (AS IS)** без будь-яких гарантій.
- Призначення: виключно законний захисний аудит, діагностика та відновлення **власних** пристроїв або систем за явною згодою власника. Деталі — у `SECURITY.md`.
- Усі сторонні назви операційних систем і торговельні марки належать їхнім відповідним власникам. NetWatch v4 є незалежним open-source проєктом.
