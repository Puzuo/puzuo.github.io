<script setup>
import { ArrowUpRight, FileCheck2, ListOrdered, Search, Images, Network } from '@lucide/vue'
import { useSite } from './site'
const { t, link } = useSite()
const scenarios = [
  [
    FileCheck2,
    t('材料审核', 'Document review'),
    t('用决策模型判断哪些申请需要人工复核', 'Use a decision model to flag applications for review'),
    t('复核概率', 'Review probability'),
    'own-data',
  ],
  [
    ListOrdered,
    t('工单分派', 'Ticket routing'),
    t('从同一份工单预测处理部门和紧急程度', 'Assign a team and a priority to each incoming ticket'),
    t('部门与优先级', 'Team and priority'),
    'tutorial',
  ],
  [
    Search,
    t('知识库检索', 'Knowledge search'),
    t('在候选文档中查找与问题最相关的段落', 'Rank candidate passages by relevance to a question'),
    t('相似度排序', 'Ranked passages'),
    'networks',
  ],
  [
    Images,
    t('商品图文匹配', 'Product matching'),
    t('判断商品图片与文字描述是否相符', 'Check that product photos match their descriptions'),
    t('匹配分数', 'Match score'),
    'vision',
  ],
  [
    Network,
    t('网络结构研究', 'Architecture research'),
    t(
      '在相同任务上比较不同的网络块和融合方式',
      'Compare blocks and feature fusion methods on the same task',
    ),
    t('分任务指标', 'Per-task metrics'),
    'assembly',
  ],
]
</script>
<template>
  <section class="wrap scenarios">
    <h2>{{ t('典型应用场景', 'Use cases') }}</h2>
    <p>
      {{
        t(
          '内置配方覆盖分类、评分、排序、检索与图文匹配。开放式对话和文章续写需要另外实现生成与训练逻辑。',
          'Built-in recipes cover classification, scoring, ranking, retrieval and image–text matching. Open-ended chat and text completion require additional generation and training logic.',
        )
      }}
    </p>
    <a
      v-for="[icon, title, description, output, path] in scenarios"
      :key="path"
      :href="link('docs/' + path + '/')"
    >
      <strong><component :is="icon" :size="20" aria-hidden="true" />{{ title }}</strong>
      <span>{{ description }}</span>
      <span class="out">{{ output }}</span><ArrowUpRight :size="17" aria-hidden="true" />
    </a>
  </section>
</template>
<style scoped>
.scenarios {
  border-top: 1px solid var(--vp-c-divider);
  padding: 56px 0 70px;
}
.scenarios p {
  margin: 12px 0 24px;
}
.scenarios a {
  display: grid;
  grid-template-columns: 24% 1fr 20% auto;
  gap: 16px;
  align-items: center;
  border-bottom: 1px solid var(--vp-c-divider);
  padding: 20px 8px;
  font-size: 15px;
  color: var(--vp-c-text-2);
}
strong {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 17px;
  font-weight: 620;
  color: var(--vp-c-text-1);
}
strong svg {
  flex: none;
  color: var(--vp-c-brand-1);
}
.out {
  justify-self: end;
  font-size: 14px;
}
a:hover strong,
a:hover > svg {
  color: var(--vp-c-brand-1);
}
a:hover {
  background: var(--vp-c-bg-alt);
}
@media (max-width: 900px) {
  .scenarios a {
    grid-template-columns: 1fr auto auto;
    gap: 8px 10px;
    padding: 18px 0;
  }
  .scenarios a > span:first-of-type {
    grid-column: 1/-1;
    grid-row: 2;
  }
  strong {
    font-size: 16px;
    gap: 9px;
  }
  .out {
    font-size: 13px;
  }
}
@media (max-width: 600px) {
  .scenarios {
    padding: 38px 0;
  }
  .scenarios p {
    margin-bottom: 10px;
  }
  .scenarios a {
    grid-template-columns: 1fr auto;
    font-size: 14px;
  }
  .out {
    grid-row: 3;
    justify-self: start;
    color: var(--vp-c-brand-1);
  }
}
</style>
