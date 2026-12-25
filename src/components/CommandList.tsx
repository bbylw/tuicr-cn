import { useState } from 'react';
import { Check, CopySimple } from '@phosphor-icons/react';

interface Item {
  cmd: string;
  desc: string;
}

interface Cluster {
  title: string;
  en: string;
  items: Item[];
}

export default function CommandList({ clusters }: { clusters: Cluster[] }) {
  const [copied, setCopied] = useState('');

  const copy = async (cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      const area = document.createElement('textarea');
      area.value = cmd;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(cmd);
    window.setTimeout(() => setCopied(''), 1600);
  };

  return (
    <div>
      <div className="grid gap-8 md:grid-cols-3 md:gap-0">
        {clusters.map((cluster, index) => (
          <div key={cluster.title} className="min-w-0 md:border-l md:border-line md:px-6 md:first:border-l-0 md:first:pl-0 md:last:pr-0">
            <div className="flex items-baseline justify-between border-t border-line-strong pt-3">
              <h3 className="font-serif text-lg text-fg">{cluster.title}</h3>
              <span className="font-mono text-[0.5625rem] tracking-[0.12em] text-muted">0{index + 1} / {cluster.en}</span>
            </div>
            <ul className="mt-2">
              {cluster.items.map((item) => (
                <li key={item.cmd} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => void copy(item.cmd)}
                    className="group flex w-full items-start justify-between gap-2 py-3 text-left transition-colors hover:bg-accent-soft/50"
                    aria-label={`复制命令：${item.cmd}`}
                  >
                    <span className="min-w-0">
                      <code className="block break-words font-mono text-[0.8125rem] leading-5 text-fg">{item.cmd}</code>
                      <span className="mt-1 block text-[0.75rem] leading-5 text-muted">{item.desc}</span>
                    </span>
                    <span className="mt-0.5 shrink-0 text-muted transition-colors group-hover:text-accent">
                      {copied === item.cmd ? <Check weight="bold" size={13} className="text-accent" /> : <CopySimple weight="bold" size={13} />}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `已复制：${copied}` : ''}
      </span>
    </div>
  );
}