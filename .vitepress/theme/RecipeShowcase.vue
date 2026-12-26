<script setup>
import { withBase } from 'vitepress'
import { ChevronRight, FileCode2, Download } from '@lucide/vue'
import Copy from './Copy.vue'
import snippets from '../generated/snippets.json'
import { useSite } from './site'

const { t } = useSite()
const choices = [
  [
    'assembly',
    t('多任务预测', 'Multi-task prediction'),
    t(
      '融合主干最后两层的特征，为不同任务分配独立的预测头。',
      'Mix the last two backbone layers and give each task its own prediction head.',
    ),
  ],
  [
    'dual-tower',
    t('双塔检索', 'Dual-encoder retrieval'),
    t(
      '查询和文档共享投影层，用余弦相似度衡量匹配程度。',
      'Share a projection between queries and documents, then compare vectors with cosine similarity.',
    ),
  ],
  [
    'hybrid',
    t('混合网络', 'Hybrid network'),
    t(
      '堆叠 Transformer、Mamba 和 MoE 层，通过交叉注意力融合上下文。',
      'Stack Transformer, Mamba and MoE layers, then incorporate context through cross-attention.',
    ),
  ],
  [
    'lora',
    t('LoRA 微调', 'LoRA fine-tuning'),
    t(
      '设置 LoRA 的秩、优化器和学习率调度策略。',
      'Keep the base architecture and configure the adapter rank, learning rate and schedule.',
    ),
  ],
]
const current = defineModel({ type: String, required: true })
</script>
<template>
  <section class="wrap recipes" aria-labelledby="recipes-title">
    <h2 id="recipes-title" tabindex="-1">
      {{ t('用 YAML 定义模型结构和训练方式', 'Model architecture and training in YAML') }}
    </h2>
    <p class="intro">
      {{
        t(
          '选择一个示例，查看它如何在基础配方上定义任务头、连接分支或配置微调。下载的 YAML 保留了相对路径，请配合源码仓库中的数据和基础配方使用。',
          'Choose an example to see how it adds heads, branches or tuning options to a base recipe. Use the downloaded YAML with the data and base recipes in the source checkout.',
        )
      }}
    </p>
    <div class="examples">
      <div class="options" role="group" :aria-label="t('选择配方示例', 'Select a recipe')">
        <button
          v-for="[id, title, description] in choices"
          :key="id"
          type="button"
          :aria-pressed="id === current"
          @click="current = id"
        >
          <strong>{{ title }}<ChevronRight :size="17" aria-hidden="true" /></strong>
          <span>{{ description }}</span>
        </button>
      </div>
      <p class="summary">{{ choices.find(([id]) => id === current)[2] }}</p>
      <div class="preview" :key="current">
        <header>
          <FileCode2 :size="18" aria-hidden="true" /><code>{{ current }}/model.yaml</code>
          <Copy :text="snippets[current].text" :aria-label="t('复制 YAML 片段', 'Copy YAML snippet')" />
        </header>
        <div class="snippet" v-html="snippets[current].html"></div>
        <footer>
          <span>{{ t('配置片段', 'Excerpt') }}</span>
          <a
            class="more"
            :href="withBase('/files/recipes/' + current + '/model.yaml')"
            download="model.yaml"
          >
            <Download :size="15" aria-hidden="true" />{{ t('下载配方文件', 'Download YAML') }}
          </a>
        </footer>
      </div>
    </div>
  </section>
</template>
<style scoped>
.recipes {
  border-top: 1px solid var(--vp-c-divider);
  padding: 54px 0 64px;
}
.intro {
  margin: 12px 0 28px;
}
.examples {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3.3fr);
  gap: 4%;
  align-items: start;
}
.summary {
  display: none;
}
.options {
  display: grid;
  gap: 6px;
}
.options button {
  border: 1px solid transparent;
  padding: 12px 16px;
  border-radius: 12px;
  text-align: left;
}
.options button:hover {
  background: var(--vp-c-bg-alt);
}
.options button[aria-pressed='true'] {
  background: var(--vp-c-brand-soft);
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 30%, transparent);
  color: var(--vp-c-brand-1);
}
strong {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 17px;
  font-weight: 640;
  line-height: 1.5;
}
.options button[aria-pressed='false'] svg {
  visibility: hidden;
}
.options span {
  display: block;
  margin-top: 4px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--vp-c-text-2);
}
.preview {
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 5px 18px #14295508;
  display: flex;
  flex-direction: column;
  align-self: stretch;
}
header,
footer {
  display: flex;
  gap: 10px;
  align-items: center;
  min-height: 48px;
  padding: 8px 18px;
  font-size: 13px;
}
header {
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-alt);
}
header svg {
  flex: none;
  color: var(--vp-c-brand-1);
}
header code {
  overflow-wrap: anywhere;
}
footer {
  color: var(--vp-c-text-2);
  justify-content: space-between;
  border-top: 1px solid var(--vp-c-divider);
}
footer .more {
  font-size: 13px;
  gap: 7px;
}
.snippet {
  flex: 1;
}
.snippet :deep(pre) {
  background: transparent !important;
  padding: 18px 22px;
  font-size: 13px;
  line-height: 1.75;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.snippet :deep(code) {
  font: inherit;
  font-family: var(--vp-font-family-mono);
}
.dark .snippet :deep(.shiki),
.dark .snippet :deep(.shiki span) {
  color: var(--shiki-dark) !important;
}
@media (max-width: 960px) {
  .examples {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .options {
    grid-template-columns: 1fr 1fr;
  }
  .options button {
    border-color: var(--vp-c-divider);
  }
  .preview {
    min-width: 0;
  }
}
@media (max-width: 600px) {
  .recipes {
    padding: 36px 0 42px;
  }
  .intro {
    font-size: 15px;
    margin: 12px 0 20px;
  }
  .summary {
    display: block;
    font-size: 14px;
  }
  .options button {
    text-align: center;
    padding: 10px 8px;
  }
  strong {
    font-size: 14px;
    justify-content: center;
  }
  .options svg,
  .options span,
  header svg {
    display: none;
  }
  .snippet :deep(code) {
    white-space: normal;
  }
  .snippet :deep(.line) {
    display: block;
    white-space: pre-wrap;
    padding-left: 6ch;
    text-indent: -6ch;
  }
  .snippet :deep(pre) {
    font-size: 12px;
    padding: 14px;
  }
  header,
  footer {
    padding: 7px 12px;
    font-size: 12px;
    gap: 4px;
  }
}
</style>
