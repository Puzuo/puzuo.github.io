export function operations({ t, link, code, table, read }) {
  const sh = (text) => code('bash', text)
  const config = (text) => code('yaml', text)
  return {
    'custom-head': [
      t('实战三 · 自定义评分头', 'Lab 3 · Write a scoring head'),
      t(
        '在自己的项目里写一个两层神经网络，用它替换实战一的共享线性层。沿用原来的模型、数据和训练器，比较可训练参数是否变化。',
        'Replace the shared linear layer from Lab 1 with a two-layer network in your project. Keep the same backbone, data and trainer. Check how the trainable parameter count changes.',
      ),
      [
        t('创建本地组件', 'Generate the component'),
        link('tutorial'),
        t(
          '在实战一的 puzuo-sandbox 目录执行以下命令。组件名是 review-tanh，Python 文件名使用下划线。',
          'From the Lab 1 puzuo-sandbox directory, generate review-tanh. The Python filename uses an underscore.',
        ),
        sh('puzuo components new head review-tanh'),
      ],
      [
        t('实现计算方法', 'Build the module'),
        t(
          '把 components/heads/review_tanh.py 改为以下内容。输入宽度由上游特征决定，输出宽度由任务决定。只固定中间的 64 维，避免把某个主干或类别数写死。',
          'Use the following in components/heads/review_tanh.py. Upstream features set the input width and the task determines the output width. Only the hidden width of 64 is fixed.',
        ),
        code('python', read('handbook/review_tanh.py')),
        t(
          'COMPONENTS 将配方里的名字映射到实现类。validate 拒绝未支持的参数。build 返回可训练的 PyTorch 模块，最后一层输出原始分数。',
          'COMPONENTS maps the recipe name to the implementation. validate rejects unknown options. build returns a trainable PyTorch module with raw scores at the output.',
        ),
      ],
      [
        t('测试接口与组合', 'Test the interface and composition'),
        sh(
          'puzuo components test head review-tanh\npuzuo check recipes/shared/model.yaml --set head=review-tanh',
        ),
        t(
          '第一条命令应报告 contract passed。第二条检查这个组件和真实配方能否搭配。组件测试会执行本地 Python 代码，请先检查代码来源。',
          'The first command should report contract passed. The second checks compatibility with this recipe. Component tests execute local Python, so review the code first.',
        ),
      ],
      [
        t('在独立版本中训练', 'Train a separate version'),
        sh('puzuo train recipes/shared/model.yaml --set head=review-tanh --set name=tanh'),
        t(
          '训练开头的 Scoring 应显示 review-tanh。本地示例中可训练参数从 24,544 变成 35,071。命令行覆盖只对这次运行生效。要长期使用，创建一份继承 base 的配方。',
          'Look for review-tanh under Scoring. The local example changed from 24,544 to 35,071 trainable parameters. Overrides apply to this run only. To keep the change, create a new recipe extending base.',
        ),
        config('extends: ../base/model.yaml\nname: tanh\nhead: review-tanh'),
        link('components'),
        link('delivery'),
      ],
    ],
    planning: [
      t('规划批量、显存与并行', 'Batch size, memory and parallelism'),
      t(
        '从框架仓库中的 recipes/lora 开始，假设已有本地 Qwen3-0.6B 权重。先确认一次更新处理多少训练视图，再决定是否复用特征或增加设备。',
        'Start from recipes/lora in the framework checkout with local Qwen3-0.6B weights. Determine the number of views per update before enabling reuse or adding devices.',
      ),
      [
        t('先看计划和实际开销', 'Inspect the plan and measure it'),
        sh(
          'puzuo plan recipes/lora/model.yaml\npuzuo analyze recipes/lora/model.yaml --set training.batch_size=2\npuzuo profile recipes/lora/model.yaml --device cuda --steps 3',
        ),
        t(
          'plan 展示解析出的组件，analyze 估算参数和显存，profile 在真实设备上运行训练步骤。最后一条需要 CUDA。比较两次 profile 时固定输入长度、批量和预热条件。',
          'plan resolves components. analyze estimates parameters and memory. profile measures real training steps. The last command requires CUDA. Keep sequence lengths, batch size and warmup comparable.',
        ),
      ],
      [
        t('计算一次更新的批量', 'Calculate the effective batch'),
        config(
          'training:\n  batch_size: 2\n  gradient_accumulation: 4\ndistributed:\n  devices: [0, 1]\n  strategy: ddp',
        ),
        t(
          '把字段合并进现有配方。普通 DDP 下，每卡每批 2 个视图，2 张卡累积 4 次，满批时一次优化器更新约处理 16 个视图。独立问题布局中一条材料可产生多个视图，最后一个批次可能更小。',
          'Merge these fields into your existing recipe. With standard DDP, 2 views per device × 2 GPUs × 4 accumulation steps gives 16 views per full update. A record can produce multiple independent views. The last batch may be smaller.',
        ),
        t(
          '显存不足时先减小每卡 batch_size，再按目标有效批量调节累积次数。带批内负样本的检索损失依赖同批样本，增加累积次数不能恢复同一批中的负样本。',
          'If memory is tight, decrease the per-device batch and adjust accumulation. For retrieval losses with in-batch negatives, accumulation does not recover the same negative examples.',
        ),
      ],
      [
        t('何时能省掉重复计算', 'When work can be reused'),
        table(
          [t('输入或结构', 'Workload'), t('可复用部分', 'Reusable work'), t('先检查', 'Conditions')],
          [
            [
              t('一份材料，多道题', 'Several questions per case'),
              t('公共前缀', 'Shared prefix'),
              t(
                '检查读出与注意力模式。短材料要实测。',
                'Check readout and attention support. Measure short inputs.',
              ),
            ],
            [
              t('两路读取同一字段', 'Two paths read one field'),
              t('编码器输出', 'Encoder output'),
              t(
                '输入词元相同，共用同一评估模式编码器。',
                'Identical tokens and the same encoder in evaluation mode.',
              ),
            ],
            [
              t('冻结主干，比较评分头', 'Frozen backbone, alternative heads'),
              t('读出特征', 'Readout features'),
              t(
                '权重、输入、模板、分词和读出保持一致。',
                'Keep weights, data, template, tokenization and readout fixed.',
              ),
            ],
          ],
        ),
        sh(
          'puzuo train recipes/lora/model.yaml --set training.strategy=auto --set training.objective=memory',
        ),
        t(
          'auto 依照当前设备和配方选择可用路径。检查运行目录中的 reports/planning.json 和实际吞吐量。内存优先时可能用更多计算换取较低峰值。',
          'Auto planning considers the device and recipe. Inspect reports/planning.json in the run and measure actual throughput. A memory-first plan may trade extra computation for a lower peak.',
        ),
      ],
      [
        t('选择并行策略', 'Choose parallelism'),
        t(
          'LoRA 从 DDP 开始。全参数训练单卡容纳不了模型状态时，考虑 FSDP 分片。FSDP 检查点需共享文件系统，续训使用相同进程数。开多卡前先在一张卡上确认取分位置和损失。',
          'Start LoRA with DDP. For full fine-tuning, consider FSDP when model states do not fit on a single device. FSDP checkpoints use shared storage and resume with the same worker count. Check scoring positions and loss on one device first.',
        ),
        sh('puzuo train recipes/lora/model.yaml --gpus 0,1 --save-steps 100 --max-restarts 1'),
        link('benchmarks'),
      ],
      [
        t('搜索组件与训练组合', 'Search combinations'),
        t(
          '在 experiment.yaml 中列出要比较的组件或超参数轴，可以把网格枚举或可复现的随机抽样写成一次 sweep。先试运行确认有效组合，再在单卡或指定的多张卡上排队训练并排名。',
          'List the component or hyperparameter axes to compare in experiment.yaml and run one sweep over a grid or reproducible random samples. Use a dry run to confirm valid combinations, then queue trials on one device or several and rank them by the objective.',
        ),
        sh(
          'puzuo sweep experiments/example/experiment.yaml --dry-run\npuzuo sweep experiments/example/experiment.yaml --devices cuda:0,cuda:1\npuzuo sweep list\npuzuo sweep show outputs/sweeps/readout-study',
        ),
        t(
          '每次试验在 `trials/<id>/` 下保存配方、日志、状态和运行记录。排名依据 experiment.yaml 中的 objective 和验证集；最终效果请用留出的测试数据另行评估。',
          'Each trial keeps its recipe, log, status and runs under `trials/<id>/`. Ranking uses the objective and validation split in experiment.yaml; evaluate the winner separately on a held-out test split.',
        ),
        link('benchmarks'),
      ],
    ],
    recovery: [
      t('断点恢复与版本核对', 'Resume and verify a run'),
      t(
        '用实战一的三头配方模拟中断。在第 2 步保存状态，恢复后跑到第 5 步。以下路径相对 puzuo-sandbox。',
        'Use the three-head recipe from Lab 1 in puzuo-sandbox. Stop at step 2, save state, then resume through step 5.',
      ),
      [
        t('保存训练状态', 'Save training state'),
        link('tutorial'),
        sh(
          'puzuo train recipes/routed/model.yaml --set name=resume-demo --save-steps 2 --max-steps 2 --device cpu',
        ),
        t(
          '第一次运行后会出现 outputs/resume-demo/v1/checkpoints/step-00000002。保留整个版本目录，包括 run.yaml、组件快照和优化器状态。',
          'The first run saves outputs/resume-demo/v1/checkpoints/step-00000002. Keep the entire run including run.yaml, component snapshots and optimizer state.',
        ),
      ],
      [
        t('从第 2 步继续', 'Continue from step 2'),
        sh(
          'puzuo train --resume outputs/resume-demo/v1 --max-steps 5 --device cpu\npuzuo runs verify outputs/resume-demo/v2',
        ),
        t(
          '恢复会创建新版本。这里的 5 是总步数，包含已完成的 2 步。核对新版本的最终检查点和 verify 报告。若之前重复运行过，使用终端实际输出的版本号。',
          'Resume creates another version. The limit of 5 includes the 2 updates already completed. Check the final checkpoint and the verification report. Substitute actual version numbers on later runs.',
        ),
      ],
      [
        t('为什么恢复后没有新更新', 'Why a resumed run may make no updates'),
        t(
          '如果配置中的所有轮次都已完成，只增大 --max-steps 不会新增训练数据。本例完整的一轮只有 5 步。查看日志中的 step 和 views，区分已完成训练和真正的中断。',
          'Increasing --max-steps alone cannot add data after all configured epochs have finished. In this example one epoch has five steps. Check step and views to distinguish completion from interruption.',
        ),
        t(
          '需要换评分头或替换训练数据时，创建新的训练版本。要在其他设备继续同一次训练，请带齐原始数据和基础权重并校验指纹。',
          'Start a new run when changing heads or data. To continue the same run elsewhere, retain the data and base weights and verify their fingerprints.',
        ),
        link('artifacts'),
      ],
    ],
    delivery: [
      t('导出格式与验收', 'Export formats and acceptance'),
      t(
        '从推理应用需要的文件和接口出发选择导出格式。复杂计算图优先使用原生格式。',
        'Choose the format by the files and interfaces your application needs. Prefer the native format for complex graphs.',
      ),
      [
        t('选择交付格式', 'Select the format'),
        table(
          [t('格式', 'Format'), t('适用场景与限制', 'When to use it')],
          [
            [
              'merged',
              t(
                '默认原生目录。多主干、条件分支和自定义计算图优先选择。',
                'Default native package. Prefer for multiple backbones, branches and custom graphs.',
              ),
            ],
            [
              'sharded',
              t(
                '原生包分片。单个张量不可拆分。',
                'Split a native package across files. A single tensor cannot be split.',
              ),
            ],
            [
              'adapter',
              t(
                '保存适配器、评分头和基座指纹。接收方需持有同一基座。',
                'Share adapters, heads and fingerprints with a recipient who has the same base.',
              ),
            ],
            [
              'hf',
              t(
                '受支持的单路文本分类，使用 Transformers 加载 hf 子目录。',
                'Supported single-path text classification. Load the hf folder in Transformers.',
              ),
            ],
            [
              'onnx',
              t(
                '受支持的单路文本分类。按 onnx/interface.json 构造输入。',
                'Supported single-path text classifiers. Follow onnx/interface.json for inputs.',
              ),
            ],
          ],
        ),
        t(
          'HF 和 ONNX 需核对主干、读出方式和评分头。多主干、跳接、多层融合和序列解码等结构请保留原生包。训练前用完整 check 排查兼容性。',
          'Check backbone, readout and head support for HF and ONNX. Keep native packages for multiple backbones, skip connections, layer fusion and sequence decoding. Run the full check before training.',
        ),
      ],
      [
        t('明确接受标准', 'Set acceptance criteria'),
        t(
          '导出验证默认关闭。可在导出时添加 `--verify`，也可以像下例一样在配方中开启验证。请准备带标签的验证集，并按任务需要调整阈值。',
          'Export verification is off by default. Add `--verify` when exporting or enable it in the recipe as shown below. Keep a labeled validation split and adjust the thresholds for your task.',
        ),
        config(
          'export:\n  bundle: true\n  verify:\n    enabled: true\n    split: validation\n    min_agreement: 0.99\n    max_f1_drop: 0.01\n    max_probability_drift: 0.05',
        ),
        t(
          '检查每个任务的答案一致率、F1 降幅和最大概率漂移。导出验证衡量重载前后是否一致。模型的业务质量还需要用独立测试集评估。',
          'Check per-task agreement, F1 drop and maximum probability drift. Export verification compares predictions before and after reloading. Evaluate task quality separately on a held-out set.',
        ),
      ],
      [
        t('检查交付包', 'Inspect the bundle'),
        t(
          '在实战一的 puzuo-sandbox 中，若已导出则直接检查文件。如需首次导出，执行下列第一条命令。仅使用允许随包提供的示例请求。',
          'In the Lab 1 sandbox, inspect the existing export or run the first command to create it. Include only sample requests that can be distributed.',
        ),
        sh(
          'puzuo export outputs/routed/v1 --verify --bundle --sample request.json\npuzuo infer --model outputs/routed/v1/export --request request.json',
        ),
        code(
          'text',
          'export/\n  manifest.json\n  model.safetensors\n  decision_head.safetensors\n  model_card.json\n  requirements.txt\n  request.json\n  response.json\n  reports/verification.json',
        ),
        t(
          '以上节选自三头模型的导出目录。交付时复制完整目录，包括分词器和配置。先看验证报告的 passed，再用接收端环境运行样例请求。',
          'This is a subset of the three-head export. Transfer the whole directory, including tokenizer and configuration. Check passed in the verification report and replay a sample request on the receiving system.',
        ),
        link('commands/export'),
      ],
      [
        t('注册版本与本地服务', 'Registry and local serving'),
        t(
          '导出目录可以注册为本地版本，再用 `puzuo serve` 提供带动态批处理的 HTTP 推理。注册会复制一份不可变的部署目录并分配版本号；推理服务默认只监听本机回环地址。',
          'Register an export directory as a local version, then serve HTTP inference with bounded dynamic batching through puzuo serve. Registration copies an immutable deployment directory and assigns a version. The server binds to loopback by default.',
        ),
        sh(
          'puzuo models register outputs/routed/v1/export --name routed\npuzuo models show routed/v1\npuzuo serve routed/v1 --port 8090 --batch-size 8 --wait-ms 5 --concurrency 64',
        ),
        sh(
          "curl -s http://127.0.0.1:8090/health\ncurl -s http://127.0.0.1:8090/predict -H 'Content-Type: application/json' --data-binary @request.json",
        ),
        t(
          '`/predict` 接受单条请求，`/batch` 接受数组，`/metrics` 输出计数，`/docs` 提供接口说明。绑定非回环地址时必须设置 `PUZUO_SERVE_TOKEN`，客户端通过 `Authorization: Bearer <token>` 访问。',
          '`/predict` accepts one request, `/batch` accepts an array, `/metrics` exposes counters and `/docs` describes the API. Binding beyond loopback requires `PUZUO_SERVE_TOKEN`, sent by clients as `Authorization: Bearer <token>`.',
        ),
        link('commands'),
      ],
    ],
    troubleshooting: [
      t('检查报错与排查步骤', 'Troubleshooting'),
      t(
        '先缩小问题范围。以下示例在实战一的 puzuo-sandbox 运行。每次只改一个条件，确认错误消失后再训练。',
        'Narrow down the failure from the Lab 1 sandbox. Change one thing at a time and check again before training.',
      ),
      [
        t('安装或启动失败', 'Installation or startup issues'),
        table(
          [t('现象', 'Symptom'), t('先检查', 'Check first')],
          [
            [
              '`No matching distribution found`',
              t(
                '运行 `python --version` 确认至少为 3.11。若软件源只有旧版铺作，改用源码安装。若缺失的是 PyTorch，检查平台和安装源是否匹配。',
                'Run `python --version` and check for Python 3.11 or newer. Use the source checkout if the index only offers older Puzuo releases. For PyTorch, check the platform and package index.',
              ),
            ],
            [
              '`puzuo: command not found`',
              t(
                '重新激活虚拟环境，运行 `python -m pip show puzuo` 查看安装位置。',
                'Reactivate the environment and run `python -m pip show puzuo` to check its installation path.',
              ),
            ],
            [
              '`examples/offline_demo.py`',
              t(
                '确认已克隆框架仓库，并在包含 `examples/` 的目录执行命令。只安装 wheel 时没有示例脚本。',
                'Run from the framework checkout containing `examples/`. The wheel omits the demo scripts.',
              ),
            ],
            [
              '`FileExistsError`',
              t(
                '离线示例需要新建工作目录。已有 `puzuo-sandbox` 时，换一个目录名或直接打开原来的工作台。',
                'The demo creates a new workspace. Use a new name or open your existing `puzuo-sandbox` in the workbench.',
              ),
            ],
          ],
        ),
        link('installation'),
      ],
      [
        t('判断失败发生在哪一层', 'Identify the failing stage'),
        sh(
          'puzuo check recipes/routed/model.yaml --scope recipe\npuzuo check recipes/routed/model.yaml --scope data\npuzuo check recipes/routed/model.yaml --scope train --json',
        ),
        t(
          '先核对字段和组件组合，再验证样本，最后检查实际训练路径。只预览一条样本时，省略 --scope。',
          'Check fields and component combinations, then samples, then training readiness. Omit --scope when previewing an individual record.',
        ),
      ],
      [
        t('同时出现 head 和 heads', 'Both head and heads are present'),
        code('text', '[recipe.invalid] use head for shared scoring or heads for independent task branches'),
        t(
          '检查 extends 指向的父配方。子文件即便没有写 head，也可能继承父文件的共享头。把共享配置移到不含评分头的 base 文件，两种评分方式分别继承它。',
          'Check the parent recipe in extends. A child can inherit head even if it never declares one. Move common fields to a base with no head declaration and let each variant extend it.',
        ),
        link('tutorial'),
      ],
      [
        t('组件的输入不匹配', 'Mismatched component inputs'),
        table(
          [t('现象', 'Symptom'), t('原因和处理', 'Cause and action')],
          [
            [
              'task.score_only',
              t(
                'ordinal 只支持有序等级。noul 可以选择 linear。',
                'ordinal expects an ordered score. Choose linear for noul.',
              ),
            ],
            [
              'readout.candidate_features',
              t(
                '候选头需要逐候选向量。多选一可使用 candidate-last，或保留问题向量并改用问题级头。',
                'Candidate heads need per-option vectors. For a choice use candidate-last or keep question vectors and use a question-level head.',
              ),
            ],
            [
              'hidden_size',
              t(
                '核对投影输出宽度与下游需要的特征维度，尤其是共享权重和残差分支。',
                'Check projection widths and downstream input sizes, especially for shared weights and residual paths.',
              ),
            ],
          ],
        ),
        sh(
          'puzuo components show heads/ordinal --json\npuzuo components compatible --readout candidate-last --backbone qwen3',
        ),
      ],
      [
        t('数据检查通过但结果异常', 'Valid data but unexpected predictions'),
        sh('puzuo check recipes/routed/model.yaml --split validation --line 1'),
        t(
          '对照原始材料核对题目、选项键、等级顺序和取分位置。核查训练与验证的重叠，确认评估用的是同一组标签定义和同一个检查点。',
          'Compare the prompt, option keys, level order and scoring positions against the source. Check split overlap, label mappings and checkpoint selection.',
        ),
      ],
      [
        t('显存或导出失败', 'Memory or export failure'),
        t(
          '先减小每卡批量，单独测量长样本。若只在导出时报错，检查所选格式能否表示整张图，并核对原始基座和组件版本。',
          'Reduce the per-device batch and profile long records separately. For export-only failures, check whether the format supports the entire graph and verify the base and component versions.',
        ),
        link('planning'),
        link('delivery'),
      ],
    ],
  }
}
