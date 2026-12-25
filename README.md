# 南京信息工程大学课程资源（NUIST-Course）

[![Stars](https://img.shields.io/github/stars/echo-escape/NUIST-Course.svg?label=Stars&style=social)](https://github.com/echo-escape/NUIST-Course/stargazers)
[![Forks](https://img.shields.io/github/forks/echo-escape/NUIST-Course.svg?label=Forks&style=social)](https://github.com/echo-escape/NUIST-Course/network/members)
[![Repo Size](https://img.shields.io/github/repo-size/echo-escape/NUIST-Course.svg)](https://github.com/echo-escape/NUIST-Course)
[![License: CC BY-NC-SA 4.0](https://img.shields.io/badge/License-CC%20BY--NC--SA%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc-sa/4.0/)

本仓库用于整理与分享南京信息工程大学（NUIST）相关课程的学习笔记、复习总结、实验参考与经验分享等**学生原创或获授权内容**。结构设计参考了 [USTC-Resource/USTC-Course](https://github.com/USTC-Resource/USTC-Course)。

## 目录索引

- [版权说明](#版权说明)
- [目录结构规范](#目录结构规范)
- [课程目录](#课程目录)
- [贡献与反馈](#贡献与反馈)

## 版权说明

- 本仓库仅收录学生原创内容或已获得原作者/任课教师明确授权的资料，不收录未经授权的教材扫描版、商业题库或禁止外传的内部试题。
- 除资料自身另有声明外，本仓库内容默认遵循 [知识共享署名-非商业性使用-相同方式共享 4.0 国际许可协议（CC BY-NC-SA 4.0）](https://creativecommons.org/licenses/by-nc-sa/4.0/)。
- 如发现内容涉及版权或隐私问题，请通过 [Issues](https://github.com/echo-escape/NUIST-Course/issues/new) 联系处理，核实后会及时移除。

## 目录结构规范

仓库根目录直接存放各课程目录（建议以中文课程全称命名）。每门课程内部可按如下结构组织，空栏目无需提前创建，也可按课程特点补充合适目录：

```text
课程名称/
├── notes/      # 课堂笔记、复习提纲、知识点总结（推荐 Markdown / PDF）
├── labs/       # 实验报告、实验指导说明（可按 年份-教师 或贡献者分子目录）
├── codes/      # 作业与实验代码（不含编译产物，可按贡献者分子目录）
├── exams/      # 往年考试回忆版、自整理题解
└── README.md   # 课程简介、选课/复习建议、参考资料与大文件外链
```

新增课程时，可直接复制 [`_template/`](./_template/) 目录作为起点。

## 课程目录

> 按拼音字母排序，后续随资料补充持续更新。

- *待补充*

## 贡献与反馈

欢迎提交原创笔记、实验总结或课程经验，具体规范请查看 [CONTRIBUTING.md](./CONTRIBUTING.md)：

- **大文件处理**：GitHub 限制单个文件不超过 100 MB；建议超过 20 MB 的压缩包、视频或大型数据集改存网盘或 GitHub Releases，并在对应课程的 `README.md` 中附上链接。
- **保持仓库轻量**：不要提交编译产物（如 `.exe`、`.o`、`a.out`、LaTeX 中间文件等），也尽量避免对已有二进制文件做无必要的重复修改。
- **反馈入口**：[提交 Issue](https://github.com/echo-escape/NUIST-Course/issues/new)
