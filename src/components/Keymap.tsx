import { useMemo, useRef, useState } from 'react';
import { MagnifyingGlass, X } from '@phosphor-icons/react';

interface Item {
  keys: string[];
  desc: string;
}

interface Group {
  id: string;
  title: string;
  en: string;
  items: Item[];
}

const groups: Group[] = [
  {
    id: 'nav',
    title: '导航',
    en: 'MOVE',
    items: [
      { keys: ['j', 'k'], desc: '下 / 上' },
      { keys: ['Ctrl-d', 'Ctrl-u'], desc: '半页下 / 半页上' },
      { keys: ['g', 'G'], desc: '第一个 / 最后一个文件' },
      { keys: ['{', '}'], desc: '上一个 / 下一个文件' },
      { keys: ['[', ']'], desc: '上一个 / 下一个 hunk' },
      { keys: ['<leader>p'], desc: '模糊查找并跳转文件（leader 默认 ;）' },
      { keys: ['m', 'M'], desc: '下一条 / 上一条评论' },
    ],
  },
  {
    id: 'search',
    title: '搜索与筛选',
    en: 'FIND',
    items: [
      { keys: ['/'], desc: '搜索 diff、文件树或帮助，取决于当前聚焦 / 打开的对象（不区分大小写）' },
      { keys: ['n', 'N'], desc: '下一个 / 上一个搜索匹配（循环）；匹配保持高亮，Esc 清除' },
      { keys: ['i', 'e'], desc: '（文件树）按正则把文件筛入 / 筛出，同时收窄文件树和 diff' },
      { keys: ['I', 'E'], desc: '（文件树）清除包含 / 排除筛选器' },
    ],
  },
  {
    id: 'review',
    title: '评论与审查',
    en: 'REVIEW',
    items: [
      { keys: ['c', 'C'], desc: '添加行 / 文件评论' },
      { keys: ['v', 'V'], desc: '可视模式（区间评论）；选区里按 s 建议代码修改' },
      { keys: ['r', 'R'], desc: '切换文件 / hunk 已审查' },
      { keys: ['Space'], desc: '展开 / 折叠生成文件或当前文件' },
      { keys: ['e'], desc: '在 $EDITOR 中打开聚焦的文件（PR 审查时为 PR 的修订版）' },
      { keys: ['y'], desc: '复制评审到剪贴板' },
    ],
  },
  {
    id: 'commands',
    title: '命令',
    en: 'COMMAND',
    items: [
      { keys: [':w', ':wq', ':q'], desc: '保存 / 保存并退出 / 退出' },
      { keys: [':submit'], desc: '推送评审到 GitHub、GitLab、Gitea/Forgejo、Bitbucket、Azure DevOps 或 Gerrit' },
      { keys: [':summary'], desc: '汇总所有本地草稿评论，j / k 选择，Enter 跳转' },
      { keys: [':ready', ':draft'], desc: '把 PR 标记为可审查 / 转回草稿' },
      { keys: [':theme'], desc: '打开实时预览的主题选择器（/ 筛选）；:theme <name> 直接应用' },
      { keys: ['Tab'], desc: '在 : 提示符中补全或循环命令' },
      { keys: ['?'], desc: '切换完整帮助' },
    ],
  },
];

const filters = [
  { id: 'all', label: '全部' },
  ...groups.map((group) => ({ id: group.id, label: group.title })),
];

export default function Keymap() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return groups
      .filter((group) => filter === 'all' || group.id === filter)
      .map((group) => ({
        ...group,
        items: group.items.filter((item) => {
          if (!needle) return true;
          return `${item.keys.join(' ')} ${item.desc}`.toLowerCase().includes(needle);
        }),
      }))
      .filter((group) => group.items.length > 0);
  }, [query, filter]);

  const count = filtered.reduce((total, group) => total + group.items.length, 0);

  return (
    <div className="border border-line bg-surface">
      <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="按类别筛选键位">
          {filters.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id)}
                className={`border px-2.5 py-1.5 font-mono text-[0.5625rem] tracking-[0.06em] transition-colors ${
                  active
                    ? 'border-accent bg-accent text-canvas'
                    : 'border-line text-muted hover:border-line-strong hover:text-fg'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex min-w-0 items-center gap-2 border border-line bg-canvas px-2.5 py-1.5 sm:w-60">
          <MagnifyingGlass size={13} weight="bold" className="shrink-0 text-muted" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索键位或动作"
            aria-label="搜索键位或动作"
            className="min-w-0 flex-1 bg-transparent font-mono text-[0.625rem] text-fg outline-none placeholder:text-muted"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="清除搜索"
              className="shrink-0 text-muted transition-colors hover:text-fg"
            >
              <X size={12} weight="bold" />
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        {count === 0 ? (
          <p className="py-10 text-center font-mono text-[0.625rem] text-muted">没有匹配的键位</p>
        ) : (
          <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
            {filtered.map((group) => (
              <section key={group.id} aria-labelledby={`keymap-${group.id}`}>
                <div className="flex items-baseline justify-between border-t border-line-strong pt-2.5">
                  <h3 id={`keymap-${group.id}`} className="font-serif text-base text-fg">{group.title}</h3>
                  <span className="font-mono text-[0.5rem] tracking-[0.12em] text-muted">{group.en} / {group.items.length}</span>
                </div>
                <dl className="mt-1">
                  {group.items.map((item) => (
                    <div key={`${group.id}-${item.keys.join('-')}`} className="grid gap-1 border-b border-line py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-3">
                      <dt className="flex flex-wrap gap-1">
                        {item.keys.map((key) => (
                          <kbd className="kbd !min-h-0 !px-1.5 !py-1 !text-[0.5625rem]">{key}</kbd>
                        ))}
                      </dt>
                      <dd className="text-[0.75rem] leading-5 text-fg-soft">{item.desc}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 font-mono text-[0.5rem] tracking-[0.1em] text-muted sm:px-5">
        <span>{count} SHORTCUTS / VIM MODE</span>
        <span>完整参考：docs/KEYBINDINGS.md</span>
      </div>
    </div>
  );
}