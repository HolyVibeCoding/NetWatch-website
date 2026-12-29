export type FileLanguage = 'csharp' | 'xaml' | 'xml' | 'json' | 'markdown' | 'sln';

export type StageTag = 'Stage 1' | 'Stage 2' | 'Stage 3';

export interface SolutionFile {
  path: string;
  name: string;
  folder: string;
  language: FileLanguage;
  stage: StageTag;
  module: string;
  summary: string;
  content: string;
}

export interface PipelineStageInfo {
  id: string;
  title: string;
  component: string;
  stage: StageTag;
  summary: string;
  responsibilities: string[];
  keyApis: string[];
}

export interface ModuleRoadmapItem {
  id: string;
  index: string;
  name: string;
  stage: StageTag;
  status: 'Готово (код Stage 1)' | 'Контракт і сервіс' | 'Заплановано';
  description: string;
  windowsApis: string[];
  risks: string[];
  entryFile: string;
}

export interface NugetPackageInfo {
  name: string;
  version: string;
  project: string;
  purpose: string;
}

// Interactive UI Preview types
export type ConnectionFlag =
  | 'NEW'
  | 'TEMP_PATH'
  | 'APPDATA_PATH'
  | 'RARE_PORT'
  | 'UNSIGNED'
  | 'PARENT_ALERT'
  | 'ALLOWLIST';

export interface MockConnection {
  id: string;
  protocol: 'TCP' | 'UDP';
  processName: string;
  pid: number;
  parentPid: number;
  parentName: string;
  localAddress: string;
  localPort: number;
  remoteAddress: string;
  remotePort: number;
  state: 'ESTABLISHED' | 'LISTENING' | 'TIME_WAIT' | 'CLOSE_WAIT' | 'UDP_BOUND';
  domain: string;
  country: string;
  countryCode: string;
  isLocal: boolean;
  isSigned: boolean;
  signer: string;
  executablePath: string;
  sha256: string;
  firstSeen: string;
  flags: ConnectionFlag[];
  tag: string;
}

export interface MockLogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ALERT' | 'ERROR';
  source: string;
  message: string;
}

export interface MockAutoRunItem {
  id: string;
  hive: 'HKCU' | 'HKLM' | 'Service';
  location: string;
  name: string;
  command: string;
  publisher: string;
  enabled: boolean;
  risk: 'Безпечно' | 'Перевірити' | 'Високий';
}

export interface MockInstalledApp {
  id: string;
  name: string;
  publisher: string;
  version: string;
  sizeMb: number;
  installDate: string;
  leftoverPaths: string[];
  leftoverRegKeys: string[];
}

export interface MockCleanerTarget {
  id: string;
  category: string;
  path: string;
  sizeMb: number;
  fileCount: number;
  selected: boolean;
  allowlisted: boolean;
  note: string;
}

export interface MockHttpLogItem {
  id: string;
  timestamp: string;
  processName: string;
  pid: number;
  method: 'GET' | 'POST' | 'PUT' | 'CONNECT';
  domain: string;
  path: string;
  contentType: string;
  statusCode: number;
  sizeKb: number;
  durationMs: number;
}
