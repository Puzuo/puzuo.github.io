<script setup>
import { ref } from 'vue'
import { PopoverRoot, PopoverTrigger, PopoverPortal, PopoverContent } from 'reka-ui'
import { ArrowUpRight, ChevronDown, CircleDot, GitPullRequest, Scale } from '@lucide/vue'
import Copy from './Copy.vue'
import { useSite } from './site'

const { t, repo } = useSite()
const clone = 'git clone ' + repo + '.git'
const source = ref(null)
const label = t('更多 GitHub 操作', 'More GitHub actions')
const links = [
  [CircleDot, t('问题反馈', 'Issues'), '/issues'],
  [GitPullRequest, t('贡献指南', 'Contributing'), '/blob/HEAD/CONTRIBUTING.md'],
  [Scale, t('Apache 2.0 许可证', 'Apache 2.0 license'), '/blob/HEAD/LICENSE'],
]
</script>

<template>
  <div class="repo-actions">
    <a
      class="btn repo-link"
      :href="repo"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star on GitHub"
    >
      <span class="vpi-social-github" aria-hidden="true"></span>
      <span><span class="star-on">Star on </span>GitHub</span>
    </a>
    <PopoverRoot>
      <PopoverTrigger class="repo-more" :aria-label="label" :title="label">
        <ChevronDown :size="16" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverPortal>
        <PopoverContent
          class="repo-menu"
          :aria-label="label"
          align="end"
          :side-offset="8"
          :collision-padding="12"
        >
          <a :href="repo" class="repo-name" target="_blank" rel="noopener noreferrer">
            <span class="vpi-social-github" aria-hidden="true"></span>
            {{ repo.split('/').slice(-2).join('/') }} <ArrowUpRight :size="16" />
          </a>
          <div class="repo-clone">
            <textarea
              rows="1"
              ref="source"
              readonly
              :aria-label="t('克隆命令', 'Clone command')"
              :value="clone"
              @click="$event.target.select()"
            />
            <Copy :text="clone" :source="source" />
          </div>
          <a
            v-for="[icon, text, path] in links"
            :key="path"
            :href="repo + path"
            target="_blank"
            rel="noopener noreferrer"
          >
            <component :is="icon" :size="16" />{{ text }}<ArrowUpRight :size="15" />
          </a>
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>

<style>
.repo-actions,
.repo-more,
.repo-menu a,
.repo-clone {
  display: flex;
  align-items: center;
}
.repo-link .vpi-social-github,
.repo-menu .vpi-social-github {
  width: 19px;
  height: 19px;
}
.repo-actions .repo-link {
  padding-inline: 17px 15px;
  border-radius: 9px 0 0 9px;
}
.repo-more {
  align-self: stretch;
  justify-content: center;
  width: 38px;
  border: 1px solid var(--vp-c-divider);
  border-left: none;
  border-radius: 0 9px 9px 0;
}
.repo-more:hover,
.repo-more[data-state='open'],
.repo-menu a:hover {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-brand-1);
}
.repo-more[data-state='open'] svg {
  transform: rotate(180deg);
}
.repo-menu {
  z-index: 50;
  width: min(430px, calc(100vw - 24px));
  max-height: var(--reka-popover-content-available-height);
  overflow: auto;
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  background: var(--vp-c-bg-elv);
  box-shadow: 0 10px 34px #0a1a3821;
}
.repo-menu a {
  gap: 10px;
  min-height: 39px;
  padding: 0 11px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 500;
}
.repo-menu .repo-name {
  font-size: 15px;
  font-weight: 650;
}
.repo-menu a svg:last-child {
  margin-left: auto;
  color: var(--vp-c-text-2);
}
.repo-clone {
  margin: 5px 6px 9px;
  padding: 1px 4px 1px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
}
.repo-clone textarea {
  flex: 1;
  min-width: 0;
  background: transparent;
  color: inherit;
  field-sizing: content;
  resize: none;
  word-break: break-all;
  font: 12px/19px var(--vp-font-family-mono);
  padding: 8px 0;
}
.repo-clone .copy-action {
  position: relative;
}
.repo-clone .copy-action span:not(:empty) {
  position: absolute;
  right: 0;
  bottom: 100%;
  padding: 2px 8px;
  border-radius: 5px;
  background: var(--vp-c-text-1);
  color: var(--vp-c-bg);
  white-space: nowrap;
}
.repo-clone:focus-within {
  border-color: var(--vp-c-brand-1);
}
@media (max-width: 400px), (min-width: 741px) and (max-width: 850px) {
  .star-on {
    display: none;
  }
  .repo-actions .repo-link {
    padding-inline: 10px;
    gap: 6px;
  }
  .repo-more {
    width: 34px;
  }
}
</style>
