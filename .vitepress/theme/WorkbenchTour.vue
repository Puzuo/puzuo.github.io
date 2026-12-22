<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  ChartSpline,
  Columns2,
  ExternalLink,
  FileArchive,
  GitFork,
  PackageOpen,
  PanelsTopLeft,
} from '@lucide/vue'
import { useSite } from './site'
const { t, link } = useSite()
const views = [
  [
    GitFork,
    t('拼装画布', 'Model canvas'),
    t(
      '沿连线查看输入、特征层和任务头，在右侧检查参数量与显存估算。',
      'Trace the path from inputs to task heads. Inspect parameter counts and memory estimates alongside the graph.',
    ),
    t('zh.png', 'en.png'),
  ],
  [
    ChartSpline,
    t('训练监控', 'Training monitor'),
    t(
      '查看训练损失和学习率曲线，跟踪任务状态与计算资源。',
      'Track training loss and learning rate alongside run status and compute resources.',
    ),
    t('home-zh.png', 'home-en.png'),
  ],
  [
    Columns2,
    t('实验对比', 'Run comparison'),
    t(
      '把多次训练的曲线和验证指标放在一起，比较不同配置的表现。',
      'Compare curves and validation metrics across runs to see the effect of a configuration change.',
    ),
    t('compare-zh.png', 'compare-en.png'),
  ],
  [
    PackageOpen,
    t('模型导出', 'Model export'),
    t(
      '根据模型结构和使用环境选择交付格式。导出验证可检查模型重载前后的预测一致性。',
      'Choose a format for your architecture and runtime. Export verification checks whether predictions match after reloading.',
    ),
  ],
]
const formats = [
  [
    Box,
    t('原生模型包', 'Native package'),
    'merged · sharded',
    t('保留多输入、分支与自定义计算图。', 'Preserve multiple inputs, branches and custom graphs.'),
  ],
  [
    FileArchive,
    t('适配器', 'Adapter'),
    'adapter',
    t(
      '交付适配器和任务头，加载时需使用相同基座。',
      'Share adapters and heads. Loading requires the original base model.',
    ),
  ],
  [
    PanelsTopLeft,
    t('可移植分类器', 'Portable classifier'),
    'HF · ONNX',
    t(
      '适用于满足主干、读出和任务头限制的单路文本分类。',
      'For single-stream text classifiers with compatible backbones, readouts and heads.',
    ),
  ],
]
const active = ref(0)
const image = computed(() => views[active.value][3] && withBase('/images/' + views[active.value][3]))
</script>
<template>
  <section class="wrap interfaces" aria-labelledby="workbench-title">
    <h2 id="workbench-title">{{ t('可视化工作台与命令行', 'Visual workbench and CLI') }}</h2>
    <p>
      {{
        t(
          '本地工作台与命令行共用 YAML 配方和训练记录。可以在画布上设计网络，在终端启动训练，再回到工作台比较结果。',
          'The local workbench and CLI share recipes and run history. Design a network on the canvas, train from the terminal and compare runs in the browser.',
        )
      }}
    </p>
    <div class="switches" role="group" :aria-label="t('工作台功能', 'Workbench features')">
      <button
        v-for="([icon, title], i) in views"
        :key="title"
        type="button"
        :aria-pressed="active === i"
        @click="active = i"
      >
        <component :is="icon" :size="16" aria-hidden="true" />{{ title }}
      </button>
    </div>
    <div class="tour">
      <div class="caption">
        <span aria-live="polite">{{ views[active][2] }}</span>
        <a v-if="image" :href="image" target="_blank" rel="noopener"
          >{{ t('查看原图', 'Full image') }}<ExternalLink :size="15"
        /></a>
        <a v-else :href="link('docs/delivery/')"
          >{{ t('导出指南', 'Export guide') }}<ArrowUpRight :size="15"
        /></a>
      </div>
      <div
        v-if="image"
        class="screen"
        :key="image"
        tabindex="0"
        role="region"
        :aria-label="views[active][1]"
      >
        <img
          :src="image"
          loading="lazy"
          :alt="t('铺作本地工作台 · ', 'Puzuo workbench · ') + views[active][1]"
        />
      </div>
      <div v-else class="exports">
        <h3>{{ t('导出格式概览', 'Export formats') }}</h3>
        <div class="formats">
          <div v-for="[icon, title, fmt, desc] in formats" :key="fmt">
            <component :is="icon" :size="28" aria-hidden="true" />
            <strong>{{ title }}</strong><code>{{ fmt }}</code>
            <span>{{ desc }}</span>
          </div>
        </div>
        <a class="more" :href="link('docs/compatibility/')"
          >{{ t('核对格式限制', 'Check format restrictions') }}<ArrowRight :size="16"
        /></a>
      </div>
    </div>
    <div class="actions">
      <a class="more" :href="link('docs/workbench/')"
        >{{ t('工作台介绍', 'Workbench overview') }}<ArrowRight :size="16"
      /></a>
      <a class="more" :href="link('docs/commands/')"
        >{{ t('命令参考', 'CLI reference') }}<ArrowRight :size="16"
      /></a>
    </div>
  </section>
</template>
<style scoped>
.interfaces .switches button,
.caption a {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
}
.tour {
  max-width: 960px;
  margin: 24px auto 28px;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 15px;
  box-shadow: 0 10px 36px #1828580d;
}
.caption {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  background: var(--vp-c-bg-alt);
  border-bottom: 1px solid var(--vp-c-divider);
  font-size: 14px;
  text-align: left;
}
.caption a {
  color: var(--vp-c-brand-1);
  flex: none;
}
.screen,
.exports {
  aspect-ratio: 1.5;
  overflow: auto;
}
.screen {
  display: grid;
  grid-template-rows: minmax(0, 1fr);
  place-items: center;
  background: var(--vp-c-bg-alt);
}
.screen img {
  height: 100%;
  object-fit: contain;
  min-height: 0;
  width: 100%;
}
.exports {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: var(--vp-c-bg-alt);
  padding: 28px;
  gap: 34px;
}
.exports h3 {
  font-size: 22px;
  font-weight: 650;
}
.formats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.formats > div {
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 14px;
  padding: 32px 16px;
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
}
.formats svg,
.formats code {
  color: var(--vp-c-brand-1);
}
.formats span {
  font-size: 14px;
  line-height: 1.7;
  color: var(--vp-c-text-2);
}
@media (max-width: 790px) {
  .interfaces .switches {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-width: 420px;
    margin: auto;
  }
  .interfaces .switches button {
    font-size: 13px;
    padding: 10px 2px;
  }
  .caption {
    flex-wrap: wrap;
    font-size: 13px;
    padding: 12px 14px;
  }
  .exports {
    aspect-ratio: auto;
    padding: 20px 12px;
    gap: 16px;
  }
  .formats {
    grid-template-columns: 1fr;
    width: 100%;
  }
  .formats > div {
    padding: 16px;
    gap: 6px;
  }
  .formats svg {
    width: 21px;
  }
}
@media (max-width: 410px) {
  .interfaces .switches svg {
    display: none;
  }
}
</style>
