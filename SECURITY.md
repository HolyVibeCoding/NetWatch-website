# Security & Responsible Use Policy

## Supported Versions

| Version | Supported |
| :--- | :--- |
| `4.0.x` | Yes |
| `< 4.0.0` | No |

## Intended Use (Defensive Audit Only)

NetWatch v4 is provided solely for lawful, defensive diagnostics, incident inspection, and recovery of **Windows 10/11 (x64)** systems that you own or have explicit written authorization to administer.

The software is provided **"AS IS"** without warranty of any kind (see `LICENSE`). Always back up critical data before modifying registry keys, startup entries, firewall rules, BCD, or recovery partitions.

## Antivirus / Windows SmartScreen Warnings

NetWatch v4 inspects low-level system areas (kernel socket tables, persistence vectors, NTFS ADS, BCD, and EFI/WinRE) and is distributed as an open-source executable without a commercial EV code-signing certificate. Security products may occasionally produce false positives.

Always verify the exact `SHA-256` checksum of any downloaded release asset before running it:

```powershell
Get-FileHash .\NetWatch-v4-win-x64-Compact.exe -Algorithm SHA256
```

## Reporting a Vulnerability

Please report security issues privately through GitHub Security Advisories at:
https://github.com/HolyVibeCoding/NetWatch/security/advisories

Do not publish active exploit details in public issues until a fix or mitigation is released.

## Privacy

- This website is a static page with no backend, no user accounts, no cookies, no analytics, and no external font or CDN requests.
- NetWatch v4 is designed to operate offline without sending telemetry to external servers.

## Trademarks & Third-Party Data

Windows, Microsoft, and related names are trademarks of their respective owners. NetWatch v4 is an independent open-source project and is not affiliated with or endorsed by Microsoft Corporation.

Any optional third-party databases (such as MaxMind GeoLite2 `.mmdb`) are **not** bundled in this repository and must be obtained and used separately under their respective licenses.
