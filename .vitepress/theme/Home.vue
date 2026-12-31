<script setup>
import { ref } from 'vue'
import { data as project } from './project.data'
import {
  ArrowRight,
  ArrowUpRight,
  Blocks,
  Box,
  ChartNoAxesCombined,
  CircleDot,
  GitPullRequest,
  Network,
  Scale,
  Layers,
  Split,
  Terminal,
  Puzzle,
  History,
  SlidersHorizontal,
  Workflow,
} from '@lucide/vue'
import { useSite } from './site'
import ModelGraph from './ModelGraph.vue'
import RepoActions from './RepoActions.vue'
import ModelGallery from './ModelGallery.vue'
import RecipeShowcase from './RecipeShowcase.vue'
import WorkbenchTour from './WorkbenchTour.vue'
import UseCases from './UseCases.vue'
import './home.css'

const { t, link, zh, repo } = useSite()
const selectedRecipe = ref('assembly')
const strengths = [
  [
    Split,
    t('共享主干，独立预测', 'One backbone, many outputs'),
    t(
      '处理同一份工单时，分类头判断由哪个部门接单，评分头预测优先级。每个任务都能单独设置损失函数和权重。',
      'Share ticket features across tasks. One head assigns a team and another predicts priority. Each head can use its own loss function and weight.',
    ),
  ],
  [
    Layers,
    t('调整结构，流程不变', 'Change the structure, keep the workflow'),
    t(
      '在配方里换主干、选特征层或添加分支。从单路分类器到双塔检索模型，训练、评估和导出的命令都一样。',
      'Swap backbones or add branches in YAML. The same commands train, evaluate and export a classifier or a dual encoder.',
    ),
  ],
  [
    Puzzle,
    t('自由扩展，训练前检查', 'Extend and check components'),
    t(
      '接入自定义网络层或任务头时，先检查输入、输出和张量维度。若组件冲突，铺作会指出原因和对应字段。',
      'Connect your own layer or task head. Before training, check input and output shapes and trace conflicts to the exact recipe fields.',
    ),
  ],
]
const features = [
  [
    Network,
    t('网络组装', 'Model composition'),
    t(
      '选择 Qwen、BERT、RoBERTa 等预训练主干，指定提取哪些层的特征、如何融合，以及将结果送入哪些任务头。',
      'Choose a backbone such as Qwen, BERT or RoBERTa. Select the layers to read, combine their features and route the result to task heads.',
    ),
    'docs/assembly/',
  ],
  [
    Workflow,
    t('兼容性检查', 'Compatibility checks'),
    t(
      '选择组件时查看可用组合和限制。训练前检查数据、任务类型和张量维度，按错误码和字段定位配置问题。',
      'Review compatible components and their limits. Preflight checks cover data, task types and tensor shapes, with error codes and field names for each conflict.',
    ),
    'docs/commands/check/',
  ],
  [
    SlidersHorizontal,
    t('模型训练', 'Model training'),
    t(
      '支持冻结主干、LoRA 微调和全参数训练。可按显存和吞吐需求规划训练，使用混合精度、多卡并行和断点续训。',
      'Freeze the backbone, train LoRA adapters or fine-tune all parameters. Plan for GPU memory and throughput, use mixed precision, train across GPUs and resume from checkpoints.',
    ),
    'docs/planning/',
  ],
  [
    ChartNoAxesCombined,
    t('评估与对比', 'Evaluation and comparison'),
    t(
      '按任务查看验证指标，并排比较不同版本的网络结构、训练曲线和错例，判断模型改动对预测结果的影响。',
      'Review validation metrics by task. Compare architectures, training curves and prediction errors across runs to see how each change affects the results.',
    ),
    'docs/training-export/',
  ],
  [
    Box,
    t('模型导出', 'Model export'),
    t(
      '导出模型配置和权重。添加 --verify 可对比导出模型与检查点的预测结果并生成验证报告，添加 --bundle 可附带模型卡和依赖清单。',
      'Export model weights and configuration. Add --verify to compare predictions against the checkpoint and generate a report. Use --bundle to include a model card and a list of dependencies.',
    ),
    'docs/delivery/',
  ],
  [
    Blocks,
    t('组件扩展', 'Custom components'),
    t(
      '将自定义模块注册为主干、网络块、任务头或损失函数，在多份配方中复用，并沿用框架的检查和训练流程。',
      'Register custom backbones, network blocks, task heads or loss functions. Reuse them across recipes with the same checks and training workflow.',
    ),
    'docs/components/',
  ],
]
const resources = [
  [GitPullRequest, t('贡献指南', 'Contributing'), '/blob/HEAD/CONTRIBUTING.md'],
  [CircleDot, t('问题反馈', 'Issues'), '/issues'],
  [History, t('更新日志', 'Changelog'), '/blob/HEAD/CHANGELOG.md'],
  [Scale, 'Apache 2.0', '/blob/HEAD/LICENSE'],
]
</script>
<template>
  <main class="landing">
    <section class="wrap hero">
      <div>
        <h1>
          <span class="wordmark">{{ t('铺作', 'Puzuo') }}</span>
          <template v-if="zh()">模型组装与训练框架</template>
          <template v-else
            >A Framework for <span class="title-line">Model Assembly and Training</span></template
          >
        </h1>
        <p>
          {{
            t(
              '用 YAML 把主干、网络层和任务头组装成模型。从多任务分类到双塔检索、图文匹配，在同一个开源框架中完成检查、训练、评估与导出。',
              'Assemble backbones, layers and task heads in YAML. Build multi-task classifiers, dual encoders or image–text models, then check, train, evaluate and export them in one open-source framework.',
            )
          }}
        </p>
        <div class="actions">
          <a class="btn primary" :href="link('docs/quickstart/')"
            >{{ t('快速开始', 'Get started') }} <ArrowRight :size="17"
          /></a>
          <RepoActions />
        </div>
        <nav class="project-facts" :aria-label="t('开源项目资源', 'Project resources')">
          <a :href="repo + '/blob/HEAD/LICENSE'" target="_blank" rel="noopener">
            <Scale :size="15" aria-hidden="true" />Apache 2.0
          </a>
          <a :href="link('components/')">
            <Blocks :size="15" aria-hidden="true" />{{ project.componentCount }}
            {{ t('个组件', 'components') }}
          </a>
          <a :href="link('docs/commands/')">
            <Terminal :size="15" aria-hidden="true" />{{ project.commandCount }}
            {{ t('条命令', 'commands') }}
          </a>
        </nav>
      </div>
      <ModelGraph @view-recipe="selectedRecipe = $event" />
    </section>
    <section class="strengths band">
      <div class="wrap">
        <div class="section-heading">
          <h2>{{ t('为什么选择铺作？', 'Why Puzuo?') }}</h2>
          <a class="more" :href="link('docs/compatibility/')"
            >{{ t('查看兼容性矩阵', 'View compatibility matrix') }}<ArrowRight :size="16"
          /></a>
        </div>
        <div class="reasons">
          <article v-for="[icon, title, description] in strengths" :key="title">
            <component :is="icon" :size="24" aria-hidden="true" />
            <h3>{{ title }}</h3>
            <p>{{ description }}</p>
          </article>
        </div>
      </div>
    </section>
    <ModelGallery />
    <RecipeShowcase v-model="selectedRecipe" />
    <section class="capabilities band">
      <div class="wrap">
        <div class="section-heading">
          <h2>{{ t('从模型组装到训练与导出', 'From model design to export') }}</h2>
          <a class="more" :href="link('components/')"
            >{{ t('浏览组件', 'Explore components') }}<ArrowRight :size="16"
          /></a>
        </div>
        <div class="feature-grid">
          <article v-for="[icon, title, body, path] in features" :key="path">
            <component :is="icon" :size="22" aria-hidden="true" />
            <div>
              <h3>
                <a :href="link(path)">{{ title }}<ArrowUpRight :size="15" aria-hidden="true" /></a>
              </h3>
              <p>{{ body }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>
    <WorkbenchTour />
    <UseCases />
  </main>
  <footer class="site-foot band">
    <div class="wrap">
      <div>
        <strong>Puzuo 铺作</strong>
        <p lang="zh-Hant">「今以枓栱層數相疊出跳多寡次序，謂之鋪作。」</p>
        <a
          class="citation"
          href="https://zh.wikisource.org/wiki/%E7%87%9F%E9%80%A0%E6%B3%95%E5%BC%8F/%E7%AC%AC%E4%B8%80%E5%8D%B7#%E9%8B%AA%E4%BD%9C"
          target="_blank"
          rel="noopener"
        >
          <span v-if="zh()" lang="zh-Hant">〔宋〕李誡《營造法式》卷一〈鋪作〉</span>
          <template v-else>Li Jie (Song dynasty), <i>Yingzao Fashi</i>, vol. 1</template>
        </a>
      </div>
      <nav :aria-label="t('开源社区', 'Open source')">
        <a :href="repo" target="_blank" rel="noopener"
          ><span class="vpi-social-github" aria-hidden="true"></span> GitHub <ArrowUpRight :size="14"
        /></a>
        <a
          v-for="[icon, name, path] in resources"
          :key="path"
          :href="repo + path"
          target="_blank"
          rel="noopener"
          ><component :is="icon" :size="16" />{{ name }}</a
        >
      </nav>
    </div>
  </footer>
</template>
