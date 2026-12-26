<script setup>
import { ArrowRight, ArrowUpRight } from '@lucide/vue'
import { useSite } from './site'
const { t, link } = useSite()
const models = [
  [
    t('文本分类', 'Text classification'),
    t(
      '识别文本的类别、主题或意图，支持单标签和多标签分类。',
      'Identify topics, categories or intent with single-label or multi-label classifiers.',
    ),
    [1, 1, 2],
    'own-data/',
  ],
  [
    t('多任务预测', 'Multi-task prediction'),
    t(
      '多个任务共享一个主干，分别输出类别、概率或连续分数。',
      'Share a backbone across tasks that predict labels, probabilities or continuous scores.',
    ),
    [1, 1, 3],
    'assembly/',
  ],
  [
    t('双塔检索', 'Dual-encoder retrieval'),
    t(
      '分别编码查询和文档，按向量相似度检索相关内容。',
      'Encode queries and documents separately to retrieve relevant items by vector similarity.',
    ),
    [2, 2, 1],
    'networks/',
  ],
  [
    t('候选排序', 'Candidate ranking'),
    t(
      '结合查询和上下文为候选项打分，支持结果排序和最优选项预测。',
      'Score candidates in context to rank search results or select the best option.',
    ),
    [3, 3, 1],
    t('recipes/#匹配与检索', 'recipes/#matching-and-retrieval'),
  ],
  [
    t('图文匹配', 'Image–text matching'),
    t(
      '结合视觉与文本特征，判断图文是否相符，支持跨模态检索。',
      'Combine visual and text features to match images with descriptions or retrieve results across modalities.',
    ),
    [2, 1, 1],
    'vision/',
  ],
  [
    t('自定义网络', 'Custom networks'),
    t(
      '组合 Transformer、Mamba、MoE 等网络块，自定义分支、层数和特征交互方式。',
      'Combine Transformer, Mamba and MoE blocks with custom depth, branches and feature interactions.',
    ),
    [2, 2, 2, 1],
    'networks/',
  ],
]
const x = (i, counts) => 10 + (92 * i) / (counts.length - 1)
const y = (n, count) => 26 + (n - (count + 1) / 2) * 17
function connections(counts) {
  const paths = []
  for (let i = 1; i < counts.length; i++) {
    const a = counts[i - 1],
      b = counts[i],
      left = x(i - 1, counts),
      right = x(i, counts)
    for (let j = 1; j <= Math.max(a, b); j++) {
      const from = y(Math.min(j, a), a)
      const to = y(Math.min(j, b), b)
      paths.push(`M${left} ${from}H${(left + right) / 2}V${to}H${right}`)
    }
  }
  return paths.join(' ')
}
</script>
<template>
  <section class="wrap gallery">
    <div class="section-heading">
      <h2>{{ t('可以构建哪些模型？', 'What can you build?') }}</h2>
      <a class="more" :href="link('docs/recipes/')"
        >{{ t('浏览配方库', 'Browse recipes') }} <ArrowRight :size="16"
      /></a>
    </div>
    <div class="models">
      <article v-for="[name, description, shape, guide] in models" :key="name">
        <svg viewBox="0 0 112 52" width="106" height="49" aria-hidden="true">
          <path :d="connections(shape)" fill="none" stroke="currentColor" stroke-width="1.5" />
          <g v-for="(count, i) in shape" :key="i">
            <rect
              v-for="n in count"
              :key="n"
              :x="x(i, shape) - 8"
              :y="y(n, count) - 5"
              width="16"
              height="10"
              rx="3"
              stroke="currentColor"
              stroke-width="1.5"
              :fill="
                i === 0
                  ? 'var(--vp-c-bg)'
                  : i === shape.length - 1
                    ? 'currentColor'
                    : 'var(--vp-c-brand-soft)'
              "
            />
          </g>
        </svg>
        <h3>
          <a :href="link('docs/' + guide)">{{ name }}<ArrowUpRight :size="15" aria-hidden="true" /></a>
        </h3>
        <p>{{ description }}</p>
      </article>
    </div>
  </section>
</template>
<style scoped>
.gallery {
  padding: 50px 0 64px;
}
.models {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;
}
article {
  position: relative;
  padding: 22px 24px 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
}
h3 a {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}
h3 a::after {
  content: '';
  position: absolute;
  inset: 0;
}
h3 svg {
  flex: none;
  color: var(--vp-c-text-2);
}
article:has(a:hover),
article:focus-within {
  border-color: color-mix(in srgb, var(--vp-c-brand-1) 42%, transparent);
  box-shadow: 0 4px 20px #173e800a;
}
article:hover a,
article:hover h3 svg,
article > svg {
  color: var(--vp-c-brand-1);
}
h3 {
  font-size: 19px;
  font-weight: 650;
  margin: 16px 0 8px;
}
p {
  font-size: 15px;
  line-height: 1.7;
}
@media (max-width: 900px) {
  .models {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 600px) {
  .gallery {
    padding: 34px 0 42px;
  }
  .models {
    grid-template-columns: 1fr;
    gap: 10px;
    margin-top: 20px;
  }
  article {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 6px 12px;
    padding: 14px 18px;
  }
  article > svg {
    grid-column: 2;
    grid-row: 1;
    width: 78px;
    height: 34px;
  }
  h3 {
    grid-row: 1;
    align-self: center;
    font-size: 17px;
    margin: 0;
  }
  p {
    grid-column: 1/-1;
    font-size: 14px;
  }
}
</style>
