import { defineConfig, type HeadConfig } from 'vitepress'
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
      ? 'Build and train classifiers, ranking models and retrievers with Puzuo. Combine pretrained encoders, network layers and task heads in YAML, then evaluate and export the model.'
      : '铺作（Puzuo）是开源的模型构建与训练框架。用 YAML 组合预训练主干、网络层和任务头，训练、评估并导出文本分类、评分、排序、双塔检索和图文匹配模型。',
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
  transformHead({ pageData, title, description }) {
    const path = pageData.relativePath.replace(/index\.md$/, '')
    if (path === '404.md') return []
    const en = path.startsWith('en/')
    const route = path.replace(/^en\//, '')
    const url = (suffix: string) => (origin || '') + base + suffix
    const image = url('share/' + (en ? 'en' : 'zh') + '.png')
    const tags: HeadConfig[] = [
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'Puzuo 铺作' }],
      ['meta', { property: 'og:locale', content: en ? 'en_US' : 'zh_CN' }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { property: 'og:image', content: image }],
      [
        'meta',
        {
          property: 'og:image:alt',
          content: en ? 'Puzuo decision model architecture' : '铺作决策模型结构图',
        },
      ],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ]
    if (origin) {
      tags.push(
        ['link', { rel: 'canonical', href: url(path) }],
        ['link', { rel: 'alternate', hreflang: 'zh-CN', href: url(route) }],
        ['link', { rel: 'alternate', hreflang: 'en-US', href: url('en/' + route) }],
        ['meta', { property: 'og:url', content: url(path) }],
      )
    }
    return tags
  },
  locales: { root: locale(false), en: locale(true) },
  themeConfig: {
    siteTitle: 'Puzuo 铺作',
    logo: { light: '/brand/black.svg', dark: '/brand/white.svg', alt: '' },
    socialLinks: [{ icon: 'github', link: process.env.PUZUO_REPO || 'https://github.com/SolDawn/Puzuo' }],
    search: { provider: 'local', options: { locales: { root: { translations: zhSearch } } } },
  },
})
