import type { HeadConfig, TransformContext } from 'vitepress'

export const repository = process.env.PUZUO_REPO || 'https://github.com/SolDawn/Puzuo'

const topics: Record<string, [string, string]> = {
  '': [
    '训练框架, 模型组装, YAML 配方, 自定义网络, 多任务学习, 双塔检索, 多模态模型, 图文匹配, 模型导出',
    'training framework, model assembly, YAML recipes, custom networks, multi-task learning, dual-encoder retrieval, multimodal models, image–text matching, model export',
  ],
  'components/': [
    '模型组件, 预训练主干, 网络层, 任务头, 损失函数',
    'model components, pretrained backbones, network layers, task heads, loss functions',
  ],
  'docs/': [
    '模型组装与训练框架, YAML 配方, 训练与导出',
    'model assembly and training, YAML recipes, training and export',
  ],
  'docs/tutorial/': [
    '决策模型, 多任务预测, 材料审核',
    'decision models, multi-task prediction, document review',
  ],
  'docs/architecture/': [
    '框架架构, 代码结构, 扩展点',
    'framework architecture, code structure, extension points',
  ],
  'docs/assembly/': ['多任务学习, 共享主干, 评分头', 'multi-task learning, shared backbone, scoring heads'],
  'docs/networks/': [
    '双塔检索, 多输入网络, 自定义计算图',
    'dual-encoder retrieval, multi-input models, computation graphs',
  ],
  'docs/vision/': ['多模态模型, 图文匹配', 'multimodal models, image–text matching'],
  'docs/platform/': ['LoRA 微调, DDP 多卡训练', 'LoRA fine-tuning, multi-GPU training, PyTorch DDP'],
  'docs/delivery/': ['模型导出, ONNX, 推理验证', 'model export, ONNX, inference verification'],
  'docs/workbench/': ['可视化模型组装, 训练监控', 'visual model assembly, training dashboard'],
}

export function seoHead(
  { page, pageData, title, description, siteData }: TransformContext,
  origin?: string,
): HeadConfig[] {
  if (page === '404.md') return [['meta', { name: 'robots', content: 'noindex' }]]

  const path = pageData.relativePath.replace(/index\.md$/, '')
  const en = path.startsWith('en/')
  const route = path.replace(/^en\//, '')
  const lang = en ? 'en-US' : 'zh-CN'
  const root = (origin || '') + siteData.base
  const home = root + (en ? 'en/' : '')
  const url = root + path
  const image = root + 'share/' + (en ? 'en' : 'zh') + '.png'
  const alt = en
    ? 'Puzuo model assembly example with a shared backbone and three task heads'
    : '铺作模型组装示例，三个任务头共享一个主干'
  const keywords = ['Puzuo', '铺作', pageData.title, topics[route]?.[en ? 1 : 0]].filter(Boolean).join(', ')
  const tags: HeadConfig[] = [
    ['meta', { name: 'keywords', content: keywords }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Puzuo 铺作' }],
    ['meta', { property: 'og:locale', content: en ? 'en_US' : 'zh_CN' }],
    ['meta', { property: 'og:locale:alternate', content: en ? 'zh_CN' : 'en_US' }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:image', content: image }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: alt }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: title }],
    ['meta', { name: 'twitter:description', content: description }],
    ['meta', { name: 'twitter:image', content: image }],
    ['meta', { name: 'twitter:image:alt', content: alt }],
  ]
  if (!origin) return [...tags, ['meta', { name: 'robots', content: 'noindex' }]]

  const site = { '@id': root + '#website' }
  const software = { '@id': root + '#framework' }
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': url + '#page',
      url,
      name: title,
      description,
      inLanguage: lang,
      isPartOf: site,
      about: software,
      ...(route ? { breadcrumb: { '@id': url + '#breadcrumb' } } : { mainEntity: software }),
    },
  ]
  if (!route) {
    const publisher = { '@id': root + '#project' }
    graph.push(
      {
        '@type': 'Organization',
        ...publisher,
        name: 'Puzuo',
        alternateName: '铺作',
        url: root,
        logo: root + 'brand/black.svg',
        sameAs: 'https://github.com/Puzuo',
      },
      {
        '@type': 'WebSite',
        ...site,
        name: 'Puzuo',
        alternateName: '铺作',
        url: root,
        publisher,
        inLanguage: ['zh-CN', 'en-US'],
      },
      {
        '@type': 'SoftwareApplication',
        ...software,
        name: 'Puzuo',
        alternateName: '铺作',
        applicationCategory: 'DeveloperApplication',
        description,
        url: root,
        license: 'https://www.apache.org/licenses/LICENSE-2.0',
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': root + '#source',
        name: 'Puzuo',
        description,
        programmingLanguage: 'Python',
        codeRepository: repository,
        isSourceCodeOf: software,
        license: 'https://www.apache.org/licenses/LICENSE-2.0',
      },
    )
  } else {
    const trail = [[en ? 'Home' : '首页', home]]
    if (route.startsWith('docs/') && route !== 'docs/')
      trail.push([en ? 'Documentation' : '使用文档', home + 'docs/'])
    if (route.startsWith('docs/commands/') && route !== 'docs/commands/')
      trail.push([en ? 'CLI overview' : '命令总览', home + 'docs/commands/'])
    trail.push([pageData.title, url])
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': url + '#breadcrumb',
      itemListElement: trail.map(([name, item], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item,
      })),
    })
  }
  tags.push(
    ['link', { rel: 'canonical', href: url }],
    ['link', { rel: 'alternate', hreflang: 'zh-CN', href: root + route }],
    ['link', { rel: 'alternate', hreflang: 'en-US', href: root + 'en/' + route }],
    ['link', { rel: 'alternate', hreflang: 'x-default', href: root + route }],
    ['meta', { property: 'og:url', content: url }],
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c'),
    ],
  )
  return tags
}
