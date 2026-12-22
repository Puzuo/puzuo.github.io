// [summary, example, practical note, [argument, type, meaning]...]
export function commands(t) {
  return {
    check: [
      t(
        '在训练前检查组件、数据与取分位置。检查失败会保留原配方。',
        'Validate components, data and scoring positions before training. Your recipe stays unchanged.',
      ),
      'puzuo check recipes/example/model.yaml --split validation --line 1',
      t(
        '先确认问题文本和答案代号出现在预期位置。把二分类任务的评分头换成 ordinal 会触发冲突，因为它需要有序等级。按提示手动选择合适的评分头后重新检查。',
        'Inspect the prompt and answer tokens. A binary task with an ordinal head fails because the head requires ordered levels. Choose a compatible head and check again.',
      ),
      ['model', 'path', t('配方文件或其所在目录，必填。', 'Required recipe file or directory.')],
      [
        '--scope',
        'enum',
        t(
          'recipe、data 或 train。默认 train。预览单条样本时省略。',
          'recipe, data or train (default). Omit for single-record previews.',
        ),
      ],
      [
        '--sample',
        'path',
        t('含 state 和 questions 的请求 JSON。', 'JSON request with state and questions.'),
      ],
      [
        '--split',
        'string',
        t('与 --line 配合预览已配置的数据集。', 'Use with --line to preview a configured split.'),
      ],
      ['--line', 'int', t('记录或行号，从 1 开始。', 'One-based record or line number.')],
      ['--device', 'string', t('检查指定设备的注意力后端。', 'Check attention support on this device.')],
      [
        '--set',
        'key=value',
        t('临时覆盖配置，可重复传入。', 'Repeat to override recipe fields for this run.'),
      ],
      ['--json', 'flag', t('为脚本输出结构化报告。', 'Emit a machine-readable report.')],
    ],
    train: [
      t(
        '用 YAML 配方启动模型训练，选择单卡或多卡，设置检查点保存间隔，或从已有运行恢复训练。',
        'Train a model from a YAML recipe on one or more GPUs, set the checkpoint interval or resume a previous run.',
      ),
      'puzuo train recipes/assembly/model.yaml --gpus 0,1 --save-steps 1',
      t(
        '示例使用两张可见的 GPU。单卡时去掉 --gpus 0,1。恢复时使用运行目录，例如 puzuo train --resume outputs/assembly/v1 --max-steps 100。',
        'This example uses two visible GPUs. Omit --gpus 0,1 for a single device. To resume, use puzuo train --resume outputs/assembly/v1 --max-steps 100.',
      ),
      [
        'model',
        'path',
        t('新训练需要配方路径。恢复时可省略。', 'Required for a new run. Optional on resume.'),
      ],
      ['--device', 'string', t('如 cpu 或 cuda:0。', 'For example cpu or cuda:0.')],
      [
        '--gpus',
        'string',
        t(
          '逗号分隔的设备编号，auto 使用所有可见 GPU。',
          'Comma-separated indices, or auto for all visible GPUs.',
        ),
      ],
      [
        '--set',
        'key=value',
        t('覆盖字段，如 training.batch_size=2。', 'Override a field, e.g. training.batch_size=2.'),
      ],
      ['--resume', 'path', t('已有运行或检查点目录。', 'Run or checkpoint directory.')],
      [
        '--max-steps',
        'int',
        t('优化器总步数，包括已完成的步数。', 'Total optimizer steps including previous updates.'),
      ],
      ['--save-steps', 'int', t('每隔多少步保存一次训练状态。', 'Save interval in optimizer steps.')],
      ['--eval-steps', 'int', t('验证间隔。', 'Validation interval in steps.')],
      [
        '--max-restarts',
        'int',
        t('工作进程失败后的最多重启次数，默认为 0。', 'Worker restart limit. Defaults to zero.'),
      ],
    ],
    evaluate: [
      t(
        '用带标签的数据评估训练版本、检查点或导出模型，保存评估报告与逐条预测结果。',
        'Evaluate a run, checkpoint or exported model on labeled data and save a metrics report and per-example predictions.',
      ),
      'puzuo evaluate outputs/review/v1 --split validation --predictions predictions.jsonl',
      t(
        '使用相同的样本和划分比较两个版本。检查逐条预测可帮助发现标签错位。',
        'Use identical records and splits to compare versions. Inspect per-record predictions to spot misaligned labels.',
      ),
      ['directory', 'path', t('模型所在目录，必填。', 'Required model directory.')],
      [
        '--split',
        'string',
        t('默认 validation。与 --data 互斥。', 'Defaults to validation. Exclusive with --data.'),
      ],
      ['--data', 'path', t('新的带标签 JSONL 文件。', 'New labeled JSONL file.')],
      ['--predictions', 'path', t('保存逐条预测。', 'Save predictions for individual records.')],
      ['--output', 'path', t('评估报告路径。', 'Evaluation report path.')],
    ],
    export: [
      t(
        '从训练目录或检查点导出可独立加载的模型。可选用 `--verify` 检查导出前后的预测是否一致。',
        'Export a standalone model from a run or checkpoint. Optionally add `--verify` to check that predictions agree after reloading.',
      ),
      'puzuo export outputs/review/v1 --verify --bundle --sample recipes/example/request.json',
      t(
        '默认输出到训练目录下的 `export/`。验证和打包默认关闭，可在配方中分别启用。上例用 `--verify` 在带标签的验证集上对比预测，并用 `--bundle` 附带模型卡和依赖清单。',
        'The default destination is `export/` under the run directory. Verification and bundling are off by default and can be enabled independently in the recipe. The example uses `--verify` to compare predictions on labeled validation data and `--bundle` to add a model card and dependency list.',
      ),
      ['directory', 'path', t('运行目录或检查点，必填。', 'Required run directory or checkpoint.')],
      ['--output', 'path', t('指定导出位置。', 'Set the destination directory.')],
      [
        '--verify',
        'flag',
        t(
          '在带标签的验证集上对照重载模型和检查点。',
          'Compare the reloaded model against the checkpoint on labeled validation data.',
        ),
      ],
      [
        '--bundle',
        'flag',
        t(
          '附带模型卡、用法、依赖版本和校验和。',
          'Include the model card, usage, dependency versions and checksums.',
        ),
      ],
      ['--sample', 'path', t('示例推理请求。', 'Sample inference request.')],
      [
        '--base',
        'path',
        t('指定移动后的同一份基础权重。', 'Locate the same base weights after moving them.'),
      ],
    ],
    infer: [
      t(
        '加载导出模型进行本地推理。提交 JSON 请求，按问题 ID 读取答案，或提取归一化特征向量。',
        'Run local inference with an exported model. Send a JSON request to get answers by question ID or extract normalized embeddings.',
      ),
      'puzuo infer --model outputs/review/v1/export --request recipes/example/request.json',
      t(
        '按问题 ID 读取 answers。选择题返回候选键，等级题的加权得分可以是小数。',
        'Look up answers by question ID. A choice returns an option key. The weighted score for an ordinal question can be fractional.',
      ),
      ['--model', 'path', t('导出模型目录，必填。', 'Required export directory.')],
      [
        '--request',
        'path',
        t('含 state 和 questions 的 JSON 文件，必填。', 'Required JSON file with state and questions.'),
      ],
      ['--embeddings', 'flag', t('返回归一化的评分头输入向量。', 'Return normalized pre-head vectors.')],
      [
        '--sequence',
        'flag',
        t('序列标注模式，与 --embeddings 互斥。', 'Sequence labeling. Exclusive with --embeddings.'),
      ],
    ],
  }
}

export const summaries = {
  'extract-embeddings': '从本地权重提取嵌入表和分词器',
  models: '管理本地模型版本',
  serve: '启动本地推理服务',
  data: '处理、验证和转换数据',
  errors: '筛选并对比预测错误',
  plan: '查看组件和执行计划',
  analyze: '估计参数量与显存',
  profile: '测量前向、反向和优化器耗时',
  tune: '试跑并推荐训练设置',
  config: '解析、比较配置或查看结构',
  doctor: '检查运行环境与设备',
  dashboard: '启动可视化工作台',
  init: '交互式生成配方',
  check: '检查配方和数据',
  train: '训练模型',
  evaluate: '评估模型',
  export: '导出模型',
  infer: '本地推理',
  inspect: '检查标签分布和数据重叠',
  components: '发现、检查和管理组件',
  runs: '检索和比较训练版本',
  sweep: '搜索组件组合',
  cache: '查看和清理缓存',
}
