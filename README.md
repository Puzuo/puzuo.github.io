# Puzuo Website · 铺作官网

这是独立的 Vue 3 静态站点，包含项目介绍、中英文使用文档、示例配方和组件参考。VitePress 负责静态渲染、导航、搜索和主题。GitHub 菜单使用 Reka UI，图标使用 Lucide。浏览器无需访问训练服务或外部 CDN。

## 开发和预览

使用 Node.js 22.13 或更新版本。在官网仓库根目录运行以下命令。

```bash
npm ci
npm run dev
```

生成静态页面并在本机查看。

```bash
npm run build
npm run preview
```

部署时只使用 `dist/`。部署在子路径时使用 `SITE_BASE=/puzuo/ npm run build`，路径首尾都要带斜杠。用 `PUZUO_REPO` 覆盖 GitHub 链接。公开托管前请确认框架仓库可访问。

公开域名确定后，构建时设置 `SITE_ORIGIN` 为包含协议的站点域名，子路径单独通过 `SITE_BASE` 指定。构建将生成规范链接、双语替代链接、绝对分享图片地址和站点地图。未设置域名时保留相对资源路径，避免将局域网预览地址写入页面。

## 更新官网

私有仓库 `Puzuo/Puzuo-Website` 保存工程源码。公开仓库 `Puzuo/puzuo.github.io` 的 main 分支只存放静态站点，GitHub Pages 自动从根目录发布至 [铺作官网](https://puzuo.github.io/)。

使用已登录 SolDawn 的 GitHub CLI，在官网源码目录运行 `npm run deploy`。脚本按正式域名构建当前工作区，检查链接，将生成文件提交到公开仓库。页面内容相同时跳过提交。推送后等待 GitHub Pages 完成发布即可。该命令不会提交源码，源码改动请正常提交并推送到私有仓库。

发布前检查 `content/public/` 内的文件和网页展示内容。所有进入站点的页面、浏览器脚本、图片与下载文件都可供公众访问。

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

在已安装框架依赖的 Python 环境中使用可信的干净 Git 检出。默认位置为 `../Puzuo`，也可以指定 `PUZUO_DIR`。脚本仅读取框架，更新官网的组件声明、命令简介、Schema、受 Git 跟踪的模型配方和品牌素材。更新后检查差异，并核对手写命令参数。

```bash
python -B scripts/snapshot.py
npm run build
```

### 验证

构建后运行 `node tests/links.mjs` 检查站内链接和锚点。完整测试需要本机 Chromium，会在回环地址临时启动静态服务器并自动关闭。子路径构建需传入相同的 `SITE_BASE`。

```bash
CHROME_BIN=/path/to/chromium npm test
```
