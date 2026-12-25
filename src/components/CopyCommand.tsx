import { useState } from 'react';
import { Check, CopySimple } from '@phosphor-icons/react';

interface Props {
  command: string;
  label?: string;
}

export default function CopyCommand({ command, label = 'QUICK INSTALL' }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch {
      const area = document.createElement('textarea');
      area.value = command;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full max-w-[30rem]">
      <p className="mb-2 font-mono text-[0.5625rem] tracking-[0.18em] text-white/35">{label}</p>
      <div className="flex items-stretch border border-white/15 bg-white/[0.035] transition-colors focus-within:border-[#7bd6b3]/45 hover:border-white/25">
        <span className="grid place-items-center border-r border-white/10 px-3 font-mono text-xs text-[#7bd6b3]">$</span>
        <code className="min-w-0 flex-1 break-all px-3 py-3 font-mono text-[0.6875rem] leading-5 text-white/70">
          {command}
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? '已复制安装命令' : '复制安装命令'}
          className="grid w-11 shrink-0 place-items-center border-l border-white/10 text-white/40 transition-[background-color,color] hover:bg-white/[0.06] hover:text-[#bdebd7]"
        >
          {copied ? <Check weight="bold" size={14} className="text-[#7bd6b3]" /> : <CopySimple weight="bold" size={14} />}
        </button>
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? '安装命令已复制到剪贴板' : ''}
      </span>
    </div>
  );
}