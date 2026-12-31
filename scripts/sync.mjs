import { compatibility } from '../handbook/compatibility.mjs'
import { codeToHtml } from 'shiki'
import { lessons } from '../handbook/tutorial.mjs'
import { operations } from '../handbook/operations.mjs'
import { recipeGroups } from '../handbook/recipes.mjs'
import { readFileSync, mkdirSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { guides } from '../handbook/guides.mjs'
import { architecture } from '../handbook/architecture.mjs'
import { commands, summaries } from '../handbook/commands.mjs'

const read = (path) => readFileSync(path, 'utf8')
const json = (path) => JSON.parse(read(path))
function write(path, value) {
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, typeof value === 'string' ? value + '\n' : JSON.stringify(value))
}
const files = 'content/public/files/'
const schema = json(files + 'puzuo/schemas/model.schema.json')
const components = json('reference/components.json')
const commandList = json('reference/commands.json')
const loadRecipe = (name) => read(files + 'recipes/' + name + '/model.yaml')
const sidebar = {}
const md = (label, url) => '[' + label + '](' + url + ')'
const tick = String.fromCharCode(96)
const mono = (str) => tick + str + tick
const code = (lang, text) => [tick.repeat(3) + lang, text.trimEnd(), tick.repeat(3)].join('\n')
const table = (columns, rows) =>
  [columns, columns.map(() => '---'), ...rows].map((row) => '| ' + row.join(' | ') + ' |').join('\n')
function recipeExcerpt(name, start, end) {
  const text = loadRecipe(name)
  const a = text.indexOf('\n' + start),
    b = end ? text.indexOf('\n' + end) : text.length
  if (a < 0 || b <= a) throw Error(name + ' has changed')
  return text.slice(a + 1, b).trimEnd()
}
const yaml = (...args) => code('yaml', recipeExcerpt(...args))

// Use the same local recipe files for the homepage, downloads and documentation.
const snippets = {}
for (const [id, start, end] of [
  ['assembly', 'features:', 'task_losses:'],
  ['dual-tower', 'network:', 'head:'],
  ['hybrid', 'network:', 'readout:'],
  ['lora', 'tuner:'],
]) {
  const text = recipeExcerpt(id, start, end)
  const html = await codeToHtml(text, {
    lang: 'yaml',
    themes: { light: 'github-light', dark: 'github-dark' },
  })
  snippets[id] = { text, html }
}
write('.vitepress/generated/snippets.json', snippets)

const recipe = (name) => md('recipes/' + name + '/model.yaml', '/files/recipes/' + name + '/model.yaml')
const route = (id) => (id ? id + '/' : '')
const entry = (name, depth) =>
  '<script setup>\nimport ' +
  name +
  ' from "' +
  '../'.repeat(depth) +
  '.vitepress/theme/' +
  name +
  '.vue"\n</script>\n\n<' +
  name +
  '/>'
const display = (value) =>
  typeof value === 'number' && value > 0 && value <= 0.0001 ? value.toExponential() : JSON.stringify(value)
