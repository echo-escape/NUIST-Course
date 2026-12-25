import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vitepress'

const generatedPath = path.resolve(import.meta.dirname, '../docs/.generated-sidebar.json')
const generated = fs.existsSync(generatedPath)
  ? JSON.parse(fs.readFileSync(generatedPath, 'utf8'))
  : { courses: [], sidebar: {} }

const courseNavItems = generated.courses.map((c: { name: string; link: string }) => ({
  text: c.name,
  link: c.link,
}))

export default defineConfig({
  srcDir: 'docs',
  base: process.env.SITE_BASE || '/NUIST-Course/',
  lang: 'zh-CN',
  title: 'NUIST-Course',
  description: '南京信息工程大学课程笔记、复习整理与实验参考',
  lastUpdated: false,
  cleanUrls: false,

  markdown: {
    math: true,
    config(md) {
      const defaultFence = md.renderer.rules.fence
      md.renderer.rules.fence = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        const info = token.info.trim().toLowerCase()
        if (info === 'mermaid') {
          const encoded = encodeURIComponent(token.content)
          return `<MermaidDiagram code="${encoded}" />\n`
        }
        return defaultFence ? defaultFence(tokens, idx, options, env, self) : self.renderToken(tokens, idx, options)
      }
    },
  },

  themeConfig: {
    siteTitle: 'NUIST-Course',
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索课程与笔记',
            buttonAriaLabel: '搜索课程与笔记',
          },
          modal: {
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除查询',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
    nav: [
      { text: '首页', link: '/' },
      {
        text: '课程目录',
        items: courseNavItems.length > 0 ? courseNavItems : [{ text: '待补充', link: '/' }],
      },
      { text: '贡献指南', link: '/contributing' },
    ],
    sidebar: generated.sidebar,
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '课程目录',
    darkModeSwitchLabel: '外观主题',
    socialLinks: [{ icon: 'github', link: 'https://github.com/echo-escape/NUIST-Course' }],
    footer: {
      message: '文档默认遵循 CC BY-NC-SA 4.0 · 代码默认遵循 MIT License',
      copyright: 'NUIST-Course Contributors',
    },
  },
})
