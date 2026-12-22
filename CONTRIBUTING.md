# Contributing to the Puzuo docs · 参与铺作文档建设

[English README](README.md) · [中文介绍](README.zh-CN.md) · [维护手册](MAINTAINING.md)

## Pick a change · 选择改动

Fix a typo, improve a translation or add a missing step. You can open a small pull request directly. For a larger rewrite, share the affected page and what the reader should be able to do in a [documentation issue](https://github.com/Puzuo/puzuo.github.io/issues/new?template=documentation.md). Report problems with training, export or the local workbench in the [framework repository](https://github.com/SolDawn/Puzuo/issues).

错字、翻译和缺失的操作步骤都可以直接提交 PR。计划大幅调整文档时，欢迎先在[文档议题](https://github.com/Puzuo/puzuo.github.io/issues/new?template=documentation.md)里说明页面和读者想完成的任务。训练、导出或本地工作台本身的问题请提交到[框架仓库](https://github.com/SolDawn/Puzuo/issues)。

## Edit and preview · 编辑与预览

1. Fork the repository or create a branch. Follow the [local setup](README.md#preview-locally).
   从自己的 Fork 或独立分支开始，按[本地预览](README.zh-CN.md#本地预览)准备环境。
2. Find the relevant source in the README table. Use `t(Chinese, English)` for prose. Keep commands, YAML keys, paths and option names identical across languages unless the example itself is localized.
   从 README 的文件表定位原文。文案使用 `t(中文, 英文)`，命令、YAML 字段、路径和参数名按实际接口书写，避免翻译这些标识。
3. Restart `npm run dev` after editing handbook files. Check the same page in both languages. A translation request in the PR is fine.
   修改手册后重启 `npm run dev`，对照两个语言版本。需要翻译协助时，在 PR 中注明即可。

For a **new page**, follow an existing entry in [guides.mjs](handbook/guides.mjs). Choose a stable slug, give the page a distinct title and write a short first paragraph explaining the task. It also appears in search results. Add the slug to a sidebar group in [scripts/sync.mjs](scripts/sync.mjs) and link it from a related guide with `link('slug')`.

**新增页面**时，可以参考 [guides.mjs](handbook/guides.mjs) 的现有条目。为页面选择稳定的路径名和独立标题，首段说明读者能完成什么任务，这段文字也会成为搜索摘要。在 [scripts/sync.mjs](scripts/sync.mjs) 的 `groups` 中加入路径名，并用 `link('slug')` 从相关指南链接到新页面。

Edit sources in `handbook/`, `scripts/` and `.vitepress/theme/`. The build regenerates `content/docs/`, `content/en/docs/`, page entry files and `.vitepress/generated/`. For framework-derived files, see [snapshot updates](MAINTAINING.md#更新框架快照).

请修改 `handbook/`、`scripts/` 和 `.vitepress/theme/` 中的源文件。构建会重新生成 `content/docs/`、`content/en/docs/`、页面入口和 `.vitepress/generated/`。涉及框架自动生成的内容，请参考[更新框架快照](MAINTAINING.md#更新框架快照)。

## Verify the change · 验证改动

```bash
npm run build
node tests/links.mjs
node tests/seo.mjs
```

With Chromium installed, replace the browser path below to run the full suite. GitHub Actions runs these checks on pull requests.

如已安装 Chromium，替换下方路径即可运行包含浏览器交互的完整测试。提交 PR 后 GitHub Actions 也会执行这些检查。

```bash
CHROME_BIN=/path/to/chromium npm test
```

For a changed example, include the command you tried and any prerequisites you could not check. For a layout change, include a screenshot if useful. Use synthetic data and remove credentials, private paths and identifying information from logs and images.

修改示例时，写下实际运行过的命令和未能验证的前置条件。调整界面时可以附上截图。请使用合成数据，并清理截图或日志中的凭据、私人路径与身份信息。
