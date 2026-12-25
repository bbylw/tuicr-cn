import { useMemo, useRef, useState, type KeyboardEvent } from 'react';

type LineKind = 'ctx' | 'add' | 'del' | 'hunk';

interface DiffLine {
  kind: LineKind;
  old?: string;
  new?: string;
  code: string;
}

interface ReviewFile {
  id: string;
  path: string;
  lang: string;
  stat: string;
  lines: DiffLine[];
}

interface Comment {
  line: number;
  author: string;
  body: string;
}

const FILES: ReviewFile[] = [
  {
    id: 'auth',
    path: 'src/auth.rs',
    lang: 'rust',
    stat: '+24 −8',
    lines: [
      { kind: 'hunk', code: '@@ -41,7 +41,10 @@ pub fn verify(req: &Request)' },
      { kind: 'ctx', old: '41', new: '41', code: '    let token = req.token();' },
      { kind: 'del', old: '42', code: '    if token.is_empty() { return Err(Missing); }' },
      { kind: 'add', new: '42', code: '    let token = token.trim();' },
      { kind: 'add', new: '43', code: '    if token.is_empty() {' },
      { kind: 'add', new: '44', code: '        return Err(Missing);' },
      { kind: 'add', new: '45', code: '    }' },
      { kind: 'ctx', old: '43', new: '46', code: '    verify_signature(&token)' },
      { kind: 'ctx', old: '44', new: '47', code: '}' },
    ],
  },
  {
    id: 'session',
    path: 'src/session.rs',
    lang: 'rust',
    stat: '+12 −3',
    lines: [
      { kind: 'hunk', code: '@@ -18,6 +18,9 @@ impl ReviewSession' },
      { kind: 'ctx', old: '18', new: '18', code: '    pub fn add_comment(&mut self, c: Comment) {' },
      { kind: 'del', old: '19', code: '        self.comments.push(c);' },
      { kind: 'add', new: '19', code: '        self.comments.insert(c.id, c);' },
      { kind: 'add', new: '20', code: '        self.mark_dirty();' },
      { kind: 'ctx', old: '20', new: '21', code: '    }' },
    ],
  },
  {
    id: 'test',
    path: 'tests/auth_test.rs',
    lang: 'rust',
    stat: '+31 −0',
    lines: [
      { kind: 'hunk', code: '@@ -0,0 +1,7 @@' },
      { kind: 'add', new: '1', code: '#[test]' },
      { kind: 'add', new: '2', code: 'fn rejects_whitespace_only_token() {' },
      { kind: 'add', new: '3', code: '    let req = request_with("   ");' },
      { kind: 'add', new: '4', code: '    assert_eq!(verify(&req), Err(Missing));' },
      { kind: 'add', new: '5', code: '}' },
    ],
  },
];

const INITIAL_COMMENTS: Record<string, Comment[]> = {
  'src/auth.rs': [
    {
      line: 3,
      author: 'you',
      body: '先 trim 再判空，只有空格的 token 现在也会被拒绝。',
    },
  ],
  'src/session.rs': [
    {
      line: 3,
      author: 'you',
      body: '改成 map 后，重复 id 会覆盖而不是堆积。',
    },
  ],
};

function initialLine(file: ReviewFile) {
  const add = file.lines.findIndex((line) => line.kind === 'add');
  return add === -1 ? 1 : add;
}

