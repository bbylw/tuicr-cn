import { useEffect, useState } from 'react';
import { Sun, Moon } from '@phosphor-icons/react';

type Theme = 'light' | 'dark';

export default function ThemeToggle() {
  // SSR 与客户端首帧都渲染 'dark' 占位，保证水合一致；
  // 挂载后立即读取真实 class（内联脚本已在首帧前应用主题）并同步。
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.classList.contains('dark') ? 'dark' : 'light');

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'tuicr-theme' && e.newValue) setTheme(e.newValue as Theme);
    };
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onMq = () => {
      if (!localStorage.getItem('tuicr-theme')) setTheme(mq.matches ? 'dark' : 'light');
    };
    window.addEventListener('storage', onStorage);
    mq.addEventListener('change', onMq);
    return () => {
      window.removeEventListener('storage', onStorage);
      mq.removeEventListener('change', onMq);
    };
  }, []);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    try {
      localStorage.setItem('tuicr-theme', next);
    } catch { /* ignore */ }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
      aria-pressed={theme === 'dark'}
      className="grid size-9 place-items-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-900/[0.04] hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.05] dark:hover:text-zinc-50"
    >
      {theme === 'dark' ? <Sun weight="bold" size={18} /> : <Moon weight="bold" size={18} />}
    </button>
  );
}
