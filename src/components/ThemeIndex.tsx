import { useState } from 'react';
import { Check, CopySimple } from '@phosphor-icons/react';

const themes = [
  'dark', 'light', 'ayu-light', 'ayu-mirage', 'onedark',
  'github-light', 'github-dark', 'github-dark-colorblind',
  'catppuccin-latte', 'catppuccin-frappe', 'catppuccin-macchiato', 'catppuccin-mocha',
  'everforest-dark', 'everforest-light', 'gruvbox-dark', 'gruvbox-light',
  'nord-dark', 'nord-light', 'nord-dark-high-contrast', 'nord-light-high-contrast',
  'solarized-light', 'solarized-dark', 'tokyo-night-storm', 'tokyo-night-day',
];

export default function ThemeIndex() {
  const [selected, setSelected] = useState('catppuccin-mocha');
  const [copied, setCopied] = useState(false);

  const copy = async (theme: string) => {
    setSelected(theme);
    try {
      await navigator.clipboard.writeText(`:theme ${theme}`);
    } catch {
      const area = document.createElement('textarea');
      area.value = `:theme ${theme}`;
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

  return (
    <div>
      <div className="grid grid-cols-2 border-l border-t border-line">
        {themes.map((theme, index) => {
          const active = selected === theme;
          return (
            <button
              key={theme}
              type="button"
              onClick={() => void copy(theme)}
              aria-label={`复制命令：:theme ${theme}`}
              className={`group flex min-w-0 items-baseline gap-2 border-b border-r border-line px-2.5 py-2.5 text-left transition-colors ${
                active ? 'bg-accent-soft text-accent' : 'text-fg-soft hover:bg-accent-soft/50 hover:text-fg'
              }`}
            >
              <span className="shrink-0 font-mono text-[0.5rem] text-muted">{String(index + 1).padStart(2, '0')}</span>
              <span className="min-w-0 truncate font-mono text-[0.625rem]">{theme}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.5625rem] text-muted">
        <code className="text-fg">:theme {selected}</code>
        <span className="inline-flex items-center gap-1.5">
          {copied ? <Check weight="bold" size={11} className="text-accent" /> : <CopySimple weight="bold" size={11} />}
          {copied ? '已复制' : '点选复制'}
        </span>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `已复制 :theme ${selected}` : ''}
      </span>
    </div>
  );
}