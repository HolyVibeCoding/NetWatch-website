import React, { useState } from 'react';

interface TabProps {
  onLog: (level: 'INFO' | 'WARN' | 'ALERT', source: string, message: string) => void;
  onRequestConfirm: (
    title: string,
    message: string,
    confirmLabel: string,
    action: () => void
  ) => void;
}

interface EfiEntry {
  id: string;
  name: string;
  type: string;
  status: 'Не підписаний' | 'Перейменований' | 'Підмінений' | 'Відсутній' | 'Підписаний';
  path: string;
  bad: boolean;
}

const INITIAL_EFI: EfiEntry[] = [
  { id: '1', name: 'bootmgfw.efi', type: 'UEFI ESP', status: 'Не підписаний', path: 'Підозрілий або непідписаний EFI-файл у розділі ESP', bad: true },
  { id: '2', name: 'bootmgr.efi', type: 'UEFI (корінь ESP)', status: 'Перейменований', path: 'Сторонній / перейменований EFI у корені ESP', bad: true },
  { id: '3', name: 'cdboot.efi', type: 'UEFI Microsoft', status: 'Перейменований', path: 'Зайвий або перейменований EFI у системній папці', bad: true },
  { id: '4', name: 'cdboot_noprompt.efi', type: 'UEFI Microsoft', status: 'Перейменований', path: 'Стороння копія cdboot у розділі ESP', bad: true },
  { id: '5', name: 'BCD TestSigning', type: 'BCD Прапорець', status: 'Підмінений', path: 'testsigning = Yes (дозволено тестові/непідписані драйвери)', bad: true },
  { id: '6', name: 'BCD Integrity', type: 'BCD Прапорець', status: 'Підмінений', path: 'nointegritychecks = Yes (перевірку підписів вимкнено)', bad: true },
  { id: '7', name: 'BCD LoadOptions', type: 'BCD Прапорець', status: 'Підмінений', path: 'loadoptions містить вимкнення перевірки підпису', bad: true },
  { id: '8', name: 'bootx64.efi', type: 'UEFI Fallback', status: 'Підписаний', path: 'E:\\EFI\\Boot\\bootx64.efi', bad: false },
  { id: '9', name: 'memtest.efi', type: 'UEFI ESP', status: 'Підписаний', path: 'E:\\EFI\\Microsoft\\Boot\\memtest.efi', bad: false },
];

export const BootloaderEfiPanel: React.FC<TabProps> = ({ onLog, onRequestConfirm }) => {
  const [subTab, setSubTab] = useState<'efi' | 'exe_debugger'>('efi');
  const [entries, setEntries] = useState<EfiEntry[]>(INITIAL_EFI);

  const badCount = entries.filter((e) => e.bad).length;

  const fixEntry = (item: EfiEntry) => {
    onRequestConfirm(
      `Відновлення: ${item.name}`,
      `Виправити «${item.name}» (${item.type}) та повернути стандартні підписані параметри BCD/ESP? Спочатку буде створено резервну копію BCD.`,
      'Виправити',
      () => {
        setEntries((prev) =>
          prev.map((e) =>
            e.id === item.id
              ? { ...e, status: 'Підписаний', path: 'Відновлено до еталону Microsoft', bad: false }
              : e
          )
        );
        onLog('WARN', 'EFI/BCD', `Відновлено ${item.name} (створено бекап bcd_backup.bak).`);
      }
    );
  };

  const fixAll = () => {
    onRequestConfirm(
      'Повне відновлення EFI / BCD',
      'Виконати резервну копію BCD, скинути testsigning / nointegritychecks / loadoptions і перезаписати підписані файли завантажувача (bcdboot)?',
      'Відновити все',
      () => {
        setEntries((prev) =>
          prev.map((e) =>
            e.bad ? { ...e, status: 'Підписаний', path: 'Відновлено до еталону Microsoft', bad: false } : e
          )
        );
        onLog('WARN', 'EFI/BCD', 'Усі EFI-файли та BCD-прапорці відновлено (testsigning=off, integrity=on).');
      }
    );
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSubTab('efi')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              subTab === 'efi'
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Завантажувачі EFI / BCD ({badCount} проблем)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('exe_debugger')}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap ${
              subTab === 'exe_debugger'
                ? 'bg-slate-900 dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            EXE Дебаггер (PE) і AntiGDI
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onLog('INFO', 'EFI/BCD', 'Створено резервну копію BCD: bcdedit /export bcd_backup.bak')}
            className="px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
          >
            Бекап BCD
          </button>
          <button
            type="button"
            disabled={badCount === 0}
            onClick={fixAll}
            className="px-3 py-1.5 text-xs font-medium rounded-md bg-red-600 hover:bg-red-700 text-white disabled:opacity-45 whitespace-nowrap"
          >
            Відновити все ({badCount})
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {subTab === 'efi' ? (
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500">
              <tr>
                <th className="py-2 px-3 font-medium">Завантажувач</th>
                <th className="py-2 px-3 font-medium">Тип</th>
                <th className="py-2 px-3 font-medium">Статус</th>
                <th className="py-2 px-3 font-medium">Шлях / Опис</th>
                <th className="py-2 px-3 text-right font-medium">Дія</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {entries.map((e) => (
                <tr
                  key={e.id}
                  className={e.bad ? 'bg-red-50/45 dark:bg-red-950/25' : ''}
                >
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {e.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {e.type}
                  </td>
                  <td
                    className={`py-2.5 px-3 font-medium whitespace-nowrap ${
                      e.bad ? 'text-red-600 dark:text-red-400' : 'text-emerald-700 dark:text-emerald-400'
                    }`}
                  >
                    {e.status}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                    {e.path}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    {e.bad ? (
                      <button
                        type="button"
                        onClick={() => fixEntry(e)}
                        className="text-blue-600 dark:text-sky-400 font-medium hover:underline"
                      >
                        Виправити
                      </button>
                    ) : (
                      <span className="text-slate-400">Норма</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs max-w-5xl">
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                EXE Дебаггер (PE / Секції / Імпорти)
              </div>
              <div className="font-mono text-[11px] space-y-1 text-slate-700 dark:text-slate-300">
                <div>Файл: updater_helper.exe (PE32+ x64)</div>
                <div>Ентропія: <span className="text-amber-700 dark:text-amber-400 font-semibold">7.42 (Можливо запакований)</span></div>
                <div>Секції: .text · .rdata · .data · .rsrc · UPX1</div>
                <div>Підозрілі імпорти: VirtualAlloc, WriteProcessMemory, CreateRemoteThread, InternetOpenA</div>
              </div>
            </div>

            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5">
              <div className="font-semibold text-slate-900 dark:text-slate-100">
                AntiGDI (відновлення від GDI-вірусів)
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Перезапускає композитор DWM, скидає заблокований буфер екрана та зупиняє процеси, що зловживають BitBlt/StretchBlt.
              </p>
              <button
                type="button"
                onClick={() => onLog('WARN', 'AntiGDI', 'Перезапущено DWM-композицію та очищено графічні контексти (DC).')}
                className="px-3 py-1.5 font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Скинути екран / AntiGDI
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
