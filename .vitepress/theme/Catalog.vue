<script setup>
import { ref, computed, onMounted } from 'vue'
import { Search, ChevronDown } from '@lucide/vue'
import groups from '../../reference/components.json'
import { useSite } from './site'
const { t } = useSite()
const q = ref(''),
  group = ref('')
onMounted(() => {
  const params = new URLSearchParams(location.search)
  q.value = params.get('q') || ''
  group.value = groups.find((g) => g.id === params.get('group'))?.id || ''
})
const results = computed(() =>
  groups
    .filter((g) => !group.value || group.value === g.id)
    .flatMap((g) =>
      g.items
        .filter((r) =>
          [g.id, g.field, g.zh, g.en, r.name, r.description, ...Object.keys(r.parameters), ...r.requires]
            .join(' ')
            .toLowerCase()
            .includes(q.value.trim().toLowerCase()),
        )
        .map((r) => ({ g, r })),
    ),
)
const constraints = (rule) =>
  Object.entries(rule)
    .filter(([k]) => !['type', 'default', 'required'].includes(k))
    .map(([k, v]) => k + ' ' + JSON.stringify(v))
    .join(' · ')
</script>
<template>
  <main class="wrap tool">
    <h1>{{ t('组件浏览器', 'Component browser') }}</h1>
    <p class="intro">
      {{
        t(
          '按名称或类型查找主干、网络层、任务头和损失函数。展开组件，查看可配置参数、输入要求和输出。',
          'Find backbones, layers, task heads and loss functions by name or type. Expand a component to check its parameters, required inputs and outputs.',
        )
      }}
    </p>
    <div class="filters">
      <label
        ><Search :size="18" /><input
          v-model="q"
          type="search"
          :placeholder="t('搜索组件或参数', 'Find a component or parameter')"
          :aria-label="t('搜索组件', 'Search components')"
      /></label>
      <select v-model="group" :aria-label="t('按类型筛选', 'Filter by type')">
        <option value="">{{ t('全部类型', 'All types') }}</option>
        <option v-for="g of groups" :key="g.id" :value="g.id">
          {{ t(g.zh, g.en) }} · {{ g.items.length }}
        </option>
      </select>
      <span role="status">{{ results.length }} {{ t('个组件', 'components') }}</span>
    </div>
    <p v-if="!results.length">
      {{ t('没有匹配项，请更改关键词或类型。', 'No results. Change the keyword or type.') }}
    </p>
    <details v-for="{ g, r } of results" :key="g.id + '/' + r.name" :open="q === r.name">
      <summary>
        <code>{{ r.name }}</code><span>{{ t(g.zh, g.en) }} · {{ g.field }}</span
        ><ChevronDown :size="17" />
      </summary>
      <p>{{ r.description }}</p>
      <p v-if="r.requires.length">
        {{ t('依赖', 'Requires') }}　<code>{{ r.requires.join(', ') }}</code>
      </p>
      <p v-if="r.provides.length">
        {{ t('提供', 'Provides') }}　<code>{{ r.provides.join(', ') }}</code>
      </p>
      <p v-if="r.conflicts.length">
        {{ t('冲突', 'Conflicts') }}　<code>{{ r.conflicts.join(', ') }}</code>
      </p>
      <div class="vp-doc" v-if="Object.keys(r.parameters).length">
        <table>
          <thead>
            <tr>
              <th>{{ t('参数', 'Parameter') }}</th>
              <th>{{ t('类型', 'Type') }}</th>
              <th>{{ t('默认值', 'Default') }}</th>
              <th>{{ t('限制', 'Constraints') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(rule, k) of r.parameters" :key="k">
              <td>
                <code>{{ k }}</code>
              </td>
              <td>{{ rule.type }}</td>
              <td>
                {{
                  'default' in rule
                    ? JSON.stringify(rule.default)
                    : rule.required
                      ? t('必填', 'Required')
                      : '—'
                }}
              </td>
              <td>{{ constraints(rule) || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <code>puzuo components show {{ g.id }}/{{ r.name }} --json</code>
    </details>
  </main>
</template>
