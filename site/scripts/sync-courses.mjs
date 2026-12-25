import fs from 'node:fs'
import path from 'node:path'

const SITE_DIR = path.resolve(import.meta.dirname, '..')
const REPO_ROOT = path.resolve(SITE_DIR, '..')
const DOCS_DIR = path.join(SITE_DIR, 'docs')
const PUBLIC_FILES_DIR = path.join(DOCS_DIR, 'public', 'files')
const SIDEBAR_JSON_PATH = path.join(DOCS_DIR, '.generated-sidebar.json')

const REPO_WEB_URL = 'https://github.com/echo-escape/NUIST-Course'
const SITE_BASE = normalizeBase(process.env.SITE_BASE || '/NUIST-Course/')

const IGNORED_ROOT_DIRS = new Set(['.git', '.github', '_template', 'site', 'node_modules'])

const EXTERNAL_REPOS = [
  {
    course: '操作系统',
    name: 'Pil0tXia/docs',
    url: 'https://github.com/Pil0tXia/docs',
    desc: '操作系统课程笔记文档站',
  },
  {
    course: '应用密码学',
    name: 'Nickory/Cipher',
    url: 'https://github.com/Nickory/Cipher',
    desc: '应用密码学实验实现（RSA、AES、Feistel 等）',
  },
  {
    course: '数值天气预报',
    name: 'lacafjh/NUIST-NWP-Course',
    url: 'https://github.com/lacafjh/NUIST-NWP-Course',
    desc: '数值天气预报课程上机实习代码',
  },
  {
    course: '算法设计基础 / LevOJ',
    name: 'TFboy1/OJ2024',
    url: 'https://github.com/TFboy1/OJ2024',
    desc: 'LevOJ 课堂练习与题解代码',
  },
  {
    course: 'JavaEE 课程设计',
    name: 'linhai-ji/javaee-together-we-will-learn',
    url: 'https://github.com/linhai-ji/javaee-together-we-will-learn',
    desc: 'JavaEE 课程设计开源文档',
  },
]

function normalizeBase(base) {
  let b = base.trim()
  if (!b.startsWith('/')) b = '/' + b
  if (!b.endsWith('/')) b = b + '/'
  return b
}

