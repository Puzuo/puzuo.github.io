# 铺作文档站维护手册

[贡献指南](CONTRIBUTING.md) · [English](README.md) · [简体中文](README.zh-CN.md)

| 任务 | 快速入口 |
| --- | --- |
| 修改双语文案或新增页面 | [贡献指南](CONTRIBUTING.md) |
| 核对命令、组件、配方或品牌素材 | [更新框架快照](#更新框架快照) |
| 检查生产域名与搜索索引 | [搜索和分享](#搜索和分享) |
| 发布或撤下官网 | [正式上线时](#正式上线时) |

## 构建与发布

官网源码统一存放在 `Puzuo/puzuo.github.io`。构建输出 `dist/` 由 Git 忽略，无需提交生成文件。

推送至 `main`、向 `main` 提交拉取请求或手动运行 Actions 中的 Website 工作流，都会构建中英文页面并检查链接和浏览器交互。仓库私有或变量 `PAGES_ENABLED` 未设为 `true` 时，会跳过产物上传和部署。拉取请求只运行构建和测试。

### 构建依赖

VitePress 1.6.4 默认依赖 Vite 5。当前在 [package.json](package.json) 中为 VitePress 单独指定 Vite 6.4 的修复版本，锁文件同时固定了相应的 esbuild。请用 `npm ci` 按锁文件安装。升级 VitePress 时，先核对其支持的 Vite 版本。若上游已包含修复，可移除对应的 `overrides`，更新锁文件并重新验证开发预览和静态站点。

```bash
npm ci
npm ls vitepress vite esbuild
npm run build
CHROME_BIN=/path/to/chromium npm test
```

最后在本机用 `npm run dev` 打开首页和英文安装指南，确认开发模式下的导航正常。

### 正式上线时

1. 确认官网引用的框架仓库、安装版本和示例均可访问。核对源码、提交历史、`content/public/` 中的下载文件及框架链接。公开仓库后，历史记录也会公开。
2. 确定对外发布后，将仓库设为公开。进入 Settings → Pages，将 Source 设为 GitHub Actions。
3. 在 Settings → Secrets and variables → Actions → Variables 中将仓库变量 `PAGES_ENABLED` 设为 `true`。
4. 在 Actions → Website 选择 `main` 并运行工作流，或推送一次 `main`。构建与测试成功后，GitHub Pages 会发布 `dist/` 到 `https://puzuo.github.io/`。

将变量改回 `false` 可以阻止后续部署。若已有公开站点，还需在 Settings → Pages 中执行 Unpublish site 才能撤下在线版本。

### 搜索和分享

设置 `SITE_ORIGIN` 后，静态构建会生成规范链接、中英文互链、默认语言链接、分享卡片、JSON-LD、`robots.txt` 和 `sitemap.xml`。首页描述项目和软件，内页提供导航路径。文档的首段同时用作搜索摘要。页面主题词由 `.vitepress/seo.ts` 维护。用 `PUZUO_REPO` 可以同时覆盖页面和结构化数据中的框架仓库链接。

本地构建默认添加 `noindex` 并禁止抓取。要在本地检查正式域名下的静态文件，可执行以下命令。它们不会上传文件或向搜索引擎提交网址。

```bash
SITE_ORIGIN=https://puzuo.github.io npm run build
SITE_ORIGIN=https://puzuo.github.io node tests/seo.mjs
```

子路径部署时，给构建和测试传入相同的 `SITE_BASE`，例如 `/puzuo/`。搜索引擎从域名根路径读取 `/robots.txt`，子路径站点需要在域名根目录配置站点地图地址。

## 内容维护

- `.vitepress/theme/` 包含网站组件。两种 Logo 沿用同一条 SVG 路径。
- `handbook/guides.mjs` 和 `handbook/commands.mjs` 分别维护中英文指南与命令参数。`handbook/recipes.mjs` 维护配方分类和用途。`scripts/sync.mjs` 生成文档页面和导航。改动手册后重启开发服务器。请勿编辑被 Git 忽略的自动生成文件。
- `reference/` 和 `content/public/files/` 保存框架接口与示例快照。正常构建无需框架源码或 Python。网站不会读取框架 README 或文档 Markdown。
- 官网提供只读的配方示例和组件说明。编辑配方和训练模型请在本地使用 `puzuo dashboard` 或命令行。

### 官网首页

首页介绍框架定位、模型类型和主要能力。中英文文案和结构示意图在 `.vitepress/theme/` 下的 `Home.vue`、`ModelGallery.vue` 和 `ModelGraph.vue` 中维护。使用 `npm run dev` 可实时预览，修改首页无需运行训练或更新示例数据。首页的 `RecipeShowcase.vue` 展示四段 YAML。构建时 `scripts/sync.mjs` 从 `content/public/files/recipes/` 中提取并高亮片段，下载链接指向对应的完整文件。操作步骤和命令放在文档中。

- `WorkbenchTour.vue` 使用 `content/public/images/` 里的中英文工作台示例图。更新时使用已脱敏的界面，保留相同的文件名。
- `SupportMatrix.vue` 与 `handbook/compatibility.mjs` 分别维护按结构查询的支持矩阵和具体限制。框架调整导出规则、计算图输入或多卡策略时同步核对。未确认的组合保持待验证。
- `content/public/share/` 保存双语链接预览图。首页更改后可用 `CHROME_BIN=/path/to/chromium node scripts/share.mjs http://localhost:5173/` 从运行中的预览重新生成。

### 教程示例

`handbook/tutorial.mjs` 和 `handbook/operations.mjs` 维护离线实战、训练和导出指南。实战教程使用 `content/public/tutorial/recipes/` 里的小模型配方。实战三的评分头来自 `handbook/review_tanh.py`。更新示例后应在新建的离线工作目录中重新验证各步骤，核对参数量、输出字段与检查报告。公开目录只放示例配置和合成记录，训练产物保留在工作目录。

### 更新框架快照

在已安装框架依赖的 Python 环境中使用可信的干净 Git 检出。默认位置为 `../Puzuo`，也可以指定 `PUZUO_DIR`。脚本读取框架的组件声明、命令简介、Schema、已跟踪的配方和品牌素材。框架 Logo 自带系统深色样式，文档站按页面主题切换两份独立 SVG，均保留原来的图形路径。

```bash
python -B scripts/snapshot.py --check
```

仅检查时，若内容不一致，脚本会列出差异文件并以非零状态退出。需要更新时，再生成快照并检查改动。

```bash
python -B scripts/snapshot.py
git status --short
git diff --stat
python -B scripts/snapshot.py --check
npm run build
```

脚本会先校验全部输入，再替换有变化的文件。遇到已下线配方时，请先核对下载链接和手册中的引用。手写的命令参数和支持矩阵需要单独核对。

### 验证

维护脚本有独立的回归测试，仅使用 Python 标准库，无需安装框架。官网工作流在每次构建前自动运行这些测试。

```bash
python3 -B -m unittest discover -s tests -p "test_snapshot.py"
```

构建后运行 `node tests/links.mjs` 检查站内链接和锚点。完整测试需要本机 Chromium，会在回环地址临时启动静态服务器并自动关闭。测试时使用与构建一致的 `SITE_ORIGIN` 和 `SITE_BASE`。

```bash
CHROME_BIN=/path/to/chromium npm test
```
