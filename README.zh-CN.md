<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="content/public/brand/white.svg">
    <img src="content/public/brand/black.svg" width="56" alt="Puzuo 铺作">
  </picture>
</p>
<h1 align="center">铺作 · 项目主页与官方文档</h1>
<p align="center"><a href="README.md">English</a> · <strong>简体中文</strong></p>
<p align="center">
  <a href="https://github.com/Puzuo/puzuo.github.io/actions/workflows/pages.yml"><img alt="Website CI" src="https://img.shields.io/github/actions/workflow/status/Puzuo/puzuo.github.io/pages.yml?branch=main&style=for-the-badge&label=CI&labelColor=0f172a&color=2ea043"></a>
  <a href="LICENSE"><img alt="Apache 2.0" src="https://img.shields.io/badge/License-Apache%202.0-3e78fa?style=for-the-badge&labelColor=0f172a"></a>
</p>
<p align="center">
  <a href="https://puzuo.github.io/">官网首页</a> ·
  <a href="https://puzuo.github.io/docs/">使用文档</a> ·
  <a href="https://puzuo.github.io/components/">组件库</a> ·
  <a href="https://github.com/SolDawn/Puzuo">框架源码</a>
</p>

**铺作（Puzuo）是一个开源的模型组装与训练框架。** 用 YAML 配方组合主干、网络层和任务头，构建多任务分类、双塔检索和图文匹配模型。这里维护项目主页、中英文使用文档和可搜索的组件库。从模型结构图到可编辑的配方，再到本地训练和导出命令，示例按实际操作顺序展开。

## 从你想完成的任务开始

| 我想… | 推荐入口 |
| --- | --- |
| 训练第一个模型 | [安装与环境检查](https://puzuo.github.io/docs/installation/) · [CPU 快速开始](https://puzuo.github.io/docs/quickstart/) |
| 选择合适的网络结构 | [配方库](https://puzuo.github.io/docs/recipes/) · [兼容性矩阵](https://puzuo.github.io/docs/compatibility/) |
| 接入自己的数据或任务头 | [准备数据集](https://puzuo.github.io/docs/own-data/) · [实现评分头](https://puzuo.github.io/docs/custom-head/) |
| 改进文档 | [贡献指南](CONTRIBUTING.md) · [提交问题](https://github.com/SolDawn/Puzuo/issues/new?template=documentation.yml) |

## 找到要修改的内容

| 想修改的内容 | 对应源文件 |
| --- | --- |
| 首页介绍与模型结构图 | [首页](.vitepress/theme/Home.vue) · [结构图](.vitepress/theme/ModelGraph.vue) |
| 安装、快速开始与模型组装 | [使用指南](handbook/guides.mjs) |
| 分步实战教程 | [教程正文](handbook/tutorial.mjs) · [配套示例](content/public/tutorial/recipes/) |
| 训练、评估与导出 | [操作指南](handbook/operations.mjs) · [命令参考](handbook/commands.mjs) |
| 配方说明与组件兼容性 | [配方库](handbook/recipes.mjs) · [支持矩阵](handbook/compatibility.mjs) |
| 组件库 | [组件页面](.vitepress/theme/Catalog.vue) · [下拉筛选](.vitepress/theme/SelectMenu.vue) · [接口快照](reference/) |

## 本地预览

使用 Node.js 22.13 或更高版本。预览静态站点无需安装 Python、下载模型或准备 GPU。

```bash
git clone https://github.com/Puzuo/puzuo.github.io.git
cd puzuo.github.io
npm ci
npm run dev
```

打开 VitePress 在终端打印的本地地址。以快速开始为例，分别访问 `/docs/quickstart/` 和 `/en/docs/quickstart/` 即可对照两个语言版本。修改 `handbook/` 后重新运行 `npm run dev`，修改 Vue 组件可实时预览。

## 提交第一处修改

以修改安装说明为例，打开[使用指南](handbook/guides.mjs)，找到 `installation`。每组 `t(中文, 英文)` 对应两个语言版本。构建会重新生成 `content/docs/` 和 `content/en/docs/` 中的页面，请直接修改手册源文件。

```bash
npm run build
node tests/links.mjs
node tests/seo.mjs
```

提交 PR 时写明页面路径、改动原因和验证方式。文档问题统一在[框架 Issues](https://github.com/SolDawn/Puzuo/issues/new?template=documentation.yml) 反馈，请附上页面网址和语言。只熟悉一种语言也可以贡献，在 PR 中注明需要协助翻译即可。新增页面和浏览器测试见[贡献指南](CONTRIBUTING.md)，同步框架内容和部署步骤见[维护手册](MAINTAINING.md)。

## 许可证

官网源码、文档和示例采用 [Apache License 2.0](LICENSE)。第三方依赖和资源遵循各自的许可证。
