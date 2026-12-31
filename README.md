<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="content/public/brand/white.svg">
    <img src="content/public/brand/black.svg" width="56" alt="Puzuo 铺作">
  </picture>
</p>
<h1 align="center">Puzuo · Website and documentation</h1>
<p align="center"><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a></p>
<p align="center">
  <a href="https://github.com/Puzuo/puzuo.github.io/actions/workflows/pages.yml"><img alt="Website CI" src="https://img.shields.io/github/actions/workflow/status/Puzuo/puzuo.github.io/pages.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a&color=2ea043"></a>
  <a href="LICENSE"><img alt="Apache 2.0" src="https://img.shields.io/badge/License-Apache%202.0-3e78fa?style=for-the-badge&labelColor=0f172a"></a>
</p>
<p align="center">
  <a href="https://puzuo.github.io/en/">Home</a> ·
  <a href="https://puzuo.github.io/en/docs/">Documentation</a> ·
  <a href="https://puzuo.github.io/en/components/">Components</a> ·
  <a href="https://github.com/SolDawn/Puzuo">Framework</a>
</p>

**Puzuo is an open-source framework for model assembly and training.** Use YAML recipes to connect backbones, layers and task heads for multi-task classification, retrieval and image–text matching. This repository powers the project website, bilingual guides and searchable component catalog. Each example connects a model design to the YAML, data and commands you need to try it locally.

## Start with a task

| I want to… | Open |
| --- | --- |
| Train my first model | [Installation](https://puzuo.github.io/en/docs/installation/) · [CPU quickstart](https://puzuo.github.io/en/docs/quickstart/) |
| Choose a model architecture | [Recipe library](https://puzuo.github.io/en/docs/recipes/) · [Compatibility](https://puzuo.github.io/en/docs/compatibility/) |
| Bring my own data or task head | [Prepare a dataset](https://puzuo.github.io/en/docs/own-data/) · [Write a scoring head](https://puzuo.github.io/en/docs/custom-head/) |
| Improve a guide | [Contribute](CONTRIBUTING.md) · [Report an issue](https://github.com/SolDawn/Puzuo/issues/new?template=documentation.yml) |

## Find the source

| What you want to change | Where to start |
| --- | --- |
| Homepage and model diagrams | [Home.vue](.vitepress/theme/Home.vue) · [ModelGraph.vue](.vitepress/theme/ModelGraph.vue) |
| Installation, quickstart and model assembly | [Guides](handbook/guides.mjs) |
| Step-by-step tutorials | [Tutorials](handbook/tutorial.mjs) · [Example files](content/public/tutorial/recipes/) |
| Training, evaluation and export | [Operations](handbook/operations.mjs) · [CLI reference](handbook/commands.mjs) |
| Recipe descriptions and component compatibility | [Recipes](handbook/recipes.mjs) · [Support matrix](handbook/compatibility.mjs) |
| Component library | [Catalog.vue](.vitepress/theme/Catalog.vue) · [SelectMenu.vue](.vitepress/theme/SelectMenu.vue) · [Interface snapshots](reference/) |

## Preview locally

Use Node.js 22.13 or later. The static site builds without Python, model weights or a GPU.

```bash
git clone https://github.com/Puzuo/puzuo.github.io.git
cd puzuo.github.io
npm ci
npm run dev
```

Open the local URL printed by VitePress. Visit `/docs/quickstart/` and `/en/docs/quickstart/` to compare the two languages. Restart `npm run dev` after editing `handbook/`. Vue components update live.

## Make your first contribution

Edit the installation instructions in [guides.mjs](handbook/guides.mjs), for example. Each `t(Chinese, English)` pair supplies both pages. The build regenerates the pages in `content/docs/` and `content/en/docs/`, so keep your edits in the handbook.

```bash
npm run build
node tests/links.mjs
node tests/seo.mjs
```

Open a pull request with the page path, what changed and how you checked it. For documentation issues, include the URL and language in the [framework issue tracker](https://github.com/SolDawn/Puzuo/issues/new?template=documentation.yml). If you only write one language, flag the translation for review. See the [contribution guide](CONTRIBUTING.md) for browser tests and new pages, and the [maintainer notes](MAINTAINING.md) for framework snapshots and deployment.

## License

The website source, documentation and examples are licensed under the [Apache License 2.0](LICENSE). Third-party dependencies and assets retain their respective licenses.
