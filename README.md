# 南京信息工程大学课程资源（NUIST-Course）

[![Stars](https://img.shields.io/github/stars/echo-escape/NUIST-Course.svg?label=Stars&style=social)](https://github.com/echo-escape/NUIST-Course/stargazers)
[![Forks](https://img.shields.io/github/forks/echo-escape/NUIST-Course.svg?label=Forks&style=social)](https://github.com/echo-escape/NUIST-Course/network/members)
[![Repo Size](https://img.shields.io/github/repo-size/echo-escape/NUIST-Course.svg)](https://github.com/echo-escape/NUIST-Course)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/Docs-CC%20BY--NC--SA%204.0-lightgrey.svg)](./LICENSE)
[![License: MIT](https://img.shields.io/badge/Codes-MIT-blue.svg)](./LICENSE-MIT)

本仓库用于整理与分享南京信息工程大学（NUIST）课程相关的**学生原创或获授权资料**（课堂笔记、复习整理、实验思路、原创代码与考试题型回忆等），聚焦本专业课与公共基础课，同时欢迎校内同学补充共建。目录结构参考了 [USTC-Resource/USTC-Course](https://github.com/USTC-Resource/USTC-Course)。

> **在线阅读站（GitHub Pages）**：[https://echo-escape.github.io/NUIST-Course/](https://echo-escape.github.io/NUIST-Course/)  
> 支持独立/内联 SVG、Mermaid 图表、LaTeX 数学公式、中文全文搜索，以及通过浏览器“打印 → 另存为 PDF”直接导出排版后的学习讲义。

## 目录索引

- [版权、协议与收录底线](#版权协议与收录底线)
- [目录结构规范](#目录结构规范)
- [课程目录](#课程目录)
- [相关开源项目索引](#相关开源项目索引)
- [本地预览渲染站点](#本地预览渲染站点)
- [参考与致谢](#参考与致谢)
- [贡献与反馈](#贡献与反馈)

## 版权、协议与收录底线

1. **双许可协议**：
   - 除文件或子目录另有声明外，本仓库中的文档、笔记与图示默认遵循 [CC BY-NC-SA 4.0](./LICENSE)。
   - 各课程 `codes/` 目录下的原创代码默认遵循 [MIT License](./LICENSE-MIT)。
2. **收录底线**：
   - **教师课件 / 教材**：不收录未经明确书面授权的任课教师 PPT/讲义、盗版教材扫描件及商业题库。
   - **往年考题**：仅收录学生文字回忆版、考点归纳与自整理题解，不收录考卷拍照或原卷扫描件。
   - **实验与代码**：收录原创代码与思路总结，仅供学习参考，请勿直接抄袭提交；不收录含教师评阅批注的原始作业原件。
   - **AI 辅助内容**：若笔记包含 AI 辅助整理成分，须经提交者结合教材/课堂人工核对，并在文首注明。
   - **隐私脱敏**：提交前须移除正文、文件名、代码注释及 PDF 元数据中的学号、个人姓名、联系方式等隐私信息。
3. **下架与反馈**：如发现内容涉及版权或隐私问题，请通过 [Issues](https://github.com/echo-escape/NUIST-Course/issues/new) 联系处理，核实后会及时移除。

## 目录结构规范

- 根目录直接存放各课程目录：公共基础课按大类合并为一级目录（如 `高等数学/`、`大学物理/`，内部按需区分上下学期或难度分支）；专业课按中文课程全称平铺。
- 每门课程内部按需建立以下子目录（空栏目无需提前创建）：

```text
课程名称/
├── notes/      # 课堂笔记、复习提纲、知识点总结（优先 Markdown + 独立 SVG/PNG，定稿可附压缩 PDF）
├── labs/       # 实验说明与思路型总结（可按 年份-贡献者 分子目录）
├── codes/      # 原创作业与实验代码（不含编译产物，默认 MIT 协议）
├── exams/      # 往年考试题型回忆、考点梳理与自整理题解
└── README.md   # 课程简介、学习/复习建议、参考教材（仅书名作者）与大文件外链
```

新增课程时，可直接复制 [`_template/`](./_template/) 目录作为起点。站点构建与检查脚本集中在 [`site/`](./site/) 目录，与课程资料隔离。

## 课程目录

> 按拼音字母排序，随学期整理持续更新。

- [操作系统](./操作系统/)
- [软件质量保证与测试](./软件质量保证与测试/)

## 相关开源项目索引

以下为 GitHub 上可公开访问的南信大相关单科开源仓库（仅作外部链接导航，不搬运文件，版权归各仓库原作者所有）：

| 课程 / 主题 | 仓库链接 | 简要说明 |
|---|---|---|
| 操作系统 | [Pil0tXia/docs](https://github.com/Pil0tXia/docs) | 操作系统课程笔记文档站 |
| 应用密码学 | [Nickory/Cipher](https://github.com/Nickory/Cipher) | 应用密码学实验实现（RSA、AES、Feistel 等） |
| 数值天气预报 | [lacafjh/NUIST-NWP-Course](https://github.com/lacafjh/NUIST-NWP-Course) | 数值天气预报课程上机实习代码 |
| 算法设计基础 / LevOJ | [TFboy1/OJ2024](https://github.com/TFboy1/OJ2024) | LevOJ 课堂练习与题解代码 |
| JavaEE 课程设计 | [linhai-ji/javaee-together-we-will-learn](https://github.com/linhai-ji/javaee-together-we-will-learn) | JavaEE 课程设计开源文档 |

## 本地预览渲染站点

仓库内置基于 VitePress 的独立静态渲染站（位于 [`site/`](./site/)），构建时会自动扫描根目录下的课程资料生成侧边栏与文件清单：

```bash
cd site
pnpm install
pnpm dev      # 启动本地开发预览
pnpm build    # 执行完整静态构建（自动同步课程目录并校验链接）
```

## 参考与致谢

- **仓库结构与自动化思路**：参考了 [USTC-Resource/USTC-Course](https://github.com/USTC-Resource/USTC-Course) 的根目录按课程平铺及脚本扫描生成静态页的做法（原仓库使用 Python + Jekyll 文件目录页，本仓库在此基础上独立编写了基于 VitePress 的渲染站）。
- **独立渲染站所基于的开源项目**：
  - [vuejs/vitepress](https://github.com/vuejs/vitepress)：静态文档站框架与内置本地中文搜索
  - [mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)：流程图与状态图渲染
  - [mathjax/Mathjax-src](https://github.com/mathjax/Mathjax-src) 与 [nzt/markdown-it-mathjax3](https://github.com/nzt/markdown-it-mathjax3)：LaTeX 数学公式渲染

## 贡献与反馈

欢迎通过 Pull Request 或 Issue 补充原创笔记、实验思路、代码参考或外部优质仓库链接，详细规则请见 [CONTRIBUTING.md](./CONTRIBUTING.md)：

- **大文件托管**：GitHub 单文件限制为 100 MB；单文件超过 20 MB 的资料优先托管至 **GitHub Releases**，仅在对应课程的 `README.md` 中填写说明与下载链接。
- **自动校验**：推送或发起 PR 时，GitHub Actions 会自动检查文件体积、常见编译产物和本地路径/敏感文件名。
- **反馈入口**：[提交 Issue](https://github.com/echo-escape/NUIST-Course/issues/new)
