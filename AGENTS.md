# AGENTS.md — NUIST-Course 协作与架构指引

本文件面向参与本仓库协作的开发者及其 AI 助手，只记录**核心数据流、无法从文件名直接看出的设计取舍、分流指针与验收标准**。

## 1. 核心数据流（单点真相）

```text
根目录课程资料（唯一源文件）
  ├── 操作系统/、软件质量保证与测试/、...
  └── README.md / CONTRIBUTING.md
        │  node site/scripts/sync-courses.mjs
        ▼
site/docs/（自动派生、已 gitignore，禁止直接编辑）
        │  vitepress build .
        ▼
site/.vitepress/dist/（静态站点产物，经 GitHub Actions 部署至 Pages）
```

- 新增或修改任何课程内容时，只编辑根目录课程文件夹及根 `README.md`；需要同步站点效果时运行构建脚本重新派生 `site/docs/`。

## 2. 按需查阅指针（先判断分支再读对应文件）

- **新增课程、整理笔记、审核外部投稿**：先读 `CONTRIBUTING.md`（版权底线、隐私脱敏清单、目录命名与大文件 Releases 约定）并参考 `_template/README.md`。
- **调整站点导航、文件托管清单、链接改写或首页模板**：读 `site/scripts/sync-courses.mjs`。
- **调整渲染样式、公式/图表或打印导出 PDF 样式**：读 `site/.vitepress/config.mts` 与 `site/.vitepress/theme/custom.css`。
- **调整体积/规范检查规则**：读 `site/scripts/check-repo.mjs`。

## 3. 关键设计取舍与避坑点（修改前务必保留）

- **建站工程隔离在 `site/`**：保持根目录以中文课程目录为主，便于直接通过 GitHub 浏览；不要把 `package.json` 或框架配置移回根目录。
- **电子笔记以 Markdown 为主，不提交衍生 PDF**：仓库自带 VitePress 渲染站与 `@media print` 浏览器导出 PDF 能力；手写或 LaTeX 定稿可直接交压缩 PDF，日常修订以 Markdown 源码为准。
- **内联 `<svg>` 与 Vue 模板兼容**：部分讲义包含内联 `<svg>`（GitHub 原生页面会过滤，但 VitePress 可完整渲染）。编写或编辑内联 `<svg>` 时保持纯静态标准元素，避免在 `<svg>` 内放 `<style>` 或双花括号表达式；`custom.css` 使用 `:not(mjx-container) > svg` 限制图表缩放，改动样式时勿影响 MathJax 行内公式尺寸。
- **非 Markdown 文件托管机制**：`sync-courses.mjs` 将课程内非 `assets/` 的静态文件（交互 HTML、代码、成品 PDF）复制到 `site/docs/public/files/<课程>/...`，并将正文里的相对链接改写为新标签 `<a>`，以绕开 VitePress SPA 路由拦截。Markdown 中引用同仓非 `.md` 文件时保持标准相对路径即可，让脚本统一改写。
- **双许可协议拆分**：根目录 `LICENSE` 保持 `CC BY-NC-SA 4.0` 官方全文以保证 GitHub 正确识别；`codes/` 下原创代码另走 `LICENSE-MIT`，不要将自定义说明混入 `LICENSE` 破坏识别。
- **`.gitignore` 刻意不写宽泛的 `*.log` / `*.out`**：避免误忽略实验日志和程序输出样例，仅按需忽略精确的编译中间产物后缀。
- **CI 触发边界**：`deploy-pages.yml` 仅在 `push main` 和 `workflow_dispatch` 时部署；PR 仅在 `check.yml` 中跑规范校验与试构建，不部署线上站点。

## 4. 多人 / 多 AI 异步协作约定

- **按章节拆分小文件**：新课程笔记按章节或主题拆成独立 `.md` 文件（如 `01-xxx.md`），减少并行 PR 的合并冲突。
- **尊重已有人工校对内容**：修改他人笔记时优先做增量补充或纠错，不无故整篇重写；若包含 AI 辅助整理成分，经人工核对后在课程 `README.md` 或文首注明。
- **行文与脱敏**：保持客观平实的说明语气；清除文件名、正文、代码注释及 PDF 元数据中的学号、个人真实姓名、联系方式与本机绝对路径；仅保留原创或明确获书面授权的资料，不上传教师课件、考试原卷扫描件或带批注的作业原件。
- **大文件**：单文件超过 20 MB 优先托管至 GitHub Releases，在课程 `README.md` 挂外链（GitHub 硬上限 100 MB）。

## 5. 提交前必须通过的验收命令

修改完成后、提交 PR 前，必须确认以下命令全部退出码为 0：

```bash
node site/scripts/check-repo.mjs
pnpm --dir site build
```

若修改了渲染样式、交互演示或同步逻辑，建议额外运行 `pnpm --dir site dev` 在浏览器抽查渲染与打印预览效果。
