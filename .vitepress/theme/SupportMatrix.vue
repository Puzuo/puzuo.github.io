<script setup>
import { ref } from 'vue'
import { ArrowRight, Check, Minus, Diamond, HelpCircle } from '@lucide/vue'
import { useSite } from './site'
const { t, link } = useSite()
const columns = [
  'LoRA',
  t('全参数', 'Full tuning'),
  t('多卡', 'Multi-GPU'),
  t('原生导出', 'Native'),
  'HF / ONNX',
]
const states = {
  yes: [Check, t('支持', 'Supported')],
  depends: [Diamond, t('有条件', 'Conditional')],
  no: [Minus, t('不支持', 'Unsupported')],
  unknown: [HelpCircle, t('待验证', 'Unverified')],
}
const rows = [
  [
    t('单路文本分类', 'Text classifier'),
    ['yes', 'yes', 'depends', 'yes', 'depends'],
    t(
      'HF / ONNX 需要满足下方的主干、读出和任务头限制。多卡策略取决于训练方式和设备。',
      'HF and ONNX require the backbone, readout and head listed below. Multi-GPU strategies depend on tuning method and devices.',
    ),
    'delivery',
  ],
  [
    t('多任务多头', 'Multi-head tasks'),
    ['yes', 'yes', 'depends', 'yes', 'no'],
    t(
      '多个任务使用不同的头或融合多个主干层时，保留原生包。多卡时使用固定任务权重。',
      'Use native export for separate task heads or layer fusion. Keep task weights fixed for distributed training.',
    ),
    'assembly',
  ],
  [
    t('双塔检索', 'Dual encoder'),
    ['depends', 'depends', 'depends', 'yes', 'no'],
    t(
      '这里指两路共享主干的检索图。微调作用于 main 主干。对比学习的负样本取决于批次组成，切换多卡后需检查采样方式。',
      'For a shared dual encoder, tuning applies to the main backbone. Check the batch sampler when changing GPU count because contrastive negatives depend on batch composition.',
    ),
    'networks',
  ],
  [
    t('混合网络¹', 'Hybrid stack¹'),
    ['no', 'no', 'unknown', 'yes', 'no'],
    t(
      'hybrid 配方的两路输入只取词嵌入，跳过主干编码层。主干必须冻结，堆叠的网络块、投影和预测头仍可训练。',
      'The hybrid recipe bypasses backbone layers with embedding-only inputs. Freeze the backbone and train the stacked blocks, projections and task head.',
    ),
    'networks',
  ],
  [
    t('跨模型交互', 'Cross-model'),
    ['depends', 'depends', 'unknown', 'yes', 'no'],
    t(
      '仅调整主干 main。辅助编码器保持冻结，还需核对分词器的词元 ID 是否一致。',
      'Only the main backbone is tunable. Auxiliary encoders stay frozen and must share compatible tokenizer IDs.',
    ),
    'networks',
  ],
  [
    t('图文匹配', 'Image–text'),
    ['depends', 'depends', 'unknown', 'yes', 'no'],
    t(
      '视觉塔冻结。原生 Qwen3.5 图文模型的 LoRA 作用于语言侧。全参数一列仅指可训练的文本主干，需按编码方式检查。',
      'The vision tower stays frozen. Native Qwen3.5 applies LoRA to the language side. Full tuning refers only to an eligible text backbone and depends on the encoding mode.',
    ),
    'vision',
  ],
]
const selected = ref(0)
</script>
<template>
  <div class="matrix">
    <div class="legend">
      <span v-for="([icon, name], key) in states" :key="key"
        ><component :is="icon" :class="key" :size="17" aria-hidden="true" />{{ name }}</span
      >
    </div>
    <table>
      <thead>
        <tr>
          <th scope="col">{{ t('模型结构', 'Architecture') }}</th>
          <th v-for="col in columns" scope="col" :key="col">{{ col }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="([title, flags], index) in rows" :key="title" :class="{ chosen: selected === index }">
          <th scope="row">
            <button type="button" :aria-pressed="index === selected" @click="selected = index">
              {{ title }}
            </button>
          </th>
          <td v-for="(state, i) in flags" :key="i" :title="columns[i] + ' · ' + states[state][1]">
            <component
              :is="states[state][0]"
              :class="state"
              :size="18"
              role="img"
              :aria-label="states[state][1]"
            />
          </td>
        </tr>
      </tbody>
    </table>
    <div class="notes" aria-live="polite">
      <strong>{{ rows[selected][0] }}</strong>
      <div>{{ rows[selected][2] }}</div>
      <a :href="link('docs/' + rows[selected][3] + '/')"
        >{{ t('相关指南', 'Related guide') }}<ArrowRight :size="14"
      /></a>
    </div>
  </div>
</template>
<style scoped>
.matrix {
  margin: 16px 0 24px;
  font-size: 14px;
}
.legend,
.legend span,
.notes a {
  display: flex;
  align-items: center;
  gap: 5px;
}
.legend {
  flex-wrap: wrap;
  gap: 8px 16px;
  font-size: 13px;
}
.yes {
  color: var(--vp-c-green-1);
  stroke-width: 3;
}
.depends {
  color: var(--vp-c-brand-1);
  fill: var(--vp-c-brand-soft);
}
.no,
.unknown {
  color: var(--vp-c-text-2);
}
.no {
  stroke-width: 3;
}
.matrix table {
  display: table;
  table-layout: fixed;
  width: 100%;
  margin: 14px 0 12px;
}
.matrix td,
.matrix th {
  padding: 10px 3px;
  text-align: center;
  line-height: 1.4;
  font-size: 13px;
  background: transparent;
  overflow-wrap: anywhere;
}
.matrix th:first-child {
  width: 26%;
  text-align: left;
  padding-left: 10px;
}
.matrix th button {
  font: inherit;
  color: var(--vp-c-brand-1);
  text-align: left;
}
.matrix th button:hover {
  text-decoration: underline;
}
.matrix tr.chosen {
  background: var(--vp-c-brand-soft);
}
td svg {
  margin: auto;
  display: block;
}
.notes {
  background: var(--vp-c-bg-soft);
  border-radius: 10px;
  padding: 14px 18px;
  line-height: 1.65;
}
.notes div {
  margin: 4px 0 8px;
}
.notes a {
  width: fit-content;
}
@media (max-width: 540px) {
  .matrix th:first-child {
    width: 25%;
    padding-left: 4px;
  }
  .matrix td,
  .matrix th {
    font-size: 11px;
    padding: 9px 2px;
  }
  .matrix :is(th, td) svg {
    width: 16px;
  }
  .legend {
    font-size: 12px;
  }
}
</style>
