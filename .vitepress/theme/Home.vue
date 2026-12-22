<script setup>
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
const strengths = [
  [
    Split,
    t('一个主干，多种输出', 'One backbone, multiple outputs'),
    t(
      '同一份输入可以同时得到类别、概率和分数。各任务共享主干特征，分别选择预测头和损失函数。',
      'Predict classes, probabilities and scores from the same input. Tasks share backbone features and keep their own heads and losses.',
    ),
  ],
  [
    Layers,
    t('换结构，沿用训练流程', 'Change the model, keep the trainer'),
    t(
      '从单路分类器换成双塔或多分支网络时，在配方中调整连接方式，继续使用同一套训练与评估工具。',
      'Move from a classifier to a dual encoder or a branching network in YAML. Keep the same training and evaluation tools.',
    ),
  ],
  [
    Puzzle,
    t('按需扩展，提前检查', 'Extend and check components'),
    t(
      '将自己的 PyTorch 模块接到现有网络中。训练前就能看到哪些配置冲突、原因是什么。',
      'Plug your own PyTorch modules into an existing network. Identify conflicting settings and their causes before training.',
    ),
  ],
]
const features = [
  [
    Network,
    t('网络组装', 'Model composition'),
    t(
      '把预训练主干、网络层和任务头连接成单路或多分支网络。不同分支可以共享权重，也可以独立处理各自的输入。',
      'Connect pretrained backbones, layers and task heads. Branches can share weights or process separate inputs.',
    ),
    'docs/assembly/',
  ],
  [
    Workflow,
    t('兼容性检查', 'Compatibility checks'),
    t(
      '在选择组件时了解可用的组合。训练前检查数据、任务类型和张量维度，定位冲突的配置项。',
      'See which components work together. Before training, Puzuo flags incompatible data, task types and tensor dimensions and identifies the conflicting settings.',
    ),
    'docs/commands/check/',
  ],
  [
    SlidersHorizontal,
    t('模型训练', 'Model training'),
    t(
      '支持冻结主干、LoRA 微调和全参数训练，可使用混合精度、多卡并行和断点续训。',
      'Freeze the backbone, train LoRA adapters or fine-tune all parameters. Puzuo supports mixed precision, distributed training and checkpoint recovery.',
    ),
    'docs/planning/',
  ],
  [
    ChartNoAxesCombined,
    t('评估与对比', 'Evaluation and comparison'),
    t(
      '按任务查看验证指标，并排比较不同版本的模型结构、训练曲线和预测表现。',
      'Inspect metrics by task and compare architecture changes, training curves and predictions across runs.',
    ),
    'docs/training-export/',
  ],
  [
    Box,
    t('模型导出', 'Model export'),
    t(
      '将训练好的模型、配置和依赖清单一起打包。导出后可重新加载模型，验证预测是否一致。',
      'Bundle the trained model with its configuration and dependencies. Reload the exported model to check that predictions match.',
    ),
    'docs/delivery/',
  ],
  [
    Blocks,
    t('组件扩展', 'Custom components'),
    t(
      '把自己的 PyTorch 模块注册为网络块、任务头或损失函数，在多个模型中复用，沿用框架的训练器。',
      'Register your own PyTorch blocks, task heads and losses. Reuse them across models with the same trainer.',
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
          <template v-if="zh()"><span class="emphasis">决策模型</span>组装与训练框架</template>
          <template v-else>Build and train <span class="emphasis">decision models</span></template>
        </h1>
        <p>
          {{
            t(
              '铺作（Puzuo）是面向文本和图文任务的开源 PyTorch 训练框架。用 YAML 组合预训练主干、网络层和任务头，构建分类、评分、双塔检索或图文匹配模型，完成训练、评估与导出。',
              'Puzuo is an open-source PyTorch training framework. Combine encoders, layers and task heads in YAML to train, evaluate and export models for classification, scoring, retrieval and image–text matching.',
            )
          }}
        </p>
        <div class="actions">
          <a class="btn primary" :href="link('docs/quickstart/')"
            >{{ t('快速开始', 'Get started') }} <ArrowRight :size="17"
          /></a>
          <RepoActions />
        </div>
      </div>
      <ModelGraph />
    </section>
    <section class="strengths band">
      <div class="wrap">
        <div class="section-heading">
          <h2>{{ t('为什么选择铺作？', 'Why Puzuo?') }}</h2>
          <a class="more" :href="link('docs/compatibility/')"
            >{{ t('查看支持能力矩阵', 'View compatibility matrix') }}<ArrowRight :size="16"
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
    <RecipeShowcase />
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
