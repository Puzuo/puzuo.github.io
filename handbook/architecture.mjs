export function architecture({ t, link, code, table }) {
  return {
    architecture: [
      t('架构总览', 'Architecture overview'),
      t(
        '从 `model.yaml` 到可用于推理的模型，了解铺作如何检查配方、组装网络、记录训练过程并导出模型。下表列出了各阶段对应的命令和源码目录。',
        'Follow a `model.yaml` recipe through validation, model assembly, training and export. The tables below map each step to its commands and source files.',
      ),
      [
        t('从配方到预测', 'From recipe to inference'),
        code(
          'text',
          t(
            `model.yaml
  │  合并继承的配方，解析路径并填入默认值
  ▼
配置与兼容性检查
  │  检查组件能力、任务类型和张量维度
  ▼
模型组装
  │  连接主干、特征读出和任务头，配置损失函数
  ▼
训练与评估
  │  保存配方快照、检查点和指标
  │  评估和导出读取同一份快照
  ▼
模型导出
  │  保存配置和权重
  │  可选：用 --verify 对比预测并生成验证报告
  ▼
推理（puzuo infer / load_model）`,
            `model.yaml
  │  Merge inherited recipes, resolve paths and apply defaults
  ▼
Compatibility checks
  │  Check component requirements, task types and tensor shapes
  ▼
Model assembly
  │  Connect the backbone, readout and task heads
  │  Configure a loss for each task
  ▼
Training and evaluation
  │  Save the recipe snapshot, checkpoints and metrics
  │  Use the same snapshot for evaluation and export
  ▼
Model export
  │  Save configuration and weights
  │  Optionally use --verify to compare predictions and write a report
  ▼
Inference (puzuo infer / load_model)`,
          ),
        ),
        table(
          [t('阶段', 'Stage'), t('代码位置', 'Where'), t('对应命令', 'Commands')],
          [
            [
              t('配方加载与校验', 'Recipe loading and checks'),
              t('puzuo/recipe/', 'puzuo/recipe/'),
              'check · plan · config',
            ],
            [
              t('组件与能力契约', 'Components and contracts'),
              t('puzuo/core/', 'puzuo/core/'),
              'components',
            ],
            [
              t('训练与运行记录', 'Training and run records'),
              t('puzuo/training/ · puzuo/runs/', 'puzuo/training/ · puzuo/runs/'),
              'train · evaluate · runs',
            ],
            [
              t('导出、验证与推理', 'Export, verification and inference'),
              t(
                'puzuo/export.py · puzuo/artifacts/ · puzuo/inference.py',
                'puzuo/export.py · puzuo/artifacts/ · puzuo/inference.py',
              ),
              'export · infer',
            ],
            [
              t('浏览器工作台', 'Browser workbench'),
              t('puzuo/dashboard/', 'puzuo/dashboard/'),
              'dashboard',
            ],
          ],
        ),
      ],
      [
        t('几个重要约定', 'Key conventions'),
        t(
          '**训练前检查。** 配方预检根据组件声明检查兼容性，无需加载模型权重。发生冲突时，诊断信息会列出错误码和相关 YAML 字段。\n\n**训练快照。** 每次训练都会创建独立的版本目录（如 `v1`、`v2`），保存解析后的配方、数据视图、组件指纹和检查点。评估和导出使用同一份快照。\n\n**可选的导出验证。** 验证默认关闭。使用 `puzuo export <run> --verify`，或在配方中将 `export.verify.enabled` 设为 `true`。铺作会在同一份带标签的数据上比较检查点与重载模型的预测结果，记录概率漂移，并将报告写入导出目录下的 `reports/verification.json`。\n\n**组件发现与加载。** 列出组件和查询兼容性时，铺作只读取源码声明。组装模型时才按需加载对应的实现。',
          '**Preflight checks.** Puzuo checks compatibility using component declarations before loading model weights. Diagnostics include error codes and the relevant YAML fields.\n\n**Run snapshots.** Each run has its own directory, such as `v1` or `v2`, with the resolved recipe, data views, component fingerprints and checkpoints. Evaluation and export use the same snapshot.\n\n**Optional export verification.** Verification is off by default. Run `puzuo export <run> --verify` or set `export.verify.enabled` to `true` in the recipe. Puzuo compares the checkpoint and the reloaded model on the same labeled split and records prediction agreement and probability drift in `reports/verification.json` under the export directory.\n\n**Component discovery and loading.** Puzuo reads source declarations when listing components or checking compatibility. It loads implementations on demand during assembly.',
        ),
      ],
      [
        t('想改什么，去哪里', 'Where to change things'),
        table(
          [t('目标', 'Goal'), t('位置', 'Location'), t('指南', 'Guide')],
          [
            [t('调整模型结构', 'Change model structure'), 'recipes/', link('assembly')],
            [
              t('增加主干、评分头、损失等组件', 'Add a backbone, head or loss'),
              'components/',
              link('components'),
            ],
            [
              t('修改配方字段和校验', 'Change recipe fields and validation'),
              'puzuo/recipe/',
              link('reference'),
            ],
            [
              t('修改训练、导出或推理', 'Change training, export or inference'),
              'puzuo/training/ · puzuo/artifacts/',
              link('delivery'),
            ],
            [t('修改工作台界面', 'Change the workbench UI'), 'puzuo/dashboard/', link('workbench')],
          ],
        ),
        t(
          '完整说明和更细的模块表见框架仓库的 docs/zh/architecture.md 与 docs/en/architecture.md。',
          'The full version with a detailed module table lives in docs/en/architecture.md and docs/zh/architecture.md in the framework repository.',
        ),
      ],
    ],
  }
}
