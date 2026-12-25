# tuicr

**带 vim 键绑定的代码审查 TUI：像审 GitHub Pull Request 一样，直接在终端里审查任何 diff。**

自己的改动、同伴的 PR，或编码代理的产出：在行、区间和文件上评论，然后把评审发布到 GitHub、GitLab、Gitea/Forgejo、Bitbucket、Azure DevOps 或 Gerrit，或复制到剪贴板交给你的代理。

[![Crates.io](https://img.shields.io/crates/v/tuicr)](https://crates.io/crates/tuicr)
[![License](https://img.shields.io/crates/l/tuicr)](https://github.com/agavra/tuicr/blob/main/LICENSE)
[![Website](https://img.shields.io/badge/website-tuicr.dev-green)](https://tuicr.dev)

![demo](https://raw.githubusercontent.com/agavra/tuicr/main/public/tuicr-demo.gif)

> [!TIP]
> 发音为“tweaker”。

## 为什么选 tuicr

- **一条连续的 diff。** 每个改动文件在同一个流中滚过，就像 GitHub 的 PR 页面。
- **代码旁边放未跟踪文件。** 用 `-r` 和 `--file` 把本地笔记或清单纳入 Git 版本区间评审。
- **生成文件默认折叠。** 在 diff 中按 `Space` 展开。
- **PR 风格的评论。** 在行、区间、文件或整个评审上评论，并可建议代码修改。
- **评审跟踪。** 将文件或 hunk 标记为已审查，标记会跨会话保留。
- **git、jj 和 Mercurial。** 可审查未提交改动、提交区间，或某个 forge 的 PR/MR。
- **两条出口。** 复制带编号、可直接交给代理的 markdown，或把真实行内评审推送到六个 forge。

## 安装

```bash
curl -fsSL tuicr.dev/install.sh | sh
# 或
brew install tuicr
# 或
sudo pacman -S tuicr
```

<details>
<summary>其他安装方式（cargo、mise、nix、Home Manager、二进制、源码）</summary>

```bash
cargo install tuicr                 # Cargo
mise use github:agavra/tuicr        # Mise
nix run github:agavra/tuicr         # Nix（临时运行；用 `nix profile install` 保留）
programs.tuicr.enable = true;       # Home Manager，见 docs/CONFIG.md
```

预编译二进制：[GitHub Releases](https://github.com/agavra/tuicr/releases)。Linux 版本包含动态链接的 GNU 变体和静态 musl 变体。

从源码安装：`git clone https://github.com/agavra/tuicr.git && cd tuicr && cargo install --path .`

</details>

`tuicr update` 会升级当前生效的安装。支持哪些安装方式见 [docs/CLI.md](https://github.com/agavra/tuicr/blob/main/docs/CLI.md#updating)。

## 60 秒上手

```bash
tuicr -w                    # 审查未提交的改动（直接运行 `tuicr` 会打开目标选择器）
tuicr -r main..HEAD         # 或审查一个提交区间
tuicr pr 125                # 或审查任意受支持 forge 上的 PR/MR/change
```

1. 用 `j` / `k` 滚动；用 `{` / `}` 在文件之间跳转。
2. 在某一行的位置按 `c`，输入评论，按 `Enter` 保存。想先选区间就按 `v`。
3. 按 `r` 把文件标记为已审查。侧边栏会跟踪进度。
4. 按 `y` 复制评审，再粘贴到你的编码代理里。
   在 PR 中，改为运行 `:submit`，把评审发布到 forge。
5. `:wq` 保存并退出（如果有评论，会先询问是否复制评审）。之后重新打开同一目标，评论和标记仍然都在。

随时按 `?` 查看完整按键参考。

## 配合编码代理使用

`y`（或 `:clip`）会复制一份带编号的 markdown 评审。在 `tuicr -r main..HEAD` 之后，默认设置下它看起来像这样：

```markdown
## Session: acme/app@feature-login/commits/1a2b3c4..9f8e7d6

I reviewed your code and have the following comments. Please address them.

Reviewing commits: 9f8e7d6, 1a2b3c4

## Local tuicr Comments

1. `src/auth.rs` - Consider adding unit tests
2. `src/auth.rs:42` - Magic number should be a named constant
3. `src/auth.rs:50-55` - This block could be refactored
```

把它粘贴到任意编码代理（Claude、Codex、Cursor 等）。`tuicr --stdout` 会把同一份 markdown 打印到 stdout。`[export]` 配置段可以改写或删除除编号评论之外的每一行，`comment_types` 则会添加 `**[ISSUE]**` 风格的标签（[docs/CONFIG.md](https://github.com/agavra/tuicr/blob/main/docs/CONFIG.md)）。

- **由代理启动的分屏。** [tuicr skill](https://github.com/agavra/tuicr/blob/main/skills/tuicr/SKILL.md) 能让你的代理在 cmux、Rex、tmux、Zellij 或 Herdr 的分屏中打开 tuicr，并在你完成后读取你的评论。
  在项目根目录运行 `tuicr skill export .agents/skills/tuicr` 安装内置 skill。
  升级 tuicr 后，用 `--force` [离线刷新它](https://github.com/agavra/tuicr/blob/main/docs/CLI.md#exporting-the-agent-skill)。
- **用脚本处理已保存的评审。** `tuicr review` 无需打开 TUI 即可列出、读取、添加和删除评论，例如
  `tuicr review add --session <slug> --target-file src/main.rs --line 42 "Handle the empty case"`。
  用 `tuicr review prune --empty --dry-run` 预览空会话清理。
  见 [docs/REVIEW_CLI.md](https://github.com/agavra/tuicr/blob/main/docs/REVIEW_CLI.md)。Rust 工具可以使用
  [库 API](https://github.com/agavra/tuicr/blob/main/docs/LIBRARY.md)。

## 审查 Pull Request

`tuicr pr` 审查当前分支对应的 PR，`tuicr pr <number|owner/repo#N|URL>` 审查任意其他 PR（`tuicr mr` 是别名）。`:submit` 会打开一个选择器，提供 Comment、Approve、Request changes 和 Draft。行内评论落到对应行上；评审层级的评论成为评审总结。
`<leader>o` 在浏览器中打开该 PR，`<leader>y` 复制它的 URL。

| Forge | 工具 / 认证 | 提交行为 | 指南 |
|---|---|---|---|
| GitHub | [`gh`](https://cli.github.com/)（`gh auth login`） | Draft 会留下待处理评审 | [docs/GITHUB.md](https://github.com/agavra/tuicr/blob/main/docs/GITHUB.md) |
| GitLab | [`glab`](https://gitlab.com/gitlab-org/cli) | Draft 发布草稿笔记；Request changes 需要你被指派为 reviewer | [docs/GITLAB.md](https://github.com/agavra/tuicr/blob/main/docs/GITLAB.md) |
| Gitea / Forgejo（含 Codeberg） | [`tea`](https://gitea.com/gitea/tea)（`tea logins add`） | Draft 留下待处理评审；区间折叠到其最后一行 | [docs/GITEA.md](https://github.com/agavra/tuicr/blob/main/docs/GITEA.md) |
| Bitbucket Cloud | `bkt` | Draft 发布待处理评论；不支持 Data Center | [docs/BITBUCKET.md](https://github.com/agavra/tuicr/blob/main/docs/BITBUCKET.md) |
| Azure DevOps | `AZURE_DEVOPS_EXT_PAT`，或 `az login` | Approve / Request changes 会投票；没有草稿，因此 Draft 与 Comment 相同；需要本地克隆 | [docs/AZURE.md](https://github.com/agavra/tuicr/blob/main/docs/AZURE.md) |
| Gerrit | `GERRIT_USERNAME` / `GERRIT_PASSWORD` | Approve 投 Code-Review +2，Request changes 投 -1；Draft 保留 Gerrit 草稿；需要本地克隆 | [docs/GERRIT.md](https://github.com/agavra/tuicr/blob/main/docs/GERRIT.md) |

## 常用按键

| 按键 | 操作 |
|---|---|
| `j` / `k`、`Ctrl-d` / `Ctrl-u` | 滚动一行 / 半页 |
| `{` / `}`、`[` / `]` | 上一个 / 下一个文件、hunk |
| `<leader>p` | 模糊查找并跳转到文件（leader 默认 `;`） |
| `c` / `C` | 在行 / 文件上评论 |
| `v` / `V` | 可视模式，用于区间评论（`s` 建议代码修改） |
| `r` / `R` | 将文件 / hunk 标记为已审查 |
| `/`、`n` / `N` | 搜索 diff，下一个 / 上一个匹配 |
| `y` | 复制评审到剪贴板 |
| `:submit` | 将评审发布到该 PR 的 forge |
| `:w`、`:wq`、`:q` | 保存、保存并退出、退出 |
| `?` | 完整帮助 |

所有按键和 `:` 命令：[docs/KEYBINDINGS.md](https://github.com/agavra/tuicr/blob/main/docs/KEYBINDINGS.md)。可在 `config.toml` 中重新绑定按键。

## 配置

路径：Linux/macOS 上为 `~/.config/tuicr/config.toml`，Windows 上为 `%APPDATA%\tuicr\config.toml`。

```toml
theme = "catppuccin-mocha"   # 24 个内置主题，也可以用你自己的
diff_view = "side-by-side"   # 或 "unified"
editor = "nvim"              # 用于 `e` / `:edit`；覆盖 $EDITOR
leader = ";"                 # leader 快捷键前缀

[keys.normal]                # 重新绑定任意按键
"<C-s>" = "submit"

[[comment_types]]            # 可选；默认评论不带类型
id = "issue"
color = "red"
definition = "must fix before merge"
```

所有选项、键绑定、主题列表、本地主题、Home Manager 设置以及 `.tuicrignore`：[docs/CONFIG.md](https://github.com/agavra/tuicr/blob/main/docs/CONFIG.md)。

## 横向对比

| | tuicr | [hunk](https://github.com/modem-dev/hunk) | [lumen](https://github.com/jnsahaj/lumen) | `gh pr review` | `git diff` |
|---|:---:|:---:|:---:|:---:|:---:|
| TUI diff 查看器 | ✅ | ✅ | ✅ | ❌ | ❌ |
| 在 TUI 内写评论 | ✅ | ✅ | ✅ | ❌ | ❌ |
| Vim 键绑定 | ✅ | ❌ | 部分¹ | ❌ | ❌ |
| 推送行内评审到 GitHub | ✅ | ❌ | ❌ | 部分² | ❌ |
| 推送行内评审到 GitLab、Gitea/Forgejo、Bitbucket、Azure DevOps、Gerrit | ✅ | ❌ | ❌ | ❌ | ❌ |
| 面向代理的 markdown 导出 | ✅ | 通过 CLI skill | ❌ | ❌ | ❌ |
| git | ✅ | ✅ | ✅ | ❌ | ✅ |
| jj | ✅ | ✅ | ✅ | ❌ | ❌ |
| Mercurial (hg) | ✅ | ❌ | ❌ | ❌ | ❌ |
| 独立二进制，无需运行时 | ✅ | ✅ | ✅ | ✅ | ✅ |

¹ Lumen 支持 `j`/`k` 导航，但缺少更完整的 vim 模式（可视模式、`{N}G`、`Ctrl-d`/`Ctrl-u` 等）。

² `gh pr review` 仅在评审层级发布 approve/comment/request-changes，没有行内评论。

## 文档

| 页面 | 内容 |
|---|---|
| [docs/CLI.md](https://github.com/agavra/tuicr/blob/main/docs/CLI.md) | 命令、标志位、环境变量、退出码、`tuicr update`、VCS 后端 |
| [docs/KEYBINDINGS.md](https://github.com/agavra/tuicr/blob/main/docs/KEYBINDINGS.md) | 所有按键和 `:` 命令、目标选择器、Sessions 标签页 |
| [docs/CONFIG.md](https://github.com/agavra/tuicr/blob/main/docs/CONFIG.md) | `config.toml` 选项、主题、评论类型、导出格式、`.tuicrignore` |
| [docs/REVIEW_CLI.md](https://github.com/agavra/tuicr/blob/main/docs/REVIEW_CLI.md) | 面向脚本和代理的 `tuicr review` |
| [docs/LIBRARY.md](https://github.com/agavra/tuicr/blob/main/docs/LIBRARY.md) | Rust 库 API（`ReviewStore`） |
| [docs/GITHUB.md](https://github.com/agavra/tuicr/blob/main/docs/GITHUB.md)、[docs/GITLAB.md](https://github.com/agavra/tuicr/blob/main/docs/GITLAB.md)、[docs/GITEA.md](https://github.com/agavra/tuicr/blob/main/docs/GITEA.md) | Forge 设置、提交行为、限制 |
| [docs/BITBUCKET.md](https://github.com/agavra/tuicr/blob/main/docs/BITBUCKET.md)、[docs/AZURE.md](https://github.com/agavra/tuicr/blob/main/docs/AZURE.md)、[docs/GERRIT.md](https://github.com/agavra/tuicr/blob/main/docs/GERRIT.md) | Forge 设置、提交行为、限制 |
| [skills/tuicr/SKILL.md](https://github.com/agavra/tuicr/blob/main/skills/tuicr/SKILL.md) | 代理 skill 及其分屏包装器 |

## 赞助者

感谢下面这些人让 tuicr 的开发得以持续，我在这里做的事能被认可，对我意义重大！

<p>
  <a href="https://www.coderabbit.ai/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/agavra/tuicr/main/public/sponsors/coderabbit-dark.svg">
      <img src="https://raw.githubusercontent.com/agavra/tuicr/main/public/sponsors/coderabbit-light.svg" alt="CodeRabbit" height="40">
    </picture>
  </a>
</p>

## 许可证

MIT 许可证。贡献须知见 [CONTRIBUTING.md](https://github.com/agavra/tuicr/blob/main/CONTRIBUTING.md)。