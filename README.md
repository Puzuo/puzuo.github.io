<picture>
  <source media="(prefers-color-scheme: dark)" srcset="content/public/brand/white.svg">
  <img src="content/public/brand/black.svg" width="48" alt="Puzuo 铺作">
</picture>

# Puzuo · Website and official documentation

**English** · [简体中文](README.zh-CN.md)

[Puzuo](https://github.com/SolDawn/Puzuo) is an open-source framework for building and training decision models for text and image–text tasks. This repository contains the project homepage, English and Chinese guides, runnable recipe examples and the component catalog.

[Contribute a change](CONTRIBUTING.md) · [Report a documentation issue](https://github.com/Puzuo/puzuo.github.io/issues/new?template=documentation.md) · [Framework issues](https://github.com/SolDawn/Puzuo/issues)

## Find the source

| What you want to change | Where to start |
| --- | --- |
| Homepage and model diagrams | [Home.vue](.vitepress/theme/Home.vue) · [ModelGraph.vue](.vitepress/theme/ModelGraph.vue) |
| Installation, quickstart and model assembly | [Guides](handbook/guides.mjs) |
| Step-by-step tutorials | [Tutorials](handbook/tutorial.mjs) · [Example files](content/public/tutorial/recipes/) |
| Training, evaluation and export | [Operations](handbook/operations.mjs) · [CLI reference](handbook/commands.mjs) |
| Recipe descriptions and component compatibility | [Recipes](handbook/recipes.mjs) · [Support matrix](handbook/compatibility.mjs) |
| Component browser | [Catalog.vue](.vitepress/theme/Catalog.vue) · [Interface snapshots](reference/) |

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

A clearer explanation, a corrected command or a translation is welcome. For example, edit the installation paragraph in [guides.mjs](handbook/guides.mjs). Each `t(Chinese, English)` pair supplies both pages. Edit the source, then check the rendered result.

```bash
npm run build
node tests/links.mjs
node tests/seo.mjs
```

Open a pull request with the page path, what changed and how you checked it. If you only write one language, flag the translation for review. See the [contribution guide](CONTRIBUTING.md) for browser tests and new pages, and the [maintainer notes](MAINTAINING.md) for framework snapshots and deployment.

## License

The website source, documentation and examples are licensed under the [Apache License 2.0](LICENSE). Third-party dependencies and assets retain their respective licenses.