for (const lang of ['zh', 'en']) {
  const t = (cn, en) => (lang === 'zh' ? cn : en)
  const prefix = t('', 'en/')
  const docs = '/' + prefix + 'docs/'
  const depth = t(0, 1)
  for (const [slug, name, title, description] of [
    ['', 'Home', t('模型组装与训练框架', 'A Framework for Model Assembly and Training')],
    [
      'components/',
      'Catalog',
      t('模型组件库与参数查询', 'Model components and parameters'),
      t(
        '浏览铺作的模型组件库，按类型或参数搜索主干、网络层、任务头和损失函数，查看输入要求、输出及可用配置。',
        'Search the Puzuo component library for backbones, layers, task heads and losses. Check parameters, input requirements and outputs before assembling a model.',
      ),
    ],
  ])
    write(
      'content/' + prefix + slug + 'index.md',
      '---\nlayout: page\ntitle: ' +
        title +
        (description ? '\ndescription: ' + JSON.stringify(description) : '') +
        '\n---\n' +
        entry(name, depth + (slug ? 2 : 1)),
    )
  const link = (id) => md(pages[id][0] + ' →', docs + route(id))
  const helpers = { t, link: (id) => '@@' + id + '@@', code, table, recipe, yaml, read }
  const pages = {
    ...guides(helpers),
    ...architecture(helpers),
    ...lessons(helpers),
    ...operations(helpers),
    compatibility: compatibility({ ...helpers, entry: (name) => entry(name, depth + 3) }),
  }
  const cli = commands(t)
  const usage = t('调用示例', 'Example')
  const type = t('类型', 'Type')
  pages.commands = [
    t('命令总览', 'CLI overview'),
    t(
      '点击常用命令查看参数和示例。每条命令都可以加 --help 查看当前安装版本的完整选项。',
      'Open a core command to see examples and arguments. Append --help to any command for the complete list in your installed version.',
    ),
    [
      t('常用命令', 'Core commands'),
      Object.keys(cli)
        .map((name) => md('puzuo ' + name, docs + 'commands/' + name + '/'))
        .join('　'),
    ],
    [
      t('通用约定', 'Conventions'),
      t(
        '配方里的相对路径以声明它的文件为基准解析，命令行上的相对路径以当前目录为基准。`--output`、`--predictions` 等输出路径必须尚不存在，已有内容不会被覆盖。',
        'Relative paths inside a recipe resolve against the file that declares them; paths on the command line resolve against the current directory. Output targets such as --output and --predictions must not exist yet; existing content is never overwritten.',
      ),
      t(
        '`check --json` 把进度写到 stderr、报告写到 stdout，可以直接重定向；`evaluate` 在终端显示表格，使用 `--json` 或重定向可获得完整 JSON。设置 `NO_COLOR=1` 可关闭终端颜色。`puzuo check` 发现冲突时以退出码 2 结束，适合接入 CI。',
        'check --json writes progress to stderr and the report to stdout, so redirection is safe. evaluate prints a table on a terminal; use --json or redirection for the full JSON report. Set NO_COLOR=1 to disable terminal colors. puzuo check exits with code 2 when conflicts are found, which suits CI pipelines.',
      ),
    ],
    [
      t('全部命令', 'All commands'),
      table(
        [t('命令', 'Command'), t('用途', 'Purpose')],
        Object.entries(commandList).map(([name, desc]) => [
          mono('puzuo ' + name),
          t(summaries[name], desc),
        ]),
      ),
    ],
  ]
  for (const [name, [intro, example, note, ...fields]] of Object.entries(cli)) {
    pages['commands/' + name] = [
      'puzuo ' + name,
      intro,
      [usage, code('bash', example)],
      [
        t('常用参数', 'Arguments'),
        table(
          [t('参数', 'Parameter'), type, t('说明', 'Description')],
          fields.map(([k, v, d]) => [mono(k), v, d]),
        ),
      ],
      [
        t('使用说明', 'Usage notes'),
        note,
        code('bash', 'puzuo ' + name + ' --help'),
        link(
          {
            check: 'troubleshooting',
            train: 'planning',
            evaluate: 'tutorial',
            export: 'delivery',
            infer: 'delivery',
          }[name],
        ),
      ],
    ]
  }
  function fieldTable(props) {
    return table(
      [t('字段', 'Field'), type, t('默认值', 'Default'), t('限制', 'Constraints')],
      Object.entries(props).map(([key, v]) => {
        const rule =
          v.enum?.join(', ') ||
          [
            ['minimum', '≥'],
            ['maximum', '≤'],
            ['exclusiveMinimum', '>'],
            ['exclusiveMaximum', '<'],
          ]
            .filter(([k]) => k in v)
            .map(([k, s]) => s + ' ' + v[k])
            .join(', ')
        const kind = v.type || v.$ref?.split('/').pop() || (v.enum ? 'enum' : t('组合', 'union'))
        return [mono(key), String(kind), 'default' in v ? mono(display(v.default)) : '—', rule || '—']
      }),
    )
  }
  pages.reference = [
    t('配方字段', 'Recipe fields'),
    t(
      '路径相对声明它的文件解析。表中只标出 Schema 明确给出的默认值，最终配置可以用 config resolve 查看。',
      'Paths resolve relative to the declaring file. Only explicit schema defaults appear below. Use config resolve to inspect effective settings.',
    ),
    [
      usage,
      code('bash', 'puzuo config resolve recipes/lora/model.yaml'),
      md('model.schema.json', '/files/puzuo/schemas/model.schema.json'),
    ],
    [t('顶层字段', 'Top-level fields'), fieldTable(schema.properties)],
    ...Object.entries(schema.properties)
      .filter(([, v]) => v.properties)
      .map(([k, v]) => [k, fieldTable(v.properties)]),
  ]
  const groupsByTask = recipeGroups(t)
  const listed = groupsByTask.flatMap(([, , items]) => items.map(([key]) => key)).sort()
  if (
    listed.join('/') !==
    readdirSync(files + 'recipes')
      .sort()
      .join('/')
  ) {
    throw new Error('Update handbook/recipes.mjs to match the public recipe directories.')
  }
  pages.recipes = [
    t('配方库', 'Recipe library'),
    t(
      '按任务找到合适的模型结构，点击配方名查看对应的 YAML。每组下方都有使用指南。',
      'Choose a task and open a recipe to view its YAML. Each group links to the relevant guide.',
    ),
    [
      t('在本地使用', 'Use a recipe locally'),
      t(
        '配方链接打开单个 YAML 文件。要运行示例，请先克隆框架仓库并准备本地权重与数据。保留 `extends` 引用的父配方和原有目录结构。以下命令使用 `weights/Qwen3-0.6B`，从框架根目录运行。',
        'Each link opens a single YAML file. To run a recipe, clone the framework and prepare its local weights and data. Keep parent recipes referenced by `extends` in their original locations. The commands below use `weights/Qwen3-0.6B` from the repository root.',
      ),
      code('bash', 'puzuo check recipes/example/model.yaml\npuzuo train recipes/example/model.yaml'),
      link('quickstart'),
      link('installation'),
    ],
    ...groupsByTask.map(([title, guide, items]) => [
      title,
      table(
        [t('配方', 'Recipe'), t('适用场景', 'Use case')],
        items.map(([key, desc]) => [md(mono(key), '/files/recipes/' + key + '/model.yaml'), desc]),
      ),
      link(guide),
    ]),
  ]
  pages.catalog = [
    t('组件索引', 'Component index'),
    t(
      '按配方中的位置查找组件标识和依赖能力，点击组件名查看参数与默认值。',
      'Look up component IDs and requirements by recipe slot. Select a component to see parameters and defaults.',
    ) +
      '\n\n' +
      md(
        t('搜索组件、查看参数和依赖 →', 'Browse components, parameters and requirements →'),
        '/' + prefix + 'components/',
      ),
    ...components.map((g) => [
      g[lang] + ' · ' + g.field,
      table(
        [t('组件', 'Component'), t('需要', 'Requires')],
        g.items.map((r) => [
          md(mono(r.name), '/' + prefix + 'components/?group=' + g.id + '&q=' + encodeURIComponent(r.name)),
          r.requires?.join(', ') || '—',
        ]),
      ),
    ]),
  ]
  const groups = [
    [
      t('开始使用', 'Getting started'),
      ['', 'quickstart', 'installation', 'architecture', 'guide', 'workbench', 'compatibility'],
    ],
    [t('动手实践', 'Hands-on labs'), ['tutorial', 'own-data', 'custom-head']],
    [t('组装模型', 'Model assembly'), ['assembly', 'networks', 'vision', 'recipes', 'components']],
    [
      t('训练与交付', 'Training and export'),
      [
        'training-export',
        'platform',
        'planning',
        'artifacts',
        'recovery',
        'delivery',
        'benchmarks',
        'troubleshooting',
      ],
    ],
    [
      t('接口参考', 'Reference'),
      ['reference', 'catalog', 'commands', ...Object.keys(cli).map((n) => 'commands/' + n)],
    ],
  ]
  pages[''] = [
    t('使用文档', 'Documentation'),
    t(
      '铺作（Puzuo）是一个开源的模型组装与训练框架。用 YAML 配方连接主干、网络层和任务头，搭建多任务、双塔或多分支网络。本指南从准备数据开始，介绍如何检查配方、训练模型、评估效果并验证导出结果。',
      'Puzuo is an open-source framework for model assembly and training. Connect backbones, layers and task heads in YAML to build multi-task, dual-encoder or multi-branch networks. Learn to prepare data, check recipes, train models and verify exports.',
    ),
    [t('快速入口', 'Quick links'), entry('GuideLinks', depth + 2)],
    [
      t('铺作适合哪些任务？', 'Which tasks fit Puzuo?'),
      t(
        '主干负责从输入中提取特征，任务头决定输出。可以用 BERT 等编码器，也可以用 Qwen、Llama 等大语言模型做主干。模型规模取决于所选的主干和网络结构。',
        'The backbone extracts features and the task heads determine the outputs. Use an encoder such as BERT or a large language model such as Qwen or Llama as the backbone. The choice of backbone and architecture determines model size.',
      ),
      table(
        [t('要解决的问题', 'Question'), t('模型输出', 'Output'), t('参考示例', 'Guide')],
        [
          [
            t('发票是否需要复核？', 'Does an invoice need review?'),
            t('二分类概率', 'Binary probability'),
            link('own-data'),
          ],
          [
            t('下一步做什么？有多紧急？', 'What happens next and how urgent is it?'),
            t('候选项和等级分数', 'Option key and urgency score'),
            link('tutorial'),
          ],
          [
            t('哪份文档与查询最相关？', 'Which document fits a query?'),
            t('匹配分数，可用于排序', 'Match scores for ranking'),
            link('networks'),
          ],
          [
            t('图片和描述是否相符？', 'Does the image match the caption?'),
            t('图文匹配分数', 'Image–text match score'),
            link('vision'),
          ],
        ],
      ),
      t(
        '当前内置训练流程面向有明确输出格式的预测任务。开放式对话、文章续写等自由文本生成任务需要另外实现生成和训练逻辑。',
        'The built-in training workflow targets predictions with a defined output format. Open-ended chat and free-form text completion require additional generation and training logic.',
      ),
    ],
    [
      t('跟着同一个项目学', 'Learn with one project'),
      t(
        '三个实战共用同一个 CPU 工作目录。你可以在每一步检查生成的文件，确认是哪段配置改变了模型。',
        'Follow three labs in the same CPU workspace. Inspect the files produced at each step to see how each setting changes the model.',
      ),
      table(
        [t('实战', 'Lab'), t('完成后得到', 'Result')],
        [
          [
            link('tutorial'),
            t(
              '两个可比较的训练版本、导出验证报告和推理结果。',
              'Two comparable runs, an export report and predictions.',
            ),
          ],
          [
            link('own-data'),
            t('一份能直接替换样本的发票复核数据集。', 'A binary review dataset you can adapt.'),
          ],
          [
            link('custom-head'),
            t(
              '一个通过接口测试并参与训练的本地 PyTorch 组件。',
              'A tested local PyTorch component used in training.',
            ),
          ],
        ],
      ),
    ],
    [t('训练遇到问题？', 'Diagnose a run'), link('troubleshooting'), link('recovery'), link('delivery')],
    [
      t('从配方到模型', 'From recipe to model'),
      t(
        '准备好 Qwen3-0.6B 权重后，在框架根目录运行以下命令。第一次运行默认写入 outputs/review/v1。',
        'With local Qwen3-0.6B weights in place, run these commands from the framework checkout. The first run writes to outputs/review/v1.',
      ),
      code(
        'bash',
        'puzuo check recipes/example/model.yaml\npuzuo train recipes/example/model.yaml\npuzuo evaluate outputs/review/v1\npuzuo export outputs/review/v1 --verify',
      ),
    ],
    [
      t('常用命令', 'Core commands'),
      table(
        [t('命令', 'Command'), t('用途', 'Purpose')],
        Object.entries(cli).map(([k, [intro]]) => [link('commands/' + k), intro]),
      ),
    ],
  ]
  sidebar[lang] = groups.map(([text, ids]) => ({
    text,
    collapsed: false,
    items: ids.map((id) => ({ text: pages[id][0], link: docs + route(id) })),
  }))
  for (const [slug, [title, intro, ...sections]] of Object.entries(pages)) {
    const section = groups.find(([, ids]) => ids.includes(slug))[0]
    const body = [
      '---\ndescription: ' +
        JSON.stringify(
          intro
            .split('\n\n')[0]
            .replace(/@@[^@]+@@/g, '')
            .replace(/\[([^\]]+) →\]\([^)]+\)/g, '$1')
            .replaceAll(tick, ''),
        ) +
        '\n---',
      '<span class="kicker">' + section + '</span>',
      '# ' + title,
      intro,
      ...sections.flatMap(([heading, ...blocks]) => ['## ' + heading, ...blocks]),
    ].join('\n\n')
    write(
      'content' + docs + route(slug) + 'index.md',
      body.replace(/@@([\w/-]+)@@/g, (_, id) => link(id)),
    )
  }
}
write('.vitepress/generated/sidebar.json', sidebar)
