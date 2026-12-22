<picture>
  <source media="(prefers-color-scheme: dark)" srcset="content/public/brand/white.svg">
  <img src="content/public/brand/black.svg" width="48" alt="Puzuo 铺作">
</picture>

# 铺作 · 项目主页与官方文档

[English](README.md) · **简体中文**

[铺作（Puzuo）](https://github.com/SolDawn/Puzuo) 是一个面向文本和图文任务的开源决策模型组装与训练框架。这里维护项目主页、中英文使用文档、可运行的配方示例和组件库。

[参与文档建设](CONTRIBUTING.md) · [反馈文档问题](https://github.com/Puzuo/puzuo.github.io/issues/new?template=documentation.md) · [反馈框架问题](https://github.com/SolDawn/Puzuo/issues)

## 找到要修改的内容

| 想修改的内容 | 对应源文件 |
| --- | --- |
| 首页介绍与模型结构图 | [首页](.vitepress/theme/Home.vue) · [结构图](.vitepress/theme/ModelGraph.vue) |
| 安装、快速开始与模型组装 | [使用指南](handbook/guides.mjs) |
| 分步实战教程 | [教程正文](handbook/tutorial.mjs) · [配套示例](content/public/tutorial/recipes/) |
| 训练、评估与导出 | [操作指南](handbook/operations.mjs) · [命令参考](handbook/commands.mjs) |
| 配方说明与组件兼容性 | [配方库](handbook/recipes.mjs) · [支持矩阵](handbook/compatibility.mjs) |
| 组件浏览器 | [组件页面](.vitepress/theme/Catalog.vue) · [接口快照](reference/) |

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

欢迎补充解释、修正命令或完善翻译。比如，打开[使用指南](handbook/guides.mjs)，找到快速开始里的安装说明。每组 `t(中文, 英文)` 对应两个语言版本。修改源文件后构建站点并检查页面。

```bash
npm run build
node tests/links.mjs
node tests/seo.mjs
```

提交 PR 时写明页面路径、改动原因和验证方式。只熟悉一种语言也可以贡献，在 PR 中注明需要协助翻译即可。新增页面和浏览器测试见[贡献指南](CONTRIBUTING.md)，同步框架内容和部署步骤见[维护手册](MAINTAINING.md)。

## 许可证

官网源码、文档和示例采用 [Apache License 2.0](LICENSE)。第三方依赖和资源遵循各自的许可证。
