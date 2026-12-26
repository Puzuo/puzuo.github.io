<script setup>
import { ref } from 'vue'
import {
  Search,
  FileCode2,
  ArrowDown,
  Layers,
  MessageSquare,
  FileText,
  CheckCircle2,
  ListChecks,
  ChartNoAxesColumn,
} from '@lucide/vue'
import { useSite } from './site'
import Tensor from './Tensor.vue'
const { t } = useSite()
defineEmits(['view-recipe'])
const models = [
  { id: 'assembly', title: t('多任务预测', 'Multi-task') },
  { id: 'dual-tower', title: t('双塔检索', 'Retrieval') },
  { id: 'hybrid', title: t('混合网络', 'Hybrid network') },
]
const mode = ref(0)
const tasks = [
  [CheckCircle2, 'Linear', t('二分类', 'Binary'), t('概率', 'Probability')],
  [ListChecks, 'MLP', t('多分类', 'Multiclass'), t('类别', 'Label')],
  [ChartNoAxesColumn, 'Ordinal', t('有序分类', 'Ordinal'), t('等级', 'Level')],
]
</script>
<template>
  <figure class="architecture" :aria-label="models[mode].title">
    <div class="switches" role="group" :aria-label="t('切换模型结构', 'Switch architecture')">
      <button
        v-for="(model, i) in models"
        :key="model.id"
        type="button"
        @click="mode = i"
        :aria-pressed="mode === i"
      >
        {{ model.title }}
      </button>
    </div>
    <div class="scene" aria-live="polite">
      <div v-if="mode === 0" class="review">
        <div class="input-node"><FileText :size="17" />{{ t('文本输入', 'Text input') }}</div>
        <div class="backbone">
          <Tensor />
          <div>
            <strong>Qwen3 <span>LoRA</span></strong>
            <small>{{ t('共享主干 · 注意力池化', 'Shared · Attention pooling') }}</small>
          </div>
        </div>
        <div class="branches">
          <div class="branch" v-for="[icon, name, title, output] in tasks" :key="name">
            <div class="head-node">
              <component :is="icon" :size="21" :stroke-width="1.7" />
              <strong>{{ name }}</strong>
            </div>
            <div class="output-label">
              {{ title }}<small>{{ output }}</small>
            </div>
          </div>
        </div>
      </div>
      <div v-else-if="mode === 1" class="retrieval">
        <div class="towers">
          <div
            v-for="[symbol, caption] in [
              [Search, t('查询', 'Query')],
              [FileText, t('候选文档', 'Document')],
            ]"
            :key="caption"
          >
            <div class="input-node"><component :is="symbol" :size="16" />{{ caption }}</div>
            <div class="backbone">
              <strong>Qwen3</strong><small>{{ t('共享投影层', 'Shared projection') }}</small>
            </div>
            <div class="vector">
              <i
                v-for="n in 9"
                :key="n"
                :style="{ opacity: 0.2 + ((n * (symbol === Search ? 5 : 7)) % 11) / 14 }"
              ></i>
            </div>
          </div>
        </div>
        <div class="head-node">{{ t('余弦相似度 → 匹配分数', 'Cosine similarity → Match score') }}</div>
      </div>
      <div v-else class="hybrid">
        <div class="paths">
          <div>
            <div class="input-node"><FileText :size="16" />{{ t('文本嵌入', 'Text embeddings') }}</div>
            <div class="stack">
              <span
                v-for="[name, n] in [
                  ['Transformer', 4],
                  ['Mamba', 2],
                  ['MoE', 4],
                ]"
                :key="name"
                ><Layers :size="16" />{{ name }} <b>× {{ n }}</b></span
              >
            </div>
          </div>
          <div>
            <div class="input-node">
              <MessageSquare :size="16" />{{ t('问题嵌入', 'Question embeddings') }}
            </div>
            <div class="memory">{{ t('共享投影层', 'Shared projection') }}</div>
          </div>
        </div>
        <div class="head-node">Cross-Attention</div>
        <strong class="result">{{ t('池化 → MLP 评分', 'Pooling → MLP scores') }}</strong>
      </div>
    </div>
    <figcaption>
      <a href="#recipes-title" @click="$emit('view-recipe', models[mode].id)">
        <FileCode2 :size="15" aria-hidden="true" />
        <code>{{ models[mode].id }}/model.yaml</code>
        <span>{{ t('查看配方', 'View recipe') }}</span>
        <ArrowDown :size="14" aria-hidden="true" />
      </a>
    </figcaption>
  </figure>
