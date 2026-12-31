export function guides({ t, link, code, table, recipe, yaml }) {
  const bash = (text) => code('bash', text)
  const check = 'puzuo check recipes/example/model.yaml'
  const run = 'outputs/review/v1'
  return {
    quickstart: [
      t('快速开始', 'Quickstart'),
      t(
        '在 CPU 上跑通一个审核模型和一个双塔匹配模型。离线示例使用随机初始化的小模型，无需下载预训练权重。',
        'Run a review model and a dual-tower matcher on CPU. The offline demo initializes small models locally and needs no pretrained weights.',
      ),
      [
        t('准备环境', 'Set up the environment'),
        t(
          '下面的 Bash 命令适用于 Linux CPU 环境，需要 Git 和 Python 3.11 或更高版本。首次安装需要联网。已安装对应版本并且有源码时，直接从框架根目录运行下一节的命令。',
          'The Bash commands below target a Linux CPU environment with Git and Python 3.11 or later. Setup needs an internet connection. If you have a matching installation and source checkout, skip to the next section in the repository root.',
        ),
        bash(
          'git clone https://github.com/SolDawn/Puzuo.git\ncd Puzuo\npython -m venv .venv\nsource .venv/bin/activate\npython -m pip install torch==2.13.0 --index-url https://download.pytorch.org/whl/cpu\npython -m pip install -e .\npython -m pip check\npuzuo --help',
        ),
        t(
          '使用 GPU 或 PyPI 时请先查看安装指南。示例依赖仓库里的 `examples/`、`recipes/` 和 `data/`，需要保留源码目录。',
          'For GPU or PyPI setup, see the installation guide first. Keep the checkout for the demo scripts, recipes and data in `examples/`, `recipes/` and `data/`.',
        ),
        link('installation'),
      ],
      [
        t('运行离线示例', 'Run the offline demo'),
        t(
          '选择一个尚不存在的目录。加上 --run 后，脚本依次检查、训练、评估和导出两个模型，并验证导出结果。',
          'Choose a new directory. With --run the script checks, trains, evaluates, exports and verifies both models.',
        ),
        bash('python examples/offline_demo.py ./puzuo-sandbox --run'),
        t(
          '这一步用来检查流程。随机初始化模型的分数不能代表真实任务效果。',
          'Use this run to verify the workflow. Scores from randomly initialized models do not measure real task quality.',
        ),
      ],
      [
        t('确认一次完整运行', 'Verify the run'),
        t(
          '成功后，终端最后会提示用 dashboard 打开工作目录。下面只列出需要核对的文件。两个模型各自训练和导出一次，推理请求发给三头审核模型。',
          'The final message suggests opening the workspace with dashboard. Look for the following files. Each model is trained and exported once. Inference uses the three-head review model.',
        ),
        code(
          'text',
          'puzuo-sandbox/\n  request.json\n  recipes/triage/model.yaml\n  recipes/matching/model.yaml\n  outputs/triage/v1/export/reports/verification.json\n  outputs/matching/v1/export/reports/verification.json',
        ),
        bash(
          'puzuo infer --model ./puzuo-sandbox/outputs/triage/v1/export --request ./puzuo-sandbox/request.json',
        ),
        t(
          '两份报告都应显示 `"passed": true`，表示导出模型与训练检查点的预测在容差内一致。推理结果中的 `usage.answered_questions` 应为 `3`。',
          'Both reports should show `"passed": true`, confirming the exported predictions match the checkpoints within tolerance. The inference response should show `usage.answered_questions` equal to `3`.',
        ),
        table(
          [t('配方', 'Recipe'), t('输入', 'Input'), t('输出', 'Output')],
          [
            [
              '`triage`',
              t('一份材料和三个问题', 'A document and three questions'),
              t('复核概率、下一步行动和紧急程度', 'Review probability, next action and urgency'),
            ],
            ['`matching`', t('两段文本', 'A pair of texts'), t('匹配分数', 'Match score')],
          ],
        ),
        link('tutorial'),
      ],
      [
        t('打开拼装画布', 'Open the assembly canvas'),
        bash('puzuo dashboard ./puzuo-sandbox'),
        t(
          '打开终端显示的地址，载入沙箱里的 recipes/triage/model.yaml。把问题 noul 的评分头从 linear 改成 ordinal，运行检查。二分类任务不接受有序评分头，工作台会保留草稿。手动改回 linear 再检查一次。',
          'Open the URL shown in your terminal and load recipes/triage/model.yaml from the sandbox. Change the head of the noul question from linear to ordinal and run the check. The binary task rejects an ordinal head. The workbench keeps your draft. Switch it back to linear and check again.',
        ),
      ],
      [
        t('使用自己的权重', 'Use local weights'),
        t(
          '回到框架根目录，把 recipes/example/model.yaml 中的 backbone.path 指向本地 Qwen3-0.6B 目录。第一次训练前先看输入和取分位置。',
          'Back in the framework checkout, set backbone.path in recipes/example/model.yaml to your local Qwen3-0.6B directory. Inspect the prompt and scoring positions before training.',
        ),
        bash(check + '\npuzuo train recipes/example/model.yaml'),
        link('training-export'),
        link('troubleshooting'),
      ],
    ],
    installation: [
      t('安装与环境检查', 'Installation and environment'),
      t(
        '按设备选择 PyTorch，再从源码或 PyPI 安装铺作。用同一个 Python 环境检查依赖、设备与命令行入口。',
        'Choose a PyTorch build for your device, install Puzuo from source or PyPI, then verify the dependencies, device and CLI in one Python environment.',
      ),
      [
        t('选择安装方式', 'Choose an installation method'),
        table(
          [t('目标', 'Goal'), t('建议', 'Start with')],
          [
            [t('第一次运行示例', 'Run the demo'), link('quickstart')],
            [
              t('修改框架或使用仓库配方', 'Edit Puzuo or try repository recipes'),
              t('源码安装', 'Source checkout'),
            ],
            [
              t('在自己的工程里使用命令行或 Python 库', 'Use the CLI or library in an existing project'),
              t('PyPI 包', 'PyPI package'),
            ],
          ],
        ),
        t(
          '使用 Python 3.11 或更高版本，推荐 3.12。下面的 Bash 命令创建独立环境。每次打开新终端时，在同一目录重新激活环境。',
          'Use Python 3.11 or later. We recommend 3.12. These Bash commands create an isolated environment. Reactivate it from the same directory in each new terminal.',
        ),
        bash('python --version\npython -m venv .venv\nsource .venv/bin/activate'),
        t(
          'Windows PowerShell 用户可将最后一行改成 `.venv\\Scripts\\Activate.ps1`。',
          'In Windows PowerShell, replace the last line with `.venv\\Scripts\\Activate.ps1`.',
        ),
      ],
      [
        t('选择 CPU 或 GPU', 'Choose CPU or GPU'),
        t(
          '**仅使用 CPU**　Linux 或 Windows 的 CPU 环境可以先安装 CPU 版 PyTorch。首次安装需要联网，离线示例不会下载模型权重。',
          '**CPU only**  On Linux or Windows, install the CPU build first. Initial setup downloads dependencies. The offline demo needs no model downloads.',
        ),
        bash('python -m pip install torch==2.13.0 --index-url https://download.pytorch.org/whl/cpu'),
        t(
          '**使用 NVIDIA GPU**　按驱动和平台选择兼容的 [PyTorch 构建](https://pytorch.org/get-started/locally/)，在当前环境安装 2.13 或 2.14 系列。跳过上面的 CPU 安装命令。在已经安装 PyTorch 的环境中，先查看下方设备检查结果。',
          '**NVIDIA GPU**  Skip the CPU command. Choose a [PyTorch build](https://pytorch.org/get-started/locally/) from the 2.13 or 2.14 series for your platform and driver. If PyTorch is already installed, check the detected device below first.',
        ),
      ],
      [
        t('从源码安装', 'Install from source'),
        t(
          '需要离线示例、数据或配方时，克隆框架仓库。可编辑安装会直接使用当前检出的代码。已经克隆过仓库时，从仓库根目录执行最后一行。',
          'Clone the framework for the demo, sample data and recipes. An editable install uses the code in this checkout. If you already cloned it, run only the last command from its root.',
        ),
        bash('git clone https://github.com/SolDawn/Puzuo.git\ncd Puzuo\npython -m pip install -e .'),
      ],
      [
        t('从 PyPI 安装', 'Install from PyPI'),
        t(
          '已从源码安装可跳过这一步。命令要求软件源提供 1.0.0 或更新的发行包。若只看到旧版，请按上节从源码安装。安装包提供命令行和 Python 库，示例文件随源代码分发。',
          'Skip this step after a source install. The package index must offer version 1.0.0 or later. If only older releases are available, use the source checkout above. The wheel provides the CLI and Python library. Example files ship with the source.',
        ),
        bash('python -m pip install "puzuo>=1.0.0"'),
      ],
      [
        t('确认环境', 'Verify the environment'),
        bash(
          'python -m pip check\npython -c "import torch; print(torch.__version__, torch.cuda.is_available())"\npuzuo --help',
        ),
        t(
          'CPU 环境输出 `False` 属于正常情况。若计划在 NVIDIA GPU 上训练，应先确认输出为 `True`。如果找不到命令，运行 `python -m puzuo --help` 确认当前解释器是否装有铺作。',
          '`False` is expected on CPU. For NVIDIA GPU training, confirm the result is `True`. If the shell cannot find the command, try `python -m puzuo --help` to check the active interpreter.',
        ),
        t(
          '准备好自己的数据和权重后，用 `puzuo init` 逐步选择组件。想先体验完整流程，可在源码仓库中运行离线示例。',
          'Use `puzuo init` to select components for your own weights and data, or run the offline demo in the source checkout.',
        ),
        link('quickstart'),
        link('troubleshooting'),
      ],
    ],
    guide: [
      t('数据与请求', 'Data and requests'),
      t(
        '训练数据每行一个 JSON 对象。一条材料可以关联多道问题，每个问题用唯一的 ID 对应答案。',
        'Write one JSON object per line. A shared input may have several questions. Each question ID maps to its target.',
      ),
      [
        t('训练记录', 'Training record'),
        code(
          'json',
          JSON.stringify(
            {
              state: 'Two invoices have different IDs.',
              questions: {
                review: {
                  type: 'noul',
                  instructions: 'Is manual review needed?',
                  criteria: { false: 'No', true: 'Yes' },
                },
              },
              targets: { review: true },
            },
            null,
            2,
          ),
        ),
        t(
          '为方便阅读示例做了换行。写入 JSONL 时，请把整个对象压在一行。推理请求省略 targets。',
          'Line breaks are for readability. Put the entire object on one line in JSONL. Omit targets for inference.',
        ),
      ],
      [
        t('问题类型', 'Question types'),
        table(
          [t('类型', 'Type'), t('标签', 'Target'), t('含义', 'Meaning')],
          [
            [
              'noul',
              'boolean',
              t('二分类，返回正类概率。', 'Binary decision with a positive-class probability.'),
            ],
            ['choice', 'string', t('多选一，目标是候选项的键。', 'One option key from a set of choices.')],
            [
              'score',
              'number',
              t('有序等级，按从低到高排列标准。', 'Ordered levels, with criteria from low to high.'),
            ],
          ],
        ),
      ],
      [
        t('验证数据', 'Validate records'),
        bash(
          'puzuo data validate recipes/example/model.yaml\npuzuo data preview recipes/example/model.yaml --split validation --line 1',
        ),
        '[' +
          t('查看完整推理请求', 'View a full inference request') +
          '](/files/recipes/example/request.json)',
      ],
    ],
    workbench: [
      t('本地工作台', 'Workbench'),
      t(
        '在浏览器中编辑配方、检查网络、启动训练并对比运行记录。工作台使用本机的模型和数据。',
        'Edit recipes, inspect graphs, launch training and compare runs in your browser using local models and data.',
      ),
      [
        t('启动', 'Start'),
        bash('puzuo dashboard'),
        t(
          '在框架根目录执行命令，使用终端打印的地址打开工作台。首次体验可先运行离线示例。',
          'Run the command in the framework root and open the printed URL. For a first run, try the offline example.',
        ),
        link('quickstart'),
      ],
      [
        t('检查网络', 'Inspect the graph'),
        t(
          '选择配方后，沿连线查看每个分支的输入和输出。切换任务头后先检查兼容性，再保存自己的修改。',
          'Follow the connections from branch inputs to outputs. After changing a head, check compatibility before saving your edits.',
        ),
        '![' + t('工作台拼装画布', 'Workbench canvas') + '](/images/' + t('zh', 'en') + '.png)',
      ],
      [
        t('跟踪训练与对比实验', 'Monitor training and compare runs'),
        t(
          '在总览中查看训练损失和学习率。进入实验对比，选择需要查看的运行记录和相同的验证集，先核对任务、数据和指标口径，再比较曲线。',
          'Review loss and learning rate on the overview page. In the comparison view, select runs and the same validation split. Check that tasks, data and metric definitions match before comparing curves.',
        ),
        '![' +
          t('工作台实验对比', 'Run comparison in the workbench') +
          '](/images/compare-' +
          t('zh', 'en') +
          '.png)',
        link('artifacts'),
      ],
      [
        t('导出结构图', 'Export the diagram'),
        t(
          '先运行分析，再点「结构图」查看可缩放的连接预览，并把当前网络导出为独立 SVG。参数量会标注在图上，导出的文件可以直接在浏览器中打开。',
          'Run the analysis first, then open Diagram for a zoomable preview and export the current graph as a standalone SVG. Parameter counts appear on the graph, and the exported file opens directly in a browser.',
        ),
      ],
      [
        t('局域网与只读访问', 'LAN and read-only access'),
        bash('puzuo dashboard --lan\npuzuo dashboard --lan --read-only'),
        t(
          '`--lan` 在可信局域网内共享工作台，终端会打印 Network 地址和新生成的访问令牌，其他设备打开后需要输入令牌。用环境变量 `PUZUO_DASHBOARD_TOKEN` 可以固定令牌；`--read-only` 只开放查看日志、预测和模型文件，不允许修改配方或启动任务。局域网使用明文 HTTP，跨网络访问请用 SSH 隧道或 TLS 反向代理。',
          '`--lan` shares the workbench on a trusted LAN. The terminal prints a Network URL and a fresh access token; other devices must enter the token. Set PUZUO_DASHBOARD_TOKEN to use a fixed token. With --read-only, viewers can inspect logs, predictions and model files but cannot edit recipes or start jobs. LAN traffic uses plain HTTP; use an SSH tunnel or a TLS reverse proxy across networks.',
        ),
      ],
      [
        t('选择导出方式', 'Choose an export format'),
        t(
          '确定训练版本和检查点。多分支或自定义计算图优先使用原生包。若应用要求 HF 或 ONNX，先核对兼容性矩阵中的结构限制。',
          'Identify the run and checkpoint. Prefer a native package for branching or custom graphs. If your application requires HF or ONNX, check the architecture constraints first.',
        ),
        link('compatibility') + ' · ' + link('delivery'),
      ],
    ],
    assembly: [
      t('多任务组装', 'Multi-task assembly'),
      t(
        '用一份 YAML 配方组装多任务审核模型。三个任务共享主干和特征层，各自使用适合答案类型的评分头。',
        'Build a multi-task review model in YAML. Share the backbone and feature layers across three tasks and route each task to its own scoring head.',
      ),
      [
        t('共享特征', 'Shared features'),
        t(
          '取主干最后两层，按可学习的权重融合。用注意力池化读出问题向量，再投影到 128 维。',
          'Combine the last two layers with learned weights. Pool question features with attention and project to 128 dimensions.',
        ),
        yaml('assembly', 'features:', 'heads:'),
      ],
      [
        t('按任务分配评分头', 'Route by task'),
        yaml('assembly', 'heads:', 'tuner:'),
        t(
          'choice 使用 MLP 和 focal 损失。score 需要有序等级，noul 使用线性头。共享部分更新后，其他分支的预测也可能变化。',
          'The choice branch uses an MLP and focal loss. The score head uses ordered levels and noul uses a linear head. Updating shared layers may change other predictions.',
        ),
      ],
      [
        t('检查配方', 'Check the recipe'),
        bash('puzuo check recipes/assembly/model.yaml'),
        recipe('assembly'),
        link('catalog'),
      ],
    ],
    networks: [
      t('双塔与计算图', 'Towers and graphs'),
      t(
        '在 YAML 的 network 中连接多个输入、共享模块和交互层，搭建双塔检索模型或自定义计算图。节点通过 id 命名，from 指向上游，output 选取送入评分头的结果。',
        'Build a dual-encoder retriever or a custom computation graph in YAML. In network, use id to name nodes, from to connect them and output to select the result.',
      ),
      [
        t('双塔匹配', 'Dual-tower matching'),
        t(
          '分别读取查询和文档。右塔用 share 引用左塔的投影参数，两路独立池化后计算余弦相似度。',
          'Read the query and document separately. The right tower shares the left projection via share. Pool both streams and compute cosine similarity.',
        ),
        yaml('dual-tower', 'network:', 'head:'),
        recipe('dual-tower'),
        table(
          [t('节点', 'Node'), t('如何读图', 'Interpretation')],
          [
            [
              'query / document',
              t(
                '两条输入来自同一条记录中的不同字段。共享编码器权重，输入文本不同，分别前向。',
                'Two fields from one record use the same encoder weights. Different text requires separate computation.',
              ),
            ],
            [
              'left / right',
              t(
                'left 定义 64 维投影。right 引用 left 的参数，输入宽度需兼容。',
                'left defines a 64-wide projection. right shares its parameters and needs a compatible input width.',
              ),
            ],
            [
              'q / d',
              t(
                '各自池化为向量，可接受不同的序列长度。',
                'Pool each sequence independently to allow different lengths.',
              ),
            ],
            [
              'similarity',
              t(
                '以两个等宽向量为输入计算余弦相似度。output 指定将这个节点交给下游。',
                'Cosine takes two vectors of equal width. output selects this node for the next stage.',
              ),
            ],
          ],
        ),
        bash(
          'puzuo check recipes/dual-tower/model.yaml --split train --line 1\npuzuo analyze recipes/dual-tower/model.yaml --json',
        ),
        t(
          '先确认 query 和 document 都能读到值。若两个塔使用不同主干且宽度不同，给两边分别建投影，统一输出宽度后再计算相似度。',
          'Check both input fields. If different backbones emit different widths, create separate projections to a common width before cosine similarity.',
        ),
      ],
      [
        t('堆叠与交互', 'Repetition and interaction'),
        t(
          'repeat 设置连续块数。交叉注意力同时读取专家层输出与上下文分支。',
          'repeat sets the number of consecutive blocks. Cross-attention consumes both expert outputs and context memory.',
        ),
        yaml('hybrid', 'network:', 'head:'),
        recipe('hybrid'),
      ],
    ],
    vision: [
      t('图文输入', 'Vision and text'),
      t(
        '配置图文模型的图像和文本输入。图像从 state.image 进入转换器，文本提示通过 context 传递给编码器。',
        'Configure multimodal inputs for an image–text model. Pass the image to the transform via state.image and the text prompt to the encoder via context.',
      ),
      [
        t('联合编码', 'Joint encoding'),
        yaml('vision-language', 'network:', 'training:'),
        recipe('vision-language'),
      ],
      [
        t('使用本地权重', 'Local weights'),
        t(
          '将下方示例路径替换为本地 Qwen3.5-2B 权重目录。先确认当前环境能加载视觉编码器。',
          'Replace the example path with your local Qwen3.5-2B directory. Confirm that the environment can load the vision encoder.',
        ),
        bash('puzuo check recipes/vision-language/model.yaml --set backbone.path=/path/to/Qwen3.5-2B'),
      ],
      [
        t('独立分支', 'Separate branches'),
        t(
          '需要分别提取图像与文本特征时，可以从独立分支的配方开始。',
          'For independent image and text features, start with a two-branch recipe.',
        ),
        recipe('vision-fusion'),
        t(
          '联合编码适合直接判断图文是否一致。图文检索需要分别计算图像和查询向量，可以从 image-retrieval 开始。希望文本与图像区域发生交互时，查看 vision-fusion 的 cross-attention 节点。',
          'Joint encoding suits pairwise verification. For independently computed image and query vectors, start with image-retrieval. To interact with image patches, inspect cross-attention in vision-fusion.',
        ),
        yaml('vision-fusion', 'network:', 'head:'),
        recipe('image-retrieval'),
      ],
    ],
    components: [
      t('开发组件', 'Develop components'),
      t(
        '先确定要替换的组件类型，再检查它需要的输入能力和提供的输出。',
        'Identify the component slot, then check the capabilities it consumes and provides.',
      ),
      [
        t('查询可选项', 'Find compatible options'),
        bash(
          'puzuo components list --kind heads\npuzuo components show heads/ordinal --json\npuzuo components compatible --readout candidate-last --backbone qwen3',
        ),
        link('catalog'),
      ],
      [
        t('创建评分头', 'Create a head'),
        bash('puzuo components new head review-tanh'),
        t(
          '在项目的 components/heads/ 下编辑新生成的实现，按模板声明参数、依赖和计算方法。',
          'Edit the generated implementation under components/heads/. Follow the template for parameters, dependencies and computation.',
        ),
      ],
      [
        t('验证实现', 'Validate the implementation'),
        bash('puzuo components test head review-tanh\npuzuo components check --json'),
        link('custom-head'),
        t(
          '把新名称写进自己的配方并执行检查。只加载可信来源的组件代码。',
          'Reference the new name in a recipe and run the recipe check. Load component code only from trusted sources.',
        ),
      ],
      [
        t('在项目中接入组件', 'Integrate a project component'),
        table(
          [t('目标', 'Goal'), t('目录', 'Directory'), t('检查重点', 'Check')],
          [
            [
              t('扩展主干', 'Backbone'),
              'components/backbones/',
              t('模型类型、目标模块与本地权重', 'Model types, target modules and local weights'),
            ],
            [
              t('增加计算图节点', 'Graph block'),
              'components/blocks/',
              t('输入数量、张量形状和输出宽度', 'Number of inputs, tensor shapes and output width'),
            ],
            [
              t('替换评分头', 'Scoring head'),
              'components/heads/',
              t('题型、输出维度和损失函数', 'Question types, output dimensions and loss'),
            ],
            [
              t('增加评估指标', 'Metric'),
              'components/metrics/',
              t('预测格式、标签和聚合方式', 'Predictions, labels and aggregation'),
            ],
          ],
        ),
        t(
          '在组件文件里用字面量 COMPONENTS 映射声明名称与实现，写清参数、前置条件和提供的能力。先用独立配方测试，再接入已有模型。',
          'Declare names and implementations in a literal COMPONENTS mapping. Document parameters, prerequisites and capabilities. Test with a separate recipe before integrating into an existing model.',
        ),
        link('compatibility'),
      ],
      [
        t('跨项目复用', 'Reuse a component across projects'),
        t(
          '框架源码中的 examples/component-pack 演示如何将指标做成独立 Python 包。入口名 lab 指向包含组件的包。',
          'The examples/component-pack project in the framework source packages a metric separately. The lab entry point identifies its Python package.',
        ),
        code('toml', '[project.entry-points."puzuo.components"]\nlab = "decision_lab"'),
        t(
          '安装可信组件包后，在配方中指定指标来源和版本。同名组件来自不同包时，可以明确选择实现。',
          'After installing a trusted pack, select the source and version in the recipe. This disambiguates implementations that share a name.',
        ),
        code(
          'yaml',
          'sources:\n  metrics/accepted_mass: lab==1.0.0\nmetrics:\n  - name: accepted_mass\n    ceiling: 1',
        ),
        bash(
          'puzuo components packs\npuzuo components show metrics/accepted_mass\npuzuo check examples/component-pack/model.yaml',
        ),
      ],
    ],
    'training-export': [
      t('训练、评估与导出', 'Training and export'),
      t(
        '用 Puzuo 命令行检查配方、训练审核模型、评估结果并导出模型。先配置本地权重和数据，再从框架根目录执行命令。',
        'Use the Puzuo CLI to check a recipe, train a review model, evaluate it and export it. Set local weights and data paths, then run these commands from the checkout root.',
      ),
      [
        t('启动训练', 'Start training'),
        bash(check + '\npuzuo train recipes/example/model.yaml'),
        t(
          '下文用 v1 代表第一次运行。重复训练会生成新版本，请以终端实际输出的目录为准。',
          'The examples use v1 for the first run. For later runs, substitute the directory printed in your terminal.',
        ),
        link('commands/train'),
        link('planning'),
        link('recovery'),
      ],
      [
        t('评估与验证', 'Evaluate and verify'),
        bash(
          'puzuo evaluate ' +
            run +
            '\npuzuo export ' +
            run +
            ' --verify --bundle --sample recipes/example/request.json',
        ),
        t(
          '评估衡量带标签数据上的任务效果。导出验证检查重新加载后与检查点的一致性。',
          'Evaluation measures quality on labeled data. Export verification checks that the reloaded model agrees with its checkpoint.',
        ),
        link('commands/export'),
        link('delivery'),
      ],
      [
        t('读取答案', 'Read the answers'),
        bash('puzuo infer --model ' + run + '/export --request recipes/example/request.json'),
        link('guide'),
      ],
    ],
    platform: [
      t('微调与多卡', 'Tuning and multi-GPU'),
      t(
        '用 Puzuo 配置 LoRA 微调和 DDP 多卡训练。先检查设备、数据和执行计划，再选择微调策略和并行方式。',
        'Configure LoRA fine-tuning and multi-GPU training with PyTorch DDP. Check devices, data and the execution plan before choosing a strategy.',
      ),
      [
        t('规划资源', 'Plan resources'),
        bash(
          'puzuo doctor\npuzuo plan recipes/lora/model.yaml\npuzuo analyze recipes/lora/model.yaml --set training.batch_size=2',
        ),
      ],
      ['LoRA', yaml('lora', 'tuner:'), recipe('lora')],
      [
        t('双卡 DDP', 'Two-device DDP'),
        yaml('multi-gpu', 'distributed:'),
        bash('puzuo train recipes/multi-gpu/model.yaml'),
        t(
          '示例使用设备 0 和 1。需要两张可见 GPU。用 profile 在完整训练前试跑少量真实步骤。',
          'The recipe expects two visible GPUs at indices 0 and 1. Use profile to measure a few real steps first.',
        ),
        link('benchmarks'),
      ],
    ],
    artifacts: [
      t('运行与产物', 'Runs and artifacts'),
      t(
        '训练结果按模型名和版本分开保存。默认情况下，recipes 下的配方写入同级 outputs 目录。',
        'Training results are versioned by model name. Recipes under recipes write to the sibling outputs directory by default.',
      ),
      [
        t('版本目录', 'Inside a run'),
        table(
          [t('路径', 'Path'), t('用途', 'Contents')],
          [
            ['run.yaml', t('配置、权重和数据指纹', 'Configuration, weight and data fingerprints')],
            ['logs/train.log', t('训练日志', 'Training log')],
            ['logs/metrics.jsonl', t('逐步记录指标', 'Logged metrics')],
            ['checkpoints/', t('检查点和训练状态', 'Checkpoints and training state')],
            ['export/', t('导出后可独立加载的模型', 'Standalone model after export')],
          ],
        ),
      ],
      [
        t('查看和恢复', 'Inspect and resume'),
        bash(
          'puzuo runs list\npuzuo runs show ' + run + '\npuzuo train --resume ' + run + ' --max-steps 100',
        ),
        t(
          '迁移训练任务时请保存整个版本目录。FSDP 续训要使用相同的进程数。',
          'Keep the entire run directory when moving a training job. Resume FSDP with the same process count.',
        ),
      ],
    ],
    benchmarks: [
      t('性能测量', 'Benchmarking'),
      t(
        '比较同一批数据上的训练速度和显存。先固定模型、序列长度、设备、批量和优化步数。',
        'Compare throughput and memory on identical inputs. Fix model, sequence lengths, devices, batch size and update count.',
      ),
      [
        t('如何看历史数据', 'Read historical measurements'),
        t(
          '仓库中的 [H100 训练记录](https://github.com/SolDawn/Puzuo/blob/main/benchmarks/results/execution-h100.json) 来自 PyTorch 2.11.0、Transformers 5.12.1 和 PEFT 0.20.0。它们用于解释当时的优化取舍。评估当前版本时，请在目标设备上用自己的配方复测。',
          'The [H100 training trials](https://github.com/SolDawn/Puzuo/blob/main/benchmarks/results/execution-h100.json) used PyTorch 2.11.0, Transformers 5.12.1 and PEFT 0.20.0. These historical measurements illustrate the trade-offs in that environment. Benchmark your own recipe on the target device to evaluate the current release.',
        ),
      ],
      [
        t('测量真实步骤', 'Measure real steps'),
        bash('puzuo profile recipes/lora/model.yaml --device cuda --steps 3'),
        t(
          '分别观察前向、反向和优化器耗时。记录峰值显存和吞吐，多次测量后比较中位数。',
          'Inspect forward, backward and optimizer time separately. Record peak allocation and throughput and compare medians across repetitions.',
        ),
      ],
      [
        t('试跑设置', 'Try settings'),
        bash('puzuo tune recipes/lora/model.yaml --device cuda --steps 3 --trials 4 --margin 0.15'),
        t(
          '试跑用于选择资源设置。任务质量需要另用留出的带标签样本评估。',
          'Use trials to choose resource settings. Evaluate task quality separately on held-out labeled samples.',
        ),
      ],
    ],
  }
}
