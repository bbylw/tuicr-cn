import { useState, type KeyboardEvent } from 'react';
import { Check, CopySimple, DownloadSimple, Package, TerminalWindow } from '@phosphor-icons/react';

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
  const current = tabs.find((tab) => tab.id === active) ?? tabs[0];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current.command);
    } catch {
      const area = document.createElement('textarea');
      area.value = current.command;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const index = tabs.findIndex((tab) => tab.id === active);
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;
    event.preventDefault();
    setActive(tabs[next].id);
    event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus();
  };

  return (
    <div className="overflow-hidden border border-white/10 bg-[#0b100d]">
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 font-mono text-[0.5625rem] tracking-[0.14em] text-white/35">
        <span>INSTALL / METHOD</span>
        <span>03 ROUTES</span>
      </div>

      <div className="grid grid-cols-3 border-b border-white/10" role="tablist" aria-label="安装方式" onKeyDown={onKeyDown}>
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(tab.id)}
              className={`flex items-center justify-center gap-1.5 border-r border-white/10 px-2 py-3 font-mono text-[0.625rem] transition-colors last:border-r-0 ${
                isActive
                  ? 'bg-[#7bd6b3]/[0.08] text-[#bdebd7] shadow-[inset_0_-1px_0_0_#7bd6b3]'
                  : 'text-white/40 hover:bg-white/[0.03] hover:text-white/70'
              }`}
            >
              <TabIcon weight="bold" size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3 font-mono text-[0.5625rem] tracking-[0.12em] text-white/30">
          <span>COMMAND</span>
          <span>{current.note}</span>
        </div>
        <div className="mt-2.5 flex items-start gap-3">
          <code className="min-w-0 flex-1 break-all font-mono text-[0.8125rem] leading-6 text-[#dff6eb]">
            <span className="select-none text-[#7bd6b3]">$ </span>
            {current.command}
          </code>
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? '已复制安装命令' : '复制安装命令'}
            className="grid size-8 shrink-0 place-items-center border border-white/12 text-white/40 transition-colors hover:border-[#7bd6b3]/40 hover:text-[#bdebd7]"
          >
            {copied ? <Check weight="bold" size={13} className="text-[#7bd6b3]" /> : <CopySimple weight="bold" size={13} />}
          </button>
        </div>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? '命令已复制到剪贴板' : ''}
        </span>
      </div>

      <div className="border-t border-white/10 px-4 py-2.5 font-mono text-[0.5625rem] tracking-[0.08em] text-white/25 sm:px-5">
        独立二进制 / 无需运行时 / SHA-256 校验
      </div>
    </div>
  );
}