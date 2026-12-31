# Maintaining the Puzuo website · 铺作官网维护手册

[Contributing](CONTRIBUTING.md) · [English README](README.md) · [简体中文](README.zh-CN.md)

| Task · 任务 | Entry · 入口 |
| --- | --- |
| Edit bilingual prose or add a page · 修改双语文案或新增页面 | [Contributing](CONTRIBUTING.md) |
| Update framework snapshots · 更新框架快照 | [Updating framework snapshots](#updating-framework-snapshots) |
| Check production domain and search indexing · 检查生产域名与搜索索引 | [Search and sharing](#search-and-sharing) |
| Deploy the site · 部署官网 | [Deployment](#deployment) |

<a id="deployment"></a>

## Deployment · 部署

The site source lives in `Puzuo/puzuo.github.io`. Build output goes to `dist/`, which Git ignores; do not commit generated files.

Pushes to `main`, pull requests targeting `main` and manual runs of the Website workflow build both languages, check links and run the browser tests. Pull requests only build and test. On the canonical repository, a successful push to `main` uploads `dist/` and publishes it to `https://puzuo.github.io/` through GitHub Pages. Enable Settings → Pages → Source: GitHub Actions once when the repository is created. Forks and other repositories run the build without deploying.

官网源码统一存放在 `Puzuo/puzuo.github.io`。构建输出 `dist/` 由 Git 忽略，无需提交生成文件。

推送至 `main`、向 `main` 提交拉取请求或手动运行 Actions 中的 Website 工作流，都会构建中英文页面、检查链接并运行浏览器测试。拉取请求只构建和测试。在 `Puzuo/puzuo.github.io` 仓库中，`main` 上的构建与测试通过后，工作流会发布 `dist/` 到 `https://puzuo.github.io/`。仓库首次创建时，在 Settings → Pages 中将 Source 设为 GitHub Actions。Fork 和其他仓库只运行构建，不会部署。

### Build dependencies · 构建依赖

VitePress 1.6.4 defaults to Vite 5. [package.json](package.json) pins Vite 6.4 for VitePress through an override, and the lock file fixes the matching esbuild. Install from the lock file with `npm ci`. When upgrading VitePress, check which Vite versions it supports. If the upstream release already includes the fix, remove the override, update the lock file and verify both the dev preview and the static build.

VitePress 1.6.4 默认依赖 Vite 5。当前在 [package.json](package.json) 中为 VitePress 单独指定 Vite 6.4 的修复版本，锁文件同时固定了相应的 esbuild。请用 `npm ci` 按锁文件安装。升级 VitePress 时，先核对其支持的 Vite 版本。若上游已包含修复，可移除对应的 `overrides`，更新锁文件并重新验证开发预览和静态站点。

```bash
npm ci
npm ls vitepress vite esbuild
npm run build
CHROME_BIN=/path/to/chromium npm test
```

Open the home page and the English installation guide with `npm run dev` to confirm navigation in development mode.

最后在本机用 `npm run dev` 打开首页和英文安装指南，确认开发模式下的导航正常。

<a id="search-and-sharing"></a>

## Search and sharing · 搜索和分享

With `SITE_ORIGIN` set, the static build writes canonical links, language alternates, the default-language link, share cards, JSON-LD, `robots.txt` and `sitemap.xml`. The home page describes the project and software; inner pages add navigation trails. The first paragraph of a docs page doubles as its search description. Page keywords live in `.vitepress/seo.ts`. `PUZUO_REPO` overrides the framework repository link in both pages and structured data.

设置 `SITE_ORIGIN` 后，静态构建会生成规范链接、中英文互链、默认语言链接、分享卡片、JSON-LD、`robots.txt` 和 `sitemap.xml`。首页描述项目和软件，内页提供导航路径。文档的首段同时用作搜索摘要。页面主题词由 `.vitepress/seo.ts` 维护。用 `PUZUO_REPO` 可以同时覆盖页面和结构化数据中的框架仓库链接。

A local build adds `noindex` and blocks crawling. To check the static files under the production domain without uploading them, run:

本地构建默认添加 `noindex` 并禁止抓取。要在本地检查正式域名下的静态文件，可执行以下命令。它们不会上传文件或向搜索引擎提交网址。

```bash
SITE_ORIGIN=https://puzuo.github.io npm run build
SITE_ORIGIN=https://puzuo.github.io node tests/seo.mjs
```

For a subpath deployment, pass the same `SITE_BASE`, for example `/puzuo/`, to the build and tests. Search engines read `/robots.txt` from the domain root, so a subpath site needs a sitemap reference at the domain root.

子路径部署时，给构建和测试传入相同的 `SITE_BASE`，例如 `/puzuo/`。搜索引擎从域名根路径读取 `/robots.txt`，子路径站点需要在域名根目录配置站点地图地址。

## Content maintenance · 内容维护

- `.vitepress/theme/` holds the site components. Both logo variants share one SVG path.
- `handbook/guides.mjs` and `handbook/commands.mjs` hold the bilingual guides and CLI arguments. `handbook/recipes.mjs` holds recipe groups and purposes. `scripts/sync.mjs` generates the documentation pages and navigation. Restart the dev server after editing handbook files. Do not edit the generated files ignored by Git.
- `reference/` and `content/public/files/` hold snapshots of framework interfaces and examples. Normal builds need neither the framework checkout nor Python. The site does not read the framework README or documentation Markdown. Component descriptions come from framework docstrings; their Chinese translations live in `reference/descriptions.zh.json`, and `tests/links.mjs` checks that every current description has an entry.
- The site offers read-only recipe samples and component descriptions. Use `puzuo dashboard` or the command line locally to edit recipes and train models.

- `.vitepress/theme/` 包含网站组件。两种 Logo 沿用同一条 SVG 路径。
- `handbook/guides.mjs` 和 `handbook/commands.mjs` 分别维护中英文指南与命令参数。`handbook/recipes.mjs` 维护配方分类和用途。`scripts/sync.mjs` 生成文档页面和导航。改动手册后重启开发服务器。请勿编辑被 Git 忽略的自动生成文件。
- `reference/` 和 `content/public/files/` 保存框架接口与示例快照。正常构建无需框架源码或 Python。网站不会读取框架 README 或文档 Markdown。组件简介来自框架 docstring，中文翻译保存在 `reference/descriptions.zh.json`，`tests/links.mjs` 会检查每条当前简介都有对应条目。
- 官网提供只读的配方示例和组件说明。编辑配方和训练模型请在本地使用 `puzuo dashboard` 或命令行。

### Home page · 官网首页

The home page introduces the framework, model types and core capabilities. Bilingual copy and diagrams live in `.vitepress/theme/Home.vue`, `ModelGallery.vue` and `ModelGraph.vue`. `npm run dev` previews changes live; editing the home page never runs training or updates sample data. `RecipeShowcase.vue` shows four YAML snippets, which `scripts/sync.mjs` extracts and highlights from `content/public/files/recipes/`; download links point to the full files. Keep step-by-step instructions in the documentation.

首页介绍框架定位、模型类型和主要能力。中英文文案和结构示意图在 `.vitepress/theme/` 下的 `Home.vue`、`ModelGallery.vue` 和 `ModelGraph.vue` 中维护。使用 `npm run dev` 可实时预览，修改首页无需运行训练或更新示例数据。首页的 `RecipeShowcase.vue` 展示四段 YAML。构建时 `scripts/sync.mjs` 从 `content/public/files/recipes/` 中提取并高亮片段，下载链接指向对应的完整文件。操作步骤和命令放在文档中。

- `WorkbenchTour.vue` uses the bilingual workbench screenshots in `content/public/images/`. When updating them, use a redacted interface and keep the same filenames.
- `SupportMatrix.vue` and `handbook/compatibility.mjs` hold the queryable support matrix and the specific limits. Update them together when export rules, graph inputs or multi-GPU strategies change. Leave unconfirmed combinations marked as unverified.
- `content/public/share/` holds the bilingual link preview cards. After home page changes, regenerate them from a running preview with `CHROME_BIN=/path/to/chromium node scripts/share.mjs http://localhost:5173/`.

- `WorkbenchTour.vue` 使用 `content/public/images/` 里的中英文工作台示例图。更新时使用已脱敏的界面，保留相同的文件名。
- `SupportMatrix.vue` 与 `handbook/compatibility.mjs` 分别维护按结构查询的支持矩阵和具体限制。框架调整导出规则、计算图输入或多卡策略时同步核对。未确认的组合保持待验证。
- `content/public/share/` 保存双语链接预览图。首页更改后可用 `CHROME_BIN=/path/to/chromium node scripts/share.mjs http://localhost:5173/` 从运行中的预览重新生成。

### Tutorial examples · 教程示例

`handbook/tutorial.mjs` and `handbook/operations.mjs` hold the offline labs and the training and export guides. The labs use the small recipes in `content/public/tutorial/recipes/`. The third lab's scoring head comes from `handbook/review_tanh.py`. After changing an example, re-run each step in a fresh offline workspace and check the parameter counts, output fields and reports. Keep only sample configs and synthetic records in the public directory; training outputs stay in the workspace.

`handbook/tutorial.mjs` 和 `handbook/operations.mjs` 维护离线实战、训练和导出指南。实战教程使用 `content/public/tutorial/recipes/` 里的小模型配方。实战三的评分头来自 `handbook/review_tanh.py`。更新示例后应在新建的离线工作目录中重新验证各步骤，核对参数量、输出字段与检查报告。公开目录只放示例配置和合成记录，训练产物保留在工作目录。

<a id="updating-framework-snapshots"></a>

### Updating framework snapshots · 更新框架快照

Run this in a Python environment with the framework dependencies and a trusted clean Git checkout. The default location is `../Puzuo`; set `PUZUO_DIR` to override it. The script reads the framework's component declarations, command summaries, schemas, tracked recipes and brand assets. The framework logo carries its own dark-mode styles, so the site switches between two separate SVGs per theme while keeping the same path.

在已安装框架依赖的 Python 环境中使用可信的干净 Git 检出。默认位置为 `../Puzuo`，也可以指定 `PUZUO_DIR`。脚本读取框架的组件声明、命令简介、Schema、已跟踪的配方和品牌素材。框架 Logo 自带系统深色样式，文档站按页面主题切换两份独立 SVG，均保留原来的图形路径。

```bash
python -B scripts/snapshot.py --check
```

`--check` lists differing files and exits nonzero without writing anything. To refresh, regenerate the snapshot and review the changes:

仅检查时，若内容不一致，脚本会列出差异文件并以非零状态退出。需要更新时，再生成快照并检查改动。

```bash
python -B scripts/snapshot.py
git status --short
git diff --stat
python -B scripts/snapshot.py --check
npm run build
```

The script validates all inputs before replacing changed files. When a recipe is retired, check download links and handbook references first. Command arguments and the support matrix are maintained by hand and need a separate review.

脚本会先校验全部输入，再替换有变化的文件。遇到已下线配方时，请先核对下载链接和手册中的引用。手写的命令参数和支持矩阵需要单独核对。

### Verification · 验证

The maintenance scripts have regression tests that use only the Python standard library; the framework is not required. The Website workflow runs them before every build.

维护脚本有独立的回归测试，仅使用 Python 标准库，无需安装框架。官网工作流在每次构建前自动运行这些测试。

```bash
python3 -B -m unittest discover -s tests -p "test_snapshot.py"
```

After building, run `node tests/links.mjs` to check internal links and anchors. The full suite needs a local Chromium: `npm test` serves `dist/` on a loopback address and shuts the server down afterwards. Pass the same `SITE_ORIGIN` and `SITE_BASE` used for the build.

构建后运行 `node tests/links.mjs` 检查站内链接和锚点。完整测试需要本机 Chromium，会在回环地址临时启动静态服务器并自动关闭。测试时使用与构建一致的 `SITE_ORIGIN` 和 `SITE_BASE`。

```bash
CHROME_BIN=/path/to/chromium npm test
```