</template>

<style scoped>
.architecture {
  --wire: #84a8e9;
  --surface: var(--vp-c-bg);
  --edge: #ceddf7;
  isolation: isolate;
  position: relative;
  font-size: 14px;
  padding: 0 8px;
  min-width: 0;
  text-align: center;
}
.dark .architecture {
  --wire: #496ead;
  --edge: #334464;
  --surface: #191e29;
}
.architecture::before {
  position: absolute;
  inset: -16px -3%;
  content: '';
  z-index: -1;
  --line: color-mix(in srgb, var(--wire) 17%, transparent);
  background:
    linear-gradient(to right, var(--line) 1px, transparent 1px) center / 26px 26px,
    linear-gradient(to bottom, var(--line) 1px, transparent 1px) center / 26px 26px,
    radial-gradient(ellipse, var(--vp-c-brand-soft), transparent 72%);
  mask-image: radial-gradient(ellipse closest-side, black 38%, transparent 118%);
}
.architecture .switches {
  background: var(--surface);
  box-shadow: 0 4px 15px #14295508;
}
.architecture .switches button[aria-pressed='true'] {
  background: var(--vp-c-brand-soft);
  box-shadow: none;
}
figcaption a {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--vp-c-brand-1);
}
figcaption code {
  font-size: 12px;
  color: var(--vp-c-text-2);
  margin-right: 6px;
}
figcaption a:hover span {
  text-decoration: underline;
  text-underline-offset: 4px;
}
figcaption {
  margin-top: 14px;
}
.input-node,
.backbone,
.head-node {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: auto;
  width: fit-content;
  border-radius: 12px;
  background: var(--surface);
  border: 1px solid var(--edge);
  box-shadow:
    0 5px 15px #1637690a,
    0 2px 3px #16376908;
}
.input-node {
  position: relative;
  padding: 9px 18px;
  font-weight: 550;
}
.input-node svg,
.head-node svg {
  color: var(--vp-c-brand-1);
}
.input-node::after,
.backbone::after,
.branch::before,
.branch::after {
  content: '';
  position: absolute;
  left: 50%;
  width: 1.5px;
  transform: translateX(-50%);
  background: var(--wire);
}
.input-node::after {
  height: 26px;
  top: 100%;
}
.backbone {
  margin-top: 25px;
  padding: 12px 28px 12px 12px;
  position: relative;
  text-align: left;
  gap: 0;
  background: linear-gradient(125deg, var(--surface), var(--vp-c-brand-soft));
  border-color: var(--wire);
  box-shadow: 0 9px 26px #2f62d917;
}
.backbone .tensor {
  width: 120px;
  margin: -6px -4px -6px -8px;
}
.backbone strong {
  font-size: 21px;
  display: flex;
  gap: 10px;
  align-items: center;
  letter-spacing: -0.03em;
}
.backbone strong span {
  font: 600 12px/22px var(--vp-font-family-mono);
  letter-spacing: 0;
  color: #fff;
  background: var(--vp-c-brand-3);
  padding-inline: 7px;
  border-radius: 5px;
}
.architecture small {
  font-size: 13px;
  line-height: 1.5;
  display: block;
  color: var(--vp-c-text-2);
  margin-top: 4px;
}
.backbone::after {
  top: 100%;
  height: 25px;
}
.branches {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  margin-top: 24px;
}
.branches::before {
  content: '';
  position: absolute;
  left: calc(100% / 6);
  right: calc(100% / 6);
  top: 0;
  height: 26px;
  border: 1.5px solid var(--wire);
  border-bottom: 0;
  border-radius: 12px 12px 0 0;
}
.branch {
  position: relative;
  padding-top: 26px;
}
.branch:nth-child(2)::before {
  top: 0;
  height: 26px;
}
.branch::after {
  height: 12px;
  top: 80px;
}
.head-node {
  width: 88%;
  gap: 8px;
  height: 54px;
  font-size: 16px;
}
.branch .output-label {
  padding-top: 18px;
  font-weight: 600;
  line-height: 1.6;
}
.branch small {
  font-weight: 400;
  margin: 0;
}
@media (max-width: 1030px) {
  .architecture {
    padding-inline: 0;
  }
  .head-node {
    font-size: 14px;
    gap: 5px;
    width: 93%;
  }
}
@media (max-width: 900px) {
  .head-node {
    height: 64px;
    flex-direction: column;
    gap: 1px;
    font-size: 13px;
  }
  .branch::after {
    top: 90px;
  }
  .backbone .tensor {
    width: 96px;
  }
  .backbone {
    padding-right: 16px;
  }
  .architecture {
    font-size: 13px;
  }
  .architecture small {
    font-size: 12px;
  }
}
@media (max-width: 740px) {
  .architecture {
    width: min(100%, 480px);
    margin: auto;
    padding: 10px 0 16px;
  }
}
@media (max-width: 355px) {
  .backbone .tensor {
    width: 80px;
  }
  .backbone {
    padding: 12px 10px;
  }
  .branch .output-label {
    font-size: 12px;
  }
}
.scene {
  display: grid;
  align-items: center;
  min-height: 342px;
  margin-top: 16px;
}
.scene > div {
  min-width: 0;
}
.towers,
.paths {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  position: relative;
  padding-bottom: 26px;
}
.towers::after,
.paths::after {
  content: '';
  position: absolute;
  left: 25%;
  right: 25%;
  bottom: 0;
  height: 26px;
  border: 1.5px solid var(--wire);
  border-top: none;
  border-radius: 0 0 12px 12px;
}
.towers .backbone {
  padding: 12px 18px;
  display: block;
  text-align: center;
}
.towers strong {
  justify-content: center;
  font-size: 18px;
}
.vector {
  display: flex;
  justify-content: center;
  gap: 3px;
  margin-top: 24px;
}
.vector i {
  background: var(--vp-c-brand-1);
  width: 9px;
  height: 20px;
  border-radius: 2px;
}
.scene :is(.retrieval, .hybrid) .head-node {
  margin-top: 22px;
  width: max-content;
  max-width: 100%;
  padding: 0 22px;
  height: 44px;
  position: relative;
  color: var(--vp-c-brand-1);
  font-weight: 600;
}
.scene :is(.retrieval, .hybrid) .head-node::before,
.result::before {
  content: '';
  position: absolute;
  left: 50%;
  bottom: 100%;
  width: 1.5px;
  height: 23px;
  background: var(--wire);
}
.paths .input-node {
  padding-inline: 10px;
}
.stack,
.memory {
  position: relative;
  margin: 25px auto 0;
  border-radius: 10px;
  border: 1px solid var(--wire);
  background: var(--surface);
  width: 90%;
  max-width: 216px;
  padding: 4px 12px;
}
.stack span {
  display: flex;
  align-items: center;
  gap: 8px;
  line-height: 32px;
  font-weight: 550;
}
.stack span + span {
  border-top: 1px solid var(--vp-c-divider);
}
.stack svg,
.stack b {
  color: var(--vp-c-brand-1);
}
.stack b {
  margin-left: auto;
}
.paths > div {
  position: relative;
}
.memory {
  padding: 10px;
  margin-top: 54px;
}
.paths > div:last-child .input-node::after {
  display: none;
}
.paths > div:last-child::before {
  transform: translateX(-50%);
  content: '';
  position: absolute;
  top: 26px;
  bottom: 0;
  left: 50%;
  width: 1.5px;
  background: var(--wire);
}
.result {
  position: relative;
  margin-top: 24px;
  display: block;
}
@media (max-width: 1000px) {
  .stack {
    padding: 4px 8px;
  }
  .stack svg {
    display: none;
  }
  .paths .input-node {
    padding: 7px 3px;
    font-size: 12px;
    gap: 3px;
    min-height: 45px;
  }
  .architecture .switches button {
    padding-inline: 7px;
  }
  .towers .backbone {
    padding: 10px;
  }
}
@media (max-width: 450px) {
  .paths .input-node svg {
    display: none;
  }
  .stack span {
    font-size: 12px;
    gap: 2px;
  }
  .stack b {
    white-space: nowrap;
  }
  .towers .input-node {
    padding-inline: 10px;
    gap: 6px;
  }
  .vector i {
    width: 7px;
  }
}
</style>
