# tuicr

**一个带有 vim 键绑定的代码审查 TUI。可导出到 GitHub、GitLab、Gitea、Bitbucket、Azure DevOps、Gerrit 或剪贴板。**

[![Crates.io](https://img.shields.io/crates/v/tuicr)](https://crates.io/crates/tuicr)
[![License](https://img.shields.io/crates/l/tuicr)](https://github.com/agavra/tuicr/blob/main/LICENSE)
[![Website](https://img.shields.io/badge/website-tuicr.dev-green)](https://tuicr.dev)

![demo](https://raw.githubusercontent.com/agavra/tuicr/main/public/tuicr-demo.gif)

> [!TIP]
> 发音为 "tweaker"（微调器）。

## 功能特性

- 终端里 GitHub 风格的连续 diff。在一个滚动流里浏览每一个被改动的文件。
- 在行、区间、文件、评审四个层级添加 PR 风格的评论。
- 以文件或 hunk 为粒度的评审跟踪，跨会话持久化保存。
- 三种导出目标：将真实评审推送到 GitHub、GitLab、Gitea、Bitbucket、Azure DevOps 或 Gerrit；或把结构化的 markdown 复制到剪贴板；或管道输出到 stdout。
- 支持 git、jj 和 mercurial。可审查未提交的改动、提交区间，或任意 GitHub PR、GitLab MR、Gitea PR、Bitbucket PR、Azure DevOps PR、Gerrit change。

## 安装

```bash
curl -fsSL tuicr.dev/install.sh | sh
# 或
brew install tuicr
# 或
sudo pacman -S tuicr
```

<details>
<summary>其他安装方式（cargo、mise、nix、二进制、源码）</summary>

```bash
# Cargo
cargo install tuicr

# Mise
mise use github:agavra/tuicr

# Nix
nix run github:agavra/tuicr
```

预编译二进制：[GitHub Releases](https://github.com/agavra/tuicr/releases)。Linux 版本包含动态链接的 GNU 变体和静态 musl 变体。

从源码安装：

```bash
git clone https://github.com/agavra/tuicr.git
cd tuicr
cargo install --path .
```

</details>

用一条命令更新当前安装：

```bash
tuicr update
tuicr update 0.18.0 # 安装一个已知可用的版本
```

`tuicr update` 在对应包管理器拥有该可执行文件时，会使用 Homebrew、Cargo、Mise 或 Nix profile 来更新。通过安装脚本或手动下载的二进制文件，会在 SHA-256 校验后从对应的 GitHub release 资源原地更新。指定版本号安装支持 Cargo 和直接下载的二进制；Homebrew、Mise、Nix 请使用各自的版本固定（pinning）流程。`nix run` 属于临时运行而非安装，需要重新运行以使用当前的 flake；或者使用 `nix profile install github:agavra/tuicr` 进行安装，这样 `tuicr update` 就能升级它。

## 快速开始

```bash
tuicr                       # 从提交选择器中选择
tuicr tui                   # 同一个 TUI，显式子命令
tuicr -w                    # 未提交的改动（跳过选择器）
tuicr -r main..HEAD         # 提交区间
tuicr pr 125                # GitHub、Gitea、Bitbucket 或 Azure DevOps 的 PR，或 Gerrit change
tuicr pr 125 --remote up    # 使用具名 Git remote 的 fetch URL
tuicr mr 125                # GitLab MR
tuicr tui pr 125            # 通过显式 TUI 子命令发起 GitHub PR
tuicr tui mr 125            # 通过显式 TUI 子命令发起 GitLab MR
tuicr --stdout              # 把评审管道输出到 stdout
tuicr review list           # 列出已保存的本地评审会话
tuicr update                # 更新当前安装
tuicr update 0.18.0         # 安装一个已知可用的版本
```

所有标志位、环境变量和退出码见 [docs/CLI.md](https://github.com/agavra/tuicr/blob/main/docs/CLI.md)。

在 tuicr 内部，用 `j`/`k` 导航，按 `c` 添加评论，然后按 `y` 复制评审，或用 `:submit` 把它推送到 GitHub、GitLab、Gitea、Bitbucket、Azure DevOps 或 Gerrit。当你重新打开一个之前审查过的 pull request 时，只要该元数据可用，tuicr 会预选出自你上次提交评审以来更新的提交；那些已被该评审覆盖的提交在行内选择器中会标上 `✓`。（Bitbucket 不记录某个 approval 覆盖了哪个提交，因此预选逻辑在那里不适用。）

在审查过程中使用 `:summary` 可以显示所有待处理的本地草稿评论。该摘要会替换掉 diff，但若文件侧边栏处于打开状态则保持可见。视图打开时会选中第一条评论；用 `j`/`k` 选择下一条或上一条评论，视图会自动滚动以保持其可见。按 `Enter` 跳转到连续 diff 中选中的评论（必要时会离开单文件视图），按 `Esc` 则返回 diff。如果该评论所属的文件或 hunk 已被标记为已审查，tuicr 会在不清除该审查状态的前提下揭示目标。

自动检测 git、jj 或 mercurial。SHA-256 的 Git 仓库会自动使用 Git CLI 后端，包括在审查根提交时；普通的 SHA-1 仓库仍然默认使用 libgit2。

## 横向对比

| | tuicr | [hunk](https://github.com/modem-dev/hunk) | [lumen](https://github.com/jnsahaj/lumen) | `gh pr review` | `git diff` |
|---|:---:|:---:|:---:|:---:|:---:|
| TUI diff 查看器 | ✅ | ✅ | ✅ | ❌ | ❌ |
| 在 TUI 内写评论 | ✅ | ✅ | ✅ | ❌ | ❌ |
| Vim 键绑定 | ✅ | ❌ | 部分¹ | ❌ | ❌ |
| 推送行内评审到 GitHub | ✅ | ❌ | ❌ | 部分² | ❌ |
| 推送行内评审到 GitLab | ✅ | ❌ | ❌ | ❌ | ❌ |
| 推送行内评审到 Gitea | ✅ | ❌ | ❌ | ❌ | ❌ |
| 推送行内评审到 Bitbucket | ✅ | ❌ | ❌ | ❌ | ❌ |
| 推送行内评审到 Azure DevOps | ✅ | ❌ | ❌ | ❌ | ❌ |
| 推送行内评审到 Gerrit | ✅ | ❌ | ❌ | ❌ | ❌ |
| 面向代理的 markdown 导出 | ✅ | 通过 CLI skill | ❌ | ❌ | ❌ |
| git | ✅ | ✅ | ✅ | ❌ | ✅ |
| jj | ✅ | ✅ | ✅ | ❌ | ❌ |
| Mercurial (hg) | ✅ | ❌ | ❌ | ❌ | ❌ |
| 单一静态二进制 | ✅ | ✅ | ✅ | ✅ | ✅ |

¹ Lumen 支持 `j`/`k` 导航，但缺少更完整的 vim 模式（可视模式、`{N}G`、`Ctrl-d`/`Ctrl-u` 等）。

² `gh pr review` 仅在评审层级发布 approve/comment/request-changes，没有行内评论。

## 导出你的评审

当你审查完毕，把评论发送到工作继续进行的地方。

### 导出到 GitHub

`:submit` 会弹出一个选择器，提供 Comment、Approve、Request changes 或 Draft。行内评论会作为真实的 PR 评审落在对应行上。评审层级的评论会成为评审总结。需要 `gh` 已对该仓库完成认证。

### 导出到 GitLab

`:submit` 在 GitLab MR 上提供 Comment、Approve、Request changes 或 Draft。行内评论作为讨论笔记发布，Draft 则作为草稿笔记。评审层级的评论成为总结。需要 `glab` 已对所在主机完成认证。Request changes 需要你的账号被指派为 reviewer。设置、自托管实例以及故障排查见 [docs/GITLAB.md](https://github.com/agavra/tuicr/blob/main/docs/GITLAB.md)。

### 导出到 Gitea

`:submit` 在 Gitea 的 pull request 上提供 Comment、Approve、Request changes 或 Draft。行内评论作为评审评论发布，评审层级的评论成为总结，全部在一次请求内完成。需要 [`tea`](https://gitea.com/gitea/tea) 并登录该实例（`tea logins add`）。多行评论会折叠到其最后一行——Gitea 没有区间形式。设置、自托管检测以及限制见 [docs/GITEA.md](https://github.com/agavra/tuicr/blob/main/docs/GITEA.md)。

### 导出到 Bitbucket

`:submit` 在 Bitbucket Cloud 的 PR 上提供 Comment 或 Approve。行内评论作为 PR 的行内评论发布（包含多行区间）；评审层级的评论成为 PR 的通用评论。需要 `bkt` 已对 `bitbucket.org` 完成认证。Request changes 与 Draft 暂不支持，Bitbucket Data Center 也不在支持范围内。设置、所需 token 权限范围以及故障排查见 [docs/BITBUCKET.md](https://github.com/agavra/tuicr/blob/main/docs/BITBUCKET.md)。

### 导出到 Azure DevOps

`:submit` 在 Azure DevOps 的 PR 上提供 Comment、Approve 或 Request changes。行内评论作为 PR 评论线程发布；Approve/Request changes 同时投出一票 reviewer 票。认证使用 `AZURE_DEVOPS_EXT_PAT` 中的个人访问令牌（首选——适用于企业租户），回退到通过 Azure CLI 的 `az login`。从仓库的本地克隆运行 tuicr——Azure 没有统一的 diff API，因此 diff 是用 `git diff base...head` 构建的。设置、支持的 URL 形式以及 MVP 限制见 [docs/AZURE.md](https://github.com/agavra/tuicr/blob/main/docs/AZURE.md)。

### 导出到 Gerrit

`:submit` 在 Gerrit 的 change 上提供 Comment、Approve、Request changes 或 Draft。行内评论作为 Gerrit 评论发布（包含多行区间），评审层级的评论成为 change message；Approve 投出 `Code-Review +2`，Request changes 投出 `-1`。Draft 会把所有内容保留为 Gerrit 草稿评论，以便你之后从 Web UI 发布。认证使用 `GERRIT_USERNAME` / `GERRIT_PASSWORD` 中的 Gerrit HTTP 密码。从本地克隆运行 tuicr——在拉取该 change 的 patch-set ref 后，diff 是用 `git diff base..head` 构建的。设置、自托管主机检测以及限制见 [docs/GERRIT.md](https://github.com/agavra/tuicr/blob/main/docs/GERRIT.md)。

### 导出到你的编程助手

`y` 或 `:clip` 会把一个结构化的 markdown 块复制到剪贴板。每条评论带有一个编号以及文件/行锚点：

```markdown
I reviewed your code and have the following comments. Please address them.

1. `src/auth.rs` - Consider adding unit tests
2. `src/auth.rs:42` - Magic number should be a named constant
3. `src/auth.rs:50-55` - This block could be refactored
```

把它粘贴回任意编程助手（Claude、Codex、Cursor 等）。

关于让你的助手在 cmux、tmux、Zellij 或 Herdr 的分屏中打开 tuicr 的代理驱动工作流，见 [skills/tuicr/SKILL.md](https://github.com/agavra/tuicr/blob/main/skills/tuicr/SKILL.md)。

### 导出到 stdout

使用 `--stdout` 把 markdown 管道输出到另一个进程：

```bash
tuicr --stdout > review.md
tuicr --stdout | pbcopy
```

## 评审会话 CLI

`tuicr review` 在不打开 TUI 的情况下暴露已保存的会话。它可以列出会话、添加、删除、清空评论，并打印已存储的评论，用于代理和脚本集成。见 [docs/REVIEW_CLI.md](https://github.com/agavra/tuicr/blob/main/docs/REVIEW_CLI.md)。

当审查目标变为活跃状态时，TUI 会创建一个持久化的会话文件，因此协作工具可以立即添加评论。TUI 退出时会删除自动创建的空会话文件。`tuicr review list` 会把当前打开的 TUI 会话标记为 `"active": true`。

在 TUI 内部，审查目标选择器的 **Sessions** 标签页会列出当前 checkout 下已保存的评审，因此你可以直接选中其中一个来恢复，而不必重新输入当初打开它所用的提交区间。用 `:sessions` 打开它，或用 `Tab` 切换到它。

## 库 API

tuicr 还暴露了一个 Rust 库 API，供想要基于其持久化评审会话构建工具的程序使用。`ReviewStore` 可以列出某个 checkout 下的会话、加载会话，并使用与 TUI 相同的插入原语添加评审、文件、行或区间评论。

```rust
use tuicr::{AddCommentRequest, CommentTarget, CommentType, LineSide, ReviewStore};

let store = ReviewStore::new();
let sessions = store.list_sessions_for_repo("/path/to/repo")?;
let session = &sessions[0].session_ref;

store.add_comment(
    session,
    AddCommentRequest {
        target: CommentTarget::Line {
            path: "src/main.rs".into(),
            line: 42,
            side: LineSide::New,
        },
        content: "Handle the empty case here.".into(),
        comment_type: CommentType::from_id("issue"),
    },
)?;
```

## 配置

路径：Linux/macOS 上为 `~/.config/tuicr/config.toml`，Windows 上为 `%APPDATA%\tuicr\config.toml`。

```toml
theme = "catppuccin-mocha"
diff_view = "side-by-side"   # 或 "unified"
ignore_whitespace = false    # 忽略本地 VCS diff 中的所有空白
appearance = "system"        # 或 "dark" / "light"
mouse = true
leader = ";"                  # 可配置的 leader 快捷键前缀
editor = "nvim"               # `e` / `:edit` 使用的编辑器；覆盖 $EDITOR
comment_vim = false           # 在评审评论框中使用 vim 模态编辑
relative_line_numbers = false # 在 diff 行号槽显示渲染行的相对距离
```

内置主题：`dark`、`light`、`ayu-light`、`ayu-mirage`、`onedark`、`github-light`、`github-dark`、`catppuccin-latte`、`catppuccin-frappe`、`catppuccin-macchiato`、`catppuccin-mocha`、`everforest-dark`、`everforest-light`、`gruvbox-dark`、`gruvbox-light`、`nord-dark`、`nord-light`、`nord-dark-high-contrast`、`nord-light-high-contrast`、`solarized-light`、`solarized-dark`、`tokyo-night-storm`、`tokyo-night-day`。

本地主题：设置 `theme = "my-theme"` 或运行 `tuicr --theme my-theme`，然后创建 `~/.config/tuicr/themes/my-theme.toml`（Linux/macOS）或 `%APPDATA%\tuicr\themes\my-theme.toml`（Windows）。本地主题可以引用一个本地 `syntax_theme = "my-syntax.tmTheme"` 文件用于语法高亮。一个可直接复制的示例位于 [`examples/tuicr-teal.toml`](https://github.com/agavra/tuicr/blob/main/examples/tuicr-teal.toml)，及其配套的 [`examples/tuicr-teal-syntax.tmTheme`](https://github.com/agavra/tuicr/blob/main/examples/tuicr-teal-syntax.tmTheme) 语法主题。

完整选项、主题解析优先级、`comment_types` 语义以及 `.tuicrignore` 规则见 [docs/CONFIG.md](https://github.com/agavra/tuicr/blob/main/docs/CONFIG.md)。

## 键绑定

首次使用的速查表。在 tuicr 内部按 `?` 查看完整参考。

| 按键 | 操作 |
|---|---|
| `j` / `k` | 下 / 上 |
| `Ctrl-d` / `Ctrl-u` | 半页下 / 半页上 |
| `g` / `G` | 顶部 / 底部 |
| `{` / `}` | 上一个 / 下一个文件 |
| `[` / `]` | 上一个 / 下一个 hunk |
| `m` / `M` | 下一条 / 上一条评论 |
| `/` | 搜索 diff、文件树或帮助——取决于当前聚焦/打开的对象（不区分大小写） |
| `n` / `N` | 下一个 / 上一个搜索匹配（循环）；匹配保持高亮——`Esc` 清除 |
| `i` / `e`（文件树） | 按正则把文件筛入 / 筛出；同时收窄文件树**和** diff |
| `I` / `E`（文件树） | 清除包含 / 排除筛选器 |
| `c` / `C` | 添加行 / 文件评论 |
| `v` / `V` | 可视模式（区间评论） |
| `r` | 切换文件已审查 |
| `R` | 切换 hunk 已审查 |
| `e` | 在 `$EDITOR` 中打开聚焦的文件（PR 审查时：PR 的修订版，当 checkout 不一致时作为只读副本） |
| `y` | 复制评审到剪贴板 |
| `:edit` | 在 `$EDITOR` 中打开聚焦的文件 |
| `:submit` | 推送评审到 GitHub、GitLab、Gitea、Bitbucket、Azure DevOps 或 Gerrit |
| `:theme` | 打开实时预览的主题选择器（`/` 筛选）；`:theme <name>` 直接应用。仅会话内有效；要在 config.toml 中设置 `theme` 才能保留 |
| `Tab`（在 `:` 提示符中） | 补全或循环命令 |
| `?` | 切换完整帮助 |

完整参考见 [docs/KEYBINDINGS.md](https://github.com/agavra/tuicr/blob/main/docs/KEYBINDINGS.md)。

## 赞助者

感谢下面这些人让 tuicr 的开发得以持续，我在这里做的事能被认可，这对我意义重大！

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
