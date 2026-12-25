import { useState, type KeyboardEvent } from 'react';
import { DownloadSimple, Package, TerminalWindow, Check, CopySimple } from '@phosphor-icons/react';

const tabs = [
  {
    id: 'curl',
    label: '安装脚本',
    icon: DownloadSimple,
    command: 'curl -fsSL tuicr.dev/install.sh | sh',
    note: 'Linux / macOS',
  },
  {
    id: 'brew',
    label: 'Homebrew',
    icon: Package,
    command: 'brew install tuicr',
    note: 'macOS / Linux',
  },
  {
    id: 'pacman',
    label: 'Pacman',
    icon: TerminalWindow,
    command: 'sudo pacman -S tuicr',
    note: 'Arch Linux',
  },
];

export default function InstallTabs() {
  const [active, setActive] = useState('curl');
  const [copied, setCopied] = useState(false);
  const current = tabs.find((t) => t.id === active)!;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { /* clipboard unavailable */ }
  };

  // Roving arrow-key navigation for the tablist (WAI-ARIA tabs pattern).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = tabs.findIndex((t) => t.id === active);
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    setActive(tabs[next].id);
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-950/10 bg-ink-950 dark:border-white/10">
      <div className="flex border-b border-white/10" role="tablist" aria-label="安装方式" onKeyDown={onKeyDown}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = t.id === active;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={isActive}
              aria-label={t.label}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(t.id)}
              className={`flex flex-1 items-center justify-center gap-2 px-3 py-3 font-mono text-xs transition-colors sm:text-sm ${
                isActive
                  ? 'bg-white/[0.06] text-emerald-300 shadow-[inset_0_-2px_0_0_#34d399]'
                  : 'text-zinc-400 hover:bg-white/[0.02] hover:text-zinc-200'
              }`}
            >
              <Icon weight="bold" size={15} />
              <span className="text-[11px] sm:text-sm">{t.label}</span>
            </button>
          );
        })}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <code className="font-mono text-[0.8125rem] break-all text-zinc-100 sm:text-sm">
            {current.command}
          </code>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? '已复制' : '复制命令'}
            className="grid size-8 shrink-0 place-items-center rounded-md border border-white/10 text-zinc-400 transition-[color,background-color,border-color,scale] hover:bg-white/[0.06] hover:text-zinc-100 active:scale-90"
          >
            {copied ? <Check weight="bold" size={14} className="text-emerald-400" /> : <CopySimple weight="bold" size={14} />}
          </button>
          <span className="sr-only" role="status" aria-live="polite">
            {copied ? '命令已复制到剪贴板' : ''}
          </span>
        </div>
        <p className="mt-3 font-mono text-xs text-zinc-500">{current.note}</p>
      </div>
    </div>
  );
}