export default function ReviewPlayground() {
  const [activeFileId, setActiveFileId] = useState(FILES[0].id);
  const [activeLine, setActiveLine] = useState(initialLine(FILES[0]));
  const [comments, setComments] = useState<Record<string, Comment[]>>(INITIAL_COMMENTS);
  const [reviewed, setReviewed] = useState<Set<string>>(new Set([FILES[0].path]));
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [toast, setToast] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusPanel = () => window.requestAnimationFrame(() => panelRef.current?.focus());

  const file = FILES.find((item) => item.id === activeFileId) ?? FILES[0];
  const fileComments = comments[file.path] ?? [];
  const activeLineData = file.lines[activeLine];
  const commentCount = useMemo(
    () => Object.values(comments).reduce((total, list) => total + list.length, 0),
    [comments]
  );
  const reviewedCount = reviewed.size;

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2200);
  };

  const selectFile = (id: string) => {
    const next = FILES.find((item) => item.id === id) ?? FILES[0];
    setActiveFileId(next.id);
    setActiveLine(initialLine(next));
    setComposerOpen(false);
    setDraft('');
  };

  const moveLine = (delta: number) => {
    setActiveLine((current) => Math.min(Math.max(current + delta, 0), file.lines.length - 1));
  };

  const toggleReviewed = () => {
    setReviewed((current) => {
      const next = new Set(current);
      if (next.has(file.path)) next.delete(file.path);
      else next.add(file.path);
      return next;
    });
  };

  const saveComment = () => {
    const body = draft.trim();
    if (!body) {
      setComposerOpen(false);
      focusPanel();
      return;
    }
    setComments((current) => ({
      ...current,
      [file.path]: [...(current[file.path] ?? []), { line: activeLine, author: 'you', body }],
    }));
    setDraft('');
    setComposerOpen(false);
    notify('评论已加入本地草稿');
    focusPanel();
  };

  const copyReview = async () => {
    const lines = [
      '## Session: acme/app@feature-login/commits/1a2b3c4..9f8e7d6',
      '',
      'I reviewed your code and have the following comments. Please address them.',
      '',
      '## Local tuicr Comments',
      '',
    ];
    let n = 1;
    FILES.forEach((item) => {
      (comments[item.path] ?? []).forEach((comment) => {
        const line = item.lines[comment.line];
        const anchor = line?.new ? `${item.path}:${line.new}` : item.path;
        lines.push(`${n}. \`${anchor}\` - ${comment.body}`);
        n += 1;
      });
    });
    if (n === 1) lines.push('_No comments yet._');
    const payload = lines.join('\n');

    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      notify('评审 markdown 已复制');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify('复制失败，请检查浏览器权限');
    }
  };

  const submitReview = () => {
    setSubmitted(true);
    notify('已提交到 GitHub #125（演示）');
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
    if (typing) {
      if (event.key === 'Escape') {
        setComposerOpen(false);
        setDraft('');
        focusPanel();
      }
      return;
    }
    if (event.key === 'j') {
      event.preventDefault();
      moveLine(1);
    } else if (event.key === 'k') {
      event.preventDefault();
      moveLine(-1);
    } else if (event.key === 'c') {
      event.preventDefault();
      setComposerOpen(true);
    } else if (event.key === 'r') {
      event.preventDefault();
      toggleReviewed();
    } else if (event.key === 'y') {
      event.preventDefault();
      void copyReview();
    } else if (event.key === 'Escape') {
      setComposerOpen(false);
    }
  };

  return (
    <div
      ref={panelRef}
      className="group/playground relative overflow-hidden border border-white/12 bg-[#0b100d] text-[#ece7db] shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)]"
      tabIndex={0}
      role="application"
      aria-label="tuicr 交互演示：浏览 diff、添加评论并导出评审"
      onKeyDown={onKeyDown}
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5 sm:px-4">
        <span className="size-2 rounded-full bg-[#d16a55]" />
        <span className="size-2 rounded-full bg-[#c8a45e]" />
        <span className="size-2 rounded-full bg-[#68a985]" />
        <span className="ml-3 truncate font-mono text-[0.6875rem] text-white/55">tuicr pr 125</span>
        <span className="ml-auto inline-flex items-center gap-1.5 border border-[#7bd6b3]/25 bg-[#7bd6b3]/[0.07] px-2 py-1 font-mono text-[0.5625rem] tracking-[0.12em] text-[#9be1c3]">
          <span className="size-1 rounded-full bg-[#7bd6b3]" />
          交互演示
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.02] px-3 py-2 font-mono text-[0.5625rem] tracking-[0.08em] text-white/40 sm:px-4">
        <span className="truncate">
          feature-login <span className="px-1 text-white/20">/</span> main
        </span>
        <span>
          {reviewedCount}/{FILES.length} 已审查 · {commentCount} 条评论
        </span>
      </div>

      <div className="sm:grid sm:grid-cols-[170px_minmax(0,1fr)]">
        <div className="hidden border-r border-white/10 bg-white/[0.015] py-2 sm:block">
          <p className="px-3 pb-2 font-mono text-[0.5625rem] tracking-[0.14em] text-white/30">FILES</p>
          {FILES.map((item) => {
            const active = item.id === activeFileId;
            const done = reviewed.has(item.path);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectFile(item.id)}
                className={`flex w-full items-center gap-2 border-l-2 px-3 py-2 text-left font-mono text-[0.625rem] transition-colors ${
                  active
                    ? 'border-[#7bd6b3] bg-[#7bd6b3]/[0.07] text-[#dff6eb]'
                    : 'border-transparent text-white/45 hover:bg-white/[0.03] hover:text-white/75'
                }`}
              >
                <span className={`grid size-3.5 place-items-center border text-[0.5rem] ${done ? 'border-[#7bd6b3]/40 text-[#7bd6b3]' : 'border-white/15 text-transparent'}`}>
                  ✓
                </span>
                <span className="min-w-0 flex-1 truncate">{item.path}</span>
              </button>
            );
          })}
        </div>

        <div className="min-w-0">
          <div className="flex gap-1 overflow-x-auto border-b border-white/10 px-2 py-2 sm:hidden">
            {FILES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => selectFile(item.id)}
                className={`whitespace-nowrap px-2.5 py-1.5 font-mono text-[0.5625rem] transition-colors ${
                  item.id === activeFileId ? 'bg-[#7bd6b3]/12 text-[#bdebd7]' : 'text-white/40'
                }`}
              >
                {item.path}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate font-mono text-[0.6875rem] text-white/75">{file.path}</p>
              <p className="mt-0.5 font-mono text-[0.5625rem] text-white/30">
                {file.lang} · {file.stat}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleReviewed}
              className={`shrink-0 border px-2 py-1.5 font-mono text-[0.5625rem] transition-colors ${
                reviewed.has(file.path)
                  ? 'border-[#7bd6b3]/35 bg-[#7bd6b3]/10 text-[#a5e9cf]'
                  : 'border-white/15 text-white/45 hover:border-white/30 hover:text-white/75'
              }`}
            >
              {reviewed.has(file.path) ? '已审查' : '标记审查'}
            </button>
          </div>

          <div className="max-h-[360px] overflow-y-auto py-1 lg:min-h-[380px] lg:max-h-[520px]">
            {file.lines.map((line, index) => {
              const active = index === activeLine;
              const lineComments = fileComments.filter((comment) => comment.line === index);
              if (line.kind === 'hunk') {
                return (
                  <div key={`${file.id}-${index}`} className="border-y border-white/[0.06] bg-white/[0.03] px-3 py-1.5 font-mono text-[0.5625rem] text-[#8fb9a8]">
                    {line.code}
                  </div>
                );
              }
              return (
                <div key={`${file.id}-${index}`}>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveLine(index);
                      setComposerOpen(false);
                    }}
                    className={`grid w-full grid-cols-[2rem_2rem_minmax(0,1fr)] items-start text-left font-mono text-[0.625rem] leading-[1.85] transition-colors ${
                      active
                        ? 'bg-[#7bd6b3]/[0.07] shadow-[inset_2px_0_0_#7bd6b3]'
                        : line.kind === 'add'
                          ? 'bg-[#7bd6b3]/[0.035] hover:bg-[#7bd6b3]/[0.06]'
                          : line.kind === 'del'
                            ? 'bg-[#d16a55]/[0.05] hover:bg-[#d16a55]/[0.08]'
                            : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <span className="select-none px-1.5 text-right text-white/20">{line.old ?? ''}</span>
                    <span className="select-none px-1.5 text-right text-white/20">{line.new ?? ''}</span>
                    <span className={`min-w-0 break-words pr-3 ${
                      line.kind === 'add' ? 'text-[#b9e6d2]' : line.kind === 'del' ? 'text-[#e3b3a4]' : 'text-[#d4dbd4]'
                    }`}>
                      <span className="mr-1.5 select-none opacity-45">{line.kind === 'add' ? '+' : line.kind === 'del' ? '−' : ' '}</span>
                      {line.code}
                    </span>
                  </button>

                  {lineComments.map((comment, commentIndex) => (
                    <div key={`${file.id}-${index}-${commentIndex}`} className="border-y border-[#7bd6b3]/20 bg-[#7bd6b3]/[0.055] px-3 py-2.5 sm:pl-[4.3rem]">
                      <div className="flex items-center gap-2 font-mono text-[0.5625rem] text-[#a5e9cf]">
                        <span className="grid size-4 place-items-center bg-[#7bd6b3]/20 text-[0.5rem]">Y</span>
                        <span>{comment.author}</span>
                        <span className="text-white/25">just now</span>
                      </div>
                      <p className="mt-1.5 max-w-[52ch] text-[0.6875rem] leading-5 text-white/70">{comment.body}</p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {composerOpen && (
            <div className="border-t border-[#7bd6b3]/30 bg-[#101913] p-3">
              <div className="flex items-center justify-between gap-2 font-mono text-[0.5625rem] text-white/35">
                <span>COMMENT · {file.path}:{activeLineData?.new ?? activeLine + 1}</span>
                <span>Enter 保存 · Esc 取消</span>
              </div>
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    saveComment();
                  }
                }}
                rows={2}
                autoFocus
                placeholder="写一条 PR 风格评论…"
                className="mt-2 w-full resize-none border border-white/12 bg-black/25 px-2.5 py-2 text-[0.6875rem] leading-5 text-white/85 outline-none placeholder:text-white/25 focus:border-[#7bd6b3]/55"
              />
              <div className="mt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setComposerOpen(false);
                    setDraft('');
                    focusPanel();
                  }}
                  className="px-2.5 py-1.5 font-mono text-[0.5625rem] text-white/40 hover:text-white/70"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={saveComment}
                  className="border border-[#7bd6b3]/35 bg-[#7bd6b3]/10 px-2.5 py-1.5 font-mono text-[0.5625rem] text-[#bdebd7] hover:bg-[#7bd6b3]/15"
                >
                  保存评论
                </button>
              </div>
            </div>
          )}

          {!composerOpen && (
            <div className="border-t border-white/10 px-3 py-2 font-mono text-[0.5625rem] text-white/30">
              点击行，或按 <span className="text-white/60">j / k</span> 移动 · <span className="text-white/60">c</span> 评论
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-white/[0.02] px-3 py-2 font-mono text-[0.5625rem] text-white/35 sm:px-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="border border-[#7bd6b3]/25 px-1.5 py-0.5 text-[#9be1c3]">NORMAL</span>
          <span><span className="text-white/60">j/k</span> 移动</span>
          <span><span className="text-white/60">c</span> 评论</span>
          <span><span className="text-white/60">r</span> 审查</span>
          <span><span className="text-white/60">y</span> 复制</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void copyReview()}
            className="border border-white/15 px-2 py-1 text-white/55 transition-colors hover:border-[#7bd6b3]/40 hover:text-[#bdebd7]"
          >
            {copied ? '已复制' : 'y 复制'}
          </button>
          <button
            type="button"
            onClick={submitReview}
            className={`px-2 py-1 transition-colors ${
              submitted
                ? 'bg-[#7bd6b3]/15 text-[#bdebd7]'
                : 'bg-[#1f7a5c] text-[#eaf7f0] hover:bg-[#2a906e]'
            }`}
          >
            {submitted ? '已提交 · 演示' : ':submit'}
          </button>
        </div>
      </div>

      <div
        className={`pointer-events-none absolute bottom-11 right-3 border border-[#7bd6b3]/30 bg-[#102019] px-3 py-2 font-mono text-[0.5625rem] text-[#bdebd7] shadow-lg transition-all duration-300 ${
          toast ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </div>
  );
}