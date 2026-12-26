<script setup>
import {
  Rocket,
  Download,
  GraduationCap,
  Layers,
  Grid2X2,
  Puzzle,
  LifeBuoy,
  Boxes,
  BookOpen,
  SquareTerminal,
  ArrowUpRight,
  Network,
  SlidersHorizontal,
} from '@lucide/vue'
import { useSite } from './site'
const { t, link } = useSite()
const links = [
  [
    Rocket,
    'docs/quickstart/',
    t('快速开始', 'Quickstart'),
    t('在 CPU 上跑通第一个模型', 'Run a first model on CPU'),
  ],
  [
    Download,
    'docs/installation/',
    t('安装指南', 'Installation'),
    t('选择 CPU 或 GPU 环境并验证安装', 'Set up and verify a CPU or GPU environment'),
  ],
  [
    GraduationCap,
    'docs/tutorial/',
    t('实战教程', 'Hands-on labs'),
    t('组装多任务模型，再换成自己的数据', 'Build a multi-task model and use your own data'),
  ],
  [
    Layers,
    'docs/architecture/',
    t('架构总览', 'Architecture'),
    t('了解代码结构、数据流与扩展点', 'See code layout, data flow and extension points'),
  ],
  [
    Network,
    'docs/workbench/',
    t('本地工作台', 'Local workbench'),
    t('启动工作台，了解拼装画布', 'Start the workbench and explore the canvas'),
  ],
  [
    Boxes,
    'components/',
    t('组件浏览器', 'Component browser'),
    t('查参数、依赖和可选值', 'Explore options and dependencies'),
  ],
  [
    SquareTerminal,
    'docs/commands/',
    t('命令参考', 'CLI reference'),
    t('查看参数和调用示例', 'Look up arguments and examples'),
  ],
  [
    SlidersHorizontal,
    'docs/reference/',
    t('配方字段', 'Recipe fields'),
    t('查找字段类型和默认值', 'Check types and defaults'),
  ],
  [
    BookOpen,
    'docs/recipes/',
    t('配方库', 'Recipe library'),
    t('从已有模型结构开始', 'Start with an existing architecture'),
  ],
  [
    Grid2X2,
    'docs/compatibility/',
    t('支持能力矩阵', 'Compatibility matrix'),
    t('查看微调、多卡与导出限制', 'Check tuning, distribution and export limits'),
  ],
  [
    Puzzle,
    'docs/components/',
    t('开发组件', 'Develop components'),
    t('创建和验证自己的组件', 'Build and validate a component'),
  ],
  [
    LifeBuoy,
    'docs/troubleshooting/',
    t('故障排查', 'Troubleshooting'),
    t('定位配置或训练问题', 'Diagnose recipe and training issues'),
  ],
]
</script>
<template>
  <div class="guide-links">
    <a v-for="[icon, path, label, detail] of links" :key="path" :href="link(path)">
      <component :is="icon" :size="19" /><strong>{{ label }}</strong
      ><ArrowUpRight :size="15" />
      <span>{{ detail }}</span>
    </a>
  </div>
</template>