function encodeUrlPath(relPosixPath) {
  return relPosixPath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/')
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function naturalCompare(a, b) {
  return a.localeCompare(b, 'zh-Hans-CN-u-co-pinyin', { numeric: true })
}

function extractTitle(mdContent, fallbackName) {
  const match = mdContent.match(/^#\s+(.+)$/m)
  if (match) {
    return match[1].trim().replace(/[`*_]/g, '')
  }
  return fallbackName.replace(/\.md$/i, '').replace(/_/g, ' ')
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true })
}

function walkFiles(dir, baseDir = dir) {
  const results = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath, baseDir))
    } else if (entry.isFile()) {
      const relPosix = path.relative(baseDir, fullPath).replace(/\\/g, '/')
      results.push({ fullPath, relPosix })
    }
  }
  return results
}

function rewriteMarkdownLinks(content, courseName, mdRelPosix) {
  // Rewrite markdown links [label](target) (excluding images ![alt](...))
  return content.replace(/(?<!!)\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (full, label, rawTarget) => {
    if (
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('#') ||
      rawTarget.startsWith('mailto:')
    ) {
      return full
    }

    const [targetPath, hashPart] = rawTarget.split('#')
    const hashSuffix = hashPart ? `#${hashPart}` : ''

    if (!targetPath) return full

    const sourceDir = path.posix.dirname(path.posix.join(courseName, mdRelPosix))
    const resolvedRepoRel = path.posix.normalize(path.posix.join(sourceDir, targetPath))

    // Links to repo-level docs/licenses
    if (resolvedRepoRel === 'LICENSE' || resolvedRepoRel === 'LICENSE-MIT') {
      return `[${label}](${REPO_WEB_URL}/blob/main/${resolvedRepoRel})`
    }
    if (resolvedRepoRel === 'CONTRIBUTING.md') {
      return `[${label}](/contributing${hashSuffix})`
    }
    if (resolvedRepoRel === 'README.md') {
      return `[${label}](/${hashSuffix})`
    }

    const absTarget = path.join(REPO_ROOT, resolvedRepoRel)
    if (!fs.existsSync(absTarget)) {
      return full
    }

    const stat = fs.statSync(absTarget)
    if (stat.isDirectory()) {
      return `[${label}](${REPO_WEB_URL}/tree/main/${encodeUrlPath(resolvedRepoRel)})`
    }

    if (resolvedRepoRel.toLowerCase().endsWith('.md')) {
      if (path.posix.basename(resolvedRepoRel).toLowerCase() === 'readme.md') {
        const dirPath = path.posix.dirname(resolvedRepoRel)
        return `[${label}](/${encodeUrlPath(dirPath)}/${hashSuffix})`
      }
      return full
    }

    // Non-markdown static file hosted in public/files/<repoRel>
    const staticHref = `${SITE_BASE}files/${encodeUrlPath(resolvedRepoRel)}${hashSuffix}`
    return `<a href="${staticHref}" target="_blank" rel="noopener">${label}</a>`
  })
}

function escapeVueMustacheOutsideCode(mdContent) {
  // Prevent accidental Vue mustache interpretation of {{ }} in plain prose/math outside fenced code blocks
  const lines = mdContent.split('\n')
  let inFence = false
  let fenceChar = ''
  return lines
    .map((line) => {
      const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/)
      if (fenceMatch) {
        if (!inFence) {
          inFence = true
          fenceChar = fenceMatch[1][0]
        } else if (fenceMatch[1][0] === fenceChar) {
          inFence = false
          fenceChar = ''
        }
        return line
      }
      if (inFence) return line
      // Preserve inline code spans while escaping {{ in regular prose
      return line
        .split(/(`[^`]*`)/g)
        .map((part, idx) => (idx % 2 === 1 ? part : part.replace(/\{\{/g, '&#123;&#123;')))
        .join('')
    })
    .join('\n')
}

function getCategoryLabel(relPosix) {
  const first = relPosix.split('/')[0]
  const map = {
    notes: '笔记与交互演示',
    labs: '实验资料',
    codes: '参考代码',
    exams: '考试复习',
  }
  return map[first] || first
}

function sync() {
  fs.rmSync(DOCS_DIR, { recursive: true, force: true })
  ensureDir(DOCS_DIR)
  ensureDir(PUBLIC_FILES_DIR)

  const courseDirs = fs
    .readdirSync(REPO_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.') && !d.name.startsWith('_') && !IGNORED_ROOT_DIRS.has(d.name))
    .map((d) => d.name)
    .sort(naturalCompare)

  const sidebar = {}
  const courseSummaries = []

  for (const courseName of courseDirs) {
    const courseRoot = path.join(REPO_ROOT, courseName)
    const courseDocsRoot = path.join(DOCS_DIR, courseName)
    ensureDir(courseDocsRoot)

    const allFiles = walkFiles(courseRoot).sort((a, b) => naturalCompare(a.relPosix, b.relPosix))
    const mdEntries = []
    const resourceEntries = []

    for (const { fullPath, relPosix } of allFiles) {
      const lower = relPosix.toLowerCase()
      const segments = relPosix.split('/')
      const isAssetImage = segments.includes('assets') && !lower.endsWith('.md')

      if (lower.endsWith('.md')) {
        const raw = fs.readFileSync(fullPath, 'utf8')
        const rewritten = escapeVueMustacheOutsideCode(rewriteMarkdownLinks(raw, courseName, relPosix))
        const isCourseReadme = lower === 'readme.md'
        const destRel = isCourseReadme ? 'index.md' : relPosix
        const destPath = path.join(courseDocsRoot, destRel)
        ensureDir(path.dirname(destPath))
        fs.writeFileSync(destPath, rewritten, 'utf8')

        if (!isCourseReadme) {
          mdEntries.push({
            relPosix,
            section: segments.length > 1 ? segments[0] : 'misc',
            title: extractTitle(raw, path.posix.basename(relPosix)),
            link: `/${encodeUrlPath(path.posix.join(courseName, relPosix.replace(/\.md$/i, '')))}`,
          })
        }
      } else {
        // Copy assets alongside markdown so VitePress resolves relative image links
        if (isAssetImage) {
          const destAssetPath = path.join(courseDocsRoot, relPosix)
          ensureDir(path.dirname(destAssetPath))
          fs.copyFileSync(fullPath, destAssetPath)
        } else {
          // Host non-asset files (HTML demos, PDFs, codes, etc.) in public/files/<course>/...
          const publicDest = path.join(PUBLIC_FILES_DIR, courseName, relPosix)
          ensureDir(path.dirname(publicDest))
          fs.copyFileSync(fullPath, publicDest)

          const stat = fs.statSync(fullPath)
          resourceEntries.push({
            relPosix,
            category: getCategoryLabel(relPosix),
            size: formatSize(stat.size),
            href: `${SITE_BASE}files/${encodeUrlPath(path.posix.join(courseName, relPosix))}`,
            githubUrl: `${REPO_WEB_URL}/blob/main/${encodeUrlPath(path.posix.join(courseName, relPosix))}`,
          })
        }
      }
    }

    // Ensure every course has an index.md and append auto-generated resource list
    const courseIndexPath = path.join(courseDocsRoot, 'index.md')
    let indexContent = fs.existsSync(courseIndexPath)
      ? fs.readFileSync(courseIndexPath, 'utf8')
      : `# ${courseName}\n\n本课程资料整理中。\n`

    if (resourceEntries.length > 0) {
      const rows = resourceEntries
        .map(
          (item) =>
            `| ${item.category} | <a href="${item.href}" target="_blank" rel="noopener">${item.relPosix}</a> | ${item.size} | <a href="${item.href}" target="_blank" rel="noopener">预览 / 下载</a> · <a href="${item.githubUrl}" target="_blank" rel="noopener">GitHub</a> |`,
        )
        .join('\n')

      indexContent += `\n\n## 本课程托管文件清单\n\n以下非 Markdown 文件（交互式演示、代码示例或成品文档）已随站点自动托管，可直接在浏览器打开或下载；也可前往 [GitHub 查看完整目录](${REPO_WEB_URL}/tree/main/${encodeUrlPath(courseName)})。\n\n| 类别 | 文件路径 | 体积 | 操作 |\n|---|---|---|---|\n${rows}\n`
      fs.writeFileSync(courseIndexPath, indexContent, 'utf8')
    }

    // Build sidebar for this course
    const sectionOrder = ['notes', 'labs', 'exams', 'codes', 'misc']
    const sectionTitles = {
      notes: '课程笔记与讲义',
      labs: '实验资料',
      exams: '考试复习',
      codes: '代码说明',
      misc: '其他文档',
    }

    const courseSidebarGroups = [
      {
        text: courseName,
        items: [{ text: '课程总览与资源清单', link: `/${encodeUrlPath(courseName)}/` }],
      },
    ]

    for (const sec of sectionOrder) {
      const items = mdEntries
        .filter((e) => e.section === sec)
        .sort((a, b) => naturalCompare(a.relPosix, b.relPosix))
        .map((e) => ({ text: e.title, link: e.link }))
      if (items.length > 0) {
        courseSidebarGroups.push({
          text: sectionTitles[sec] || sec,
          collapsed: false,
          items,
        })
      }
    }

    sidebar[`/${encodeUrlPath(courseName)}/`] = courseSidebarGroups
    // Also register unencoded key for VitePress route matching reliability
    sidebar[`/${courseName}/`] = courseSidebarGroups

    courseSummaries.push({
      name: courseName,
      link: `/${encodeUrlPath(courseName)}/`,
      mdCount: mdEntries.length,
      resourceCount: resourceEntries.length,
    })
  }

  // Sync CONTRIBUTING.md
  const contribPath = path.join(REPO_ROOT, 'CONTRIBUTING.md')
  if (fs.existsSync(contribPath)) {
    const rawContrib = fs.readFileSync(contribPath, 'utf8')
    const rewrittenContrib = rawContrib
      .replace(/\]\(\.\/LICENSE\)/g, `](${REPO_WEB_URL}/blob/main/LICENSE)`)
      .replace(/\]\(\.\/LICENSE-MIT\)/g, `](${REPO_WEB_URL}/blob/main/LICENSE-MIT)`)
      .replace(/\]\(\.\/_template\/\)/g, `](${REPO_WEB_URL}/tree/main/_template)`)
    fs.writeFileSync(path.join(DOCS_DIR, 'contributing.md'), rewrittenContrib, 'utf8')
  }

  // Generate site Home page (docs/index.md)
  const courseCards = courseSummaries
    .map(
      (c) =>
        `  - title: ${c.name}\n    details: 收录 ${c.mdCount} 篇 Markdown 讲义与 ${c.resourceCount} 个托管辅助文件（含图示、交互演示或示例代码）。\n    link: ${c.link}\n    linkText: 进入课程`,
    )
    .join('\n')

  const externalRows = EXTERNAL_REPOS.map(
    (r) => `| ${r.course} | [${r.name}](${r.url}) | ${r.desc} |`,
  ).join('\n')

  const firstCourseLink = courseSummaries[0]?.link || '/contributing'

  const homeMd = `---
layout: home

hero:
  name: NUIST-Course
  text: 南京信息工程大学课程资料站
  tagline: 整理学生原创与获授权的课程笔记、复习提纲、实验思路与原创代码；支持公式、SVG、Mermaid 渲染与浏览器打印 PDF。
  actions:
    - theme: brand
      text: 开始浏览课程
      link: ${firstCourseLink}
    - theme: alt
      text: 贡献指南
      link: /contributing
    - theme: alt
      text: GitHub 仓库
      link: ${REPO_WEB_URL}

features:
${courseCards}
---

## 使用说明

- **导出 PDF**：进入任意讲义页面后，点击右侧目录底部的 **“打印 / 导出 PDF”** 按钮（或直接按 \`Ctrl + P\` / \`Cmd + P\`），选择“另存为 PDF”即可自动隐藏侧边栏并输出排版后的复习资料。
- **版权与协议**：站内文档默认采用 [CC BY-NC-SA 4.0](${REPO_WEB_URL}/blob/main/LICENSE)，\`codes/\` 下原创代码默认采用 [MIT License](${REPO_WEB_URL}/blob/main/LICENSE-MIT)。不收录未经授权的教师 PPT、盗版教材扫描件及考试原卷。

## 相关开源项目索引

以下为 GitHub 上可公开访问的南信大相关单科开源仓库（外部链接导航，版权归原作者所有）：

| 课程 / 主题 | 仓库链接 | 简要说明 |
|---|---|---|
${externalRows}

## 参考与致谢

- **仓库结构与自动化思路**：参考 [USTC-Resource/USTC-Course](https://github.com/USTC-Resource/USTC-Course)（本站在其“按课程组织 + 自动扫描构建”思路基础上独立编写）。
- **站点依赖的开源项目**：[vuejs/vitepress](https://github.com/vuejs/vitepress)、[mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)、[mathjax/Mathjax-src](https://github.com/mathjax/Mathjax-src) 与 [nzt/markdown-it-mathjax3](https://github.com/nzt/markdown-it-mathjax3)。
`

  fs.writeFileSync(path.join(DOCS_DIR, 'index.md'), homeMd, 'utf8')

  const generatedMeta = {
    courses: courseSummaries,
    sidebar,
  }
  fs.writeFileSync(SIDEBAR_JSON_PATH, JSON.stringify(generatedMeta, null, 2), 'utf8')

  console.log(
    `Synced ${courseSummaries.length} course(s) to site/docs: ${courseSummaries
      .map((c) => `${c.name} (${c.mdCount} md, ${c.resourceCount} files)`)
      .join(', ')}`,
  )
}

sync()
