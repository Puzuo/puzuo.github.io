import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'vitepress'
import { repository, seoHead } from './seo'
import sidebar from './generated/sidebar.json'

const base = process.env.SITE_BASE || '/'
const origin = process.env.SITE_ORIGIN && new URL(process.env.SITE_ORIGIN).origin
const zhSearch = {
  button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
  modal: {
    displayDetails: '显示详情',
    resetButtonTitle: '清空',
    backButtonTitle: '返回',
    noResultsText: '没有找到相关结果',
    footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
  },
}
function locale(en: boolean) {
  const prefix = en ? '/en/' : '/'
  return {
    label: en ? 'English' : '简体中文',
    lang: en ? 'en-US' : 'zh-CN',
    title: en ? 'Puzuo' : 'Puzuo 铺作',
    description: en
      ? 'Puzuo (铺作) is an open-source framework for model assembly and training. Combine backbones, layers and task heads in YAML, then train, evaluate and export models.'
      : '铺作（Puzuo）是一个开源的模型组装与训练框架。用 YAML 组合预训练主干、网络层和任务头，构建多任务模型、双塔检索模型和图文匹配模型，统一训练、评估与导出。',
    themeConfig: {
      nav: [
        { text: en ? 'Home' : '首页', link: prefix, activeMatch: '^' + prefix + '(?:index.html)?$' },
        {
          text: en ? 'Docs' : '使用文档',
          link: prefix + 'docs/',
          activeMatch: '^' + prefix + 'docs/',
        },
        { text: en ? 'Components' : '组件库', link: prefix + 'components/' },
      ],
      sidebar: { [prefix + 'docs/']: sidebar[en ? 'en' : 'zh'] },
      outline: { label: en ? 'On this page' : '本页目录', level: 2 as const },
      ...(en
        ? {}
        : {
            docFooter: { prev: '上一页', next: '下一页' },
            sidebarMenuLabel: '文档导航',
            returnToTopLabel: '返回顶部',
            darkModeSwitchLabel: '外观',
            lightModeSwitchTitle: '切换到亮色模式',
            darkModeSwitchTitle: '切换到暗色模式',
            langMenuLabel: '切换语言',
            skipToContentLabel: '跳至正文',
          }),
    },
  }
}
export default defineConfig({
  srcDir: 'content',
  outDir: 'dist',
  base,
  title: 'Puzuo',
  head: [
    ['link', { id: 'brand-icon', rel: 'icon', type: 'image/svg+xml', href: base + 'brand/black.svg' }],
  ],
  sitemap: origin ? { hostname: origin + base } : undefined,
  transformHead: (context) => seoHead(context, origin),
  buildEnd({ outDir }) {
    const policy = origin ? 'Allow: /\nSitemap: ' + origin + base + 'sitemap.xml' : 'Disallow: /'
    writeFileSync(join(outDir, 'robots.txt'), 'User-agent: *\n' + policy + '\n')
  },
  locales: { root: locale(false), en: locale(true) },
  vite: {
    server: {
      headers: { 'Cache-Control': 'no-store' },
    },
  },
  themeConfig: {
    siteTitle: 'Puzuo 铺作',
    logo: { light: '/brand/black.svg', dark: '/brand/white.svg', alt: '' },
    socialLinks: [{ icon: 'github', link: repository }],
    search: { provider: 'local', options: { locales: { root: { translations: zhSearch } } } },
  },
})
