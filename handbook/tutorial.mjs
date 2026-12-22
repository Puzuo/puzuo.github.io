// All snippets are loaded from the same public files as the examples on the home page.
export function lessons({ t, link, code, table, read }) {
  const sh = (text) => code('bash', text)
  const terminal = (text) => code('text', text)
  const file = (id, name = 'model.yaml') => {
    const path = 'recipes/' + id + '/' + name
    const url = '/tutorial/' + path
    const body = read('content/public' + url)
    const download = (process.env.SITE_BASE || '/') + url.slice(1)
    return [
      '**' +
        path +
        '**　<a href="' +
        download +
        '" download="' +
        name +
        '">' +
        t('下载文件', 'Download') +
        '</a>',
      code(name.endsWith('.yaml') ? 'yaml' : 'jsonl', body),
    ]
  }
  const tip = (title, text) => '::: tip ' + title + '\n' + text + '\n:::'
  const sandbox = t(
    '以下命令在上一节创建的 puzuo-sandbox 目录中执行。',
    'Run the commands below inside puzuo-sandbox from the previous lesson.',
  )
  return {
    tutorial: [
      t('实战一 · 组装多任务模型', 'Lab 1 · Multi-task assembly'),
      t(
        '你将用相同的训练数据和小型 Qwen3 主干训练两个审核模型。第一个模型共享线性评分头，第二个模型为每种任务配置独立的头，并改变选择题的损失。最后对比两个版本并验证导出。',
        'Train two review models on the same data and tiny Qwen3 backbone. Start with a shared linear head. Then give each task its own head and change the choice loss. Compare runs and verify the exported model.',
      ),
      [
        t('准备工作目录', 'Create a workspace'),
        t(
          '先按快速开始安装框架。以下命令使用 Bash，在框架源码根目录执行。脚本生成随机初始化的微型权重、三条训练记录、一条验证记录和推理请求。无需下载模型。',
          'Install Puzuo as described in Quickstart. Run these Bash commands from the framework checkout. The script creates random tiny weights, three training records, one validation record and a sample request. No model download is needed.',
        ),
        link('quickstart'),
        sh(
          'python examples/offline_demo.py ./puzuo-sandbox\ncd puzuo-sandbox\nmkdir -p recipes/base recipes/shared recipes/routed',
        ),
        tip(
          t('已经跑过离线示例？', 'Already ran the offline example?'),
          t(
            '如果已有 puzuo-sandbox，请跳过第一行，直接进入目录。示例脚本不会覆盖现有目录。本教程新建三个子目录，不改原来的 triage 和 matching 配方。',
            'If puzuo-sandbox exists, skip the first line. The script refuses to overwrite it. The three new folders keep triage and matching intact.',
          ),
        ),
        t(
          '下文的相对路径都从 puzuo-sandbox 开始。把每段 YAML 保存到标出的文件中。',
          'Stay in puzuo-sandbox. Save each YAML block at the indicated path.',
        ),
      ],
      [
        t('抽出公共配置', 'Define the shared settings'),
        ...file('base'),
        t(
          '两版模型都从同一套权重开始。question-mean 将每道题的词元特征取均值，生成供评分头使用的向量。LoRA 更新主干中的低秩适配器，评分头也参与训练。',
          'Both models start with the same weights. The question-mean readout averages token features for each question into one vector. LoRA trains low-rank adapters in the backbone alongside the heads.',
        ),
        t(
          '相对路径由声明它的文件决定。这里的 ../../data/train.jsonl 从 recipes/base/ 出发，最终读到工作目录下的 data/train.jsonl。',
          'Paths resolve from the file that declares them. From recipes/base/, ../../data/train.jsonl points to data/train.jsonl in this workspace.',
        ),
      ],
      [
        t('定义两个网络', 'Define both models'),
        ...file('shared'),
        t(
          '先让三种题型共用一个线性层。再定义另一份继承同一公共配置的配方，按题型分发特征。',
          'Start with one shared linear layer. In a second recipe, inherit the same base and route features by task type.',
        ),
        ...file('routed'),
        table(
          [t('问题', 'Question'), t('分支', 'Branch'), t('为什么这样选', 'Reason')],
          [
            [
              t('需要复核吗', 'Review needed?'),
              'noul → linear',
              t('二分类只需区分两个答案。', 'Binary decision with two outcomes.'),
            ],
            [
              t('接下来做什么', 'Next action'),
              'choice → mlp',
              t(
                '用隐藏层区分多个行动，只有这个分支使用 focal 损失。',
                'A hidden layer distinguishes actions. Only this branch uses focal loss.',
              ),
            ],
            [
              t('紧急程度', 'Urgency'),
              'score → ordinal',
              t('等级之间有低、中、高的顺序。', 'Urgency has a natural low-to-high order.'),
            ],
          ],
        ),
        t(
          '两个文件都继承 base。若让 routed 继承 shared，合并后会同时存在 head 和 heads，触发互斥检查。独立评分头仍共享主干，修改一个任务的损失可能影响其他任务。',
          'Both files extend base. Extending shared from routed would leave both head and heads in the resolved recipe. They are mutually exclusive. The backbone is shared, so changing one loss can affect other tasks.',
        ),
      ],
      [
        t('先检查输入和分支', 'Inspect inputs and branches'),
        sh(
          'puzuo check recipes/shared/model.yaml\npuzuo check recipes/routed/model.yaml\npuzuo check recipes/routed/model.yaml --split train --line 1',
        ),
        t(
          '在完整检查的 Data 区域，你应该看到下面的计数。每条材料有三个问题，所以三条训练记录产生九个训练视图。最后一条命令单独展示第一条记录的提示词和取分位置。',
          'Look for these counts under Data in the full check. Each record contains three questions, producing nine training views from three records. The last command inspects the first prompt and scoring positions.',
        ),
        terminal('Split        Records  Views\ntrain              3      9\nvalidation         1      3'),
        t(
          '试一次有意的错误。下面的覆盖仅对当前命令生效，预期返回非零退出码。',
          'Try an intentional error. This override applies only to the command below. Expect a nonzero exit status.',
        ),
        sh('puzuo check recipes/routed/model.yaml --set heads.noul=ordinal'),
        terminal(
          "[recipe.invalid] heads.noul: ordinal cannot score this task.\nCheck task and readout requirements ['task.score_only']",
        ),
        t(
          'ordinal 需要有序评分任务。保留二分类时用 linear，去掉临时覆盖即可继续。',
          'An ordinal head requires an ordered scoring task. Keep linear for the binary branch and omit the override to continue.',
        ),
      ],
      [
        t('训练并核对实际计划', 'Train and check the plan'),
        sh(
          'puzuo train recipes/shared/model.yaml --device cpu\npuzuo train recipes/routed/model.yaml --device cpu',
        ),
        t(
          '以下是这两份配方在本地离线示例的一次运行记录。训练视图、批量和更新次数相同。可训练参数量不同，可以用它确认新分支进入了训练。',
          'The local offline example produced these counts. The number of views, batch size and optimizer steps stayed the same. The trainable parameter count changed when the new branches entered training.',
        ),
        table(
          [t('检查项', 'Check'), 'shared', 'routed'],
          [
            [t('可训练参数', 'Trainable parameters'), '24,544', '35,432'],
            [t('优化器步数', 'Optimizer steps'), '5', '5'],
            [t('版本目录', 'Run directory'), 'outputs/shared/v1', 'outputs/routed/v1'],
          ],
        ),
        t(
          '本例每批两个视图，最后一批只有一个，训练一轮共更新五次。若终端显示 v2 等新版本，请替换下文路径。',
          'Each batch has two views except the last, which has one. One epoch takes five updates. Substitute the actual version printed by your run below.',
        ),
      ],
      [
        t('比较验证结果', 'Compare validation results'),
        sh(
          'puzuo evaluate outputs/shared/v1 --split validation --output outputs/shared/v1/reports/val.json\npuzuo evaluate outputs/routed/v1 --split validation --output outputs/routed/v1/reports/val.json\npuzuo runs compare outputs/shared/v1 outputs/routed/v1 --split validation',
        ),
        t(
          '先看 Configuration 中的 head.graph.branches，确认三个分支和隐藏层宽度。再逐任务查看验证结果。两个版本同时改变了评分头和损失，训练损失不可直接比较。',
          'Inspect head.graph.branches in Configuration to verify the branches and hidden width. Then inspect validation results per task. Both the heads and the loss changed, so training losses are not directly comparable.',
        ),
        tip(
          t('如何做一次可解释的对比', 'For an interpretable comparison'),
          t(
            '随机主干和一条验证记录只够检查流程。换成真实权重和独立验证集，先从 routed 中删去 task_losses 这一段，仅比较评分头。再固定评分头，对比是否使用 focal。',
            'Random weights and a single validation record only test the workflow. With real weights and held-out data, first remove task_losses from routed to isolate the heads. Then keep the heads fixed and vary the loss.',
          ),
        ),
      ],
      [
        t('导出后重载测试', 'Reload and verify'),
        sh(
          'puzuo export outputs/routed/v1 --verify --bundle --sample request.json\npuzuo infer --model outputs/routed/v1/export --request request.json',
        ),
        t(
          '查看 export/reports/verification.json 的 passed 字段。再核对推理响应中 usage.answered_questions 为 3，并且 answers 包含 needs_review、next_action、priority。预测的具体数值不作为通过条件。',
          'Check passed in export/reports/verification.json. In the response, verify that usage.answered_questions is 3 and that answers contains needs_review, next_action and priority. Do not rely on exact prediction values.',
        ),
        link('delivery'),
        link('own-data'),
      ],
    ],
    'own-data': [
      t('实战二 · 换成自己的数据', 'Lab 2 · Bring your own data'),
      t(
        '把上一节的三任务审核改成发票复核二分类。先构造最小数据集，再替换为业务样本。',
        'Turn the previous lab into a binary invoice-review task. Start with a tiny dataset before substituting your records.',
      ),
      [
        t('建立数据目录', 'Set up the files'),
        sandbox,
        link('tutorial'),
        sh('mkdir -p recipes/review'),
        t(
          '准备两个 JSONL 文件。下面每一行都是一个完整的 JSON 对象，复制时保留换行。',
          'Create two JSONL files. Each line is a complete JSON object. Preserve the line breaks.',
        ),
        ...file('review', 'train.jsonl'),
        ...file('review', 'validation.jsonl'),
      ],
      [
        t('核对标签', 'Check the labels'),
        table(
          [t('字段', 'Field'), t('约定', 'Contract')],
          [
            [
              'state',
              t(
                '材料内容。相同材料应放在同一个数据划分内。',
                'The material to inspect. Keep identical cases in one split.',
              ),
            ],
            [
              'questions.review',
              t(
                'review 是自定义问题 ID。type 决定任务，criteria 解释答案。',
                'review is a user-defined ID. type selects the task and criteria explains its answers.',
              ),
            ],
            [
              'targets.review',
              t(
                '和问题 ID 对齐，二分类使用 JSON 布尔值 true 或 false。',
                'Match the question ID. Use a JSON boolean for this binary task.',
              ),
            ],
          ],
        ),
        t(
          '推理时去掉 targets，保留问题定义和选项。若把 review 改为其他名称，训练标签和下游读取答案的代码也要一起改。',
          'Omit targets at inference but retain questions and criteria. If you rename review, update targets and the application reading the answer too.',
        ),
      ],
      [
        t('继承设置并指定文件', 'Point the recipe to your data'),
        ...file('review'),
        t(
          'train.jsonl 与新配方在同一目录。继承的主干路径仍然相对 base 解析。tasks 限定为 noul，确保训练预览只显示复核问题。',
          'The new data files sit next to this recipe. The inherited backbone path still resolves from base. Restrict tasks to noul and verify that the preview contains only the review question.',
        ),
      ],
      [
        t('验证、预览、训练', 'Validate, preview and train'),
        sh(
          'puzuo data validate recipes/review/model.yaml\npuzuo data preview recipes/review/model.yaml --split validation --line 1\npuzuo check recipes/review/model.yaml\npuzuo train recipes/review/model.yaml --device cpu',
        ),
        t(
          '验证报告应显示训练 2 条、验证 1 条。预览中检查两张发票的编号和 Yes / No 的映射。只有数据验证通过还不够，check 还会检查模型形状和组件。',
          'Expect two training records and one validation record. Check the invoice numbers and Yes/No mapping in the preview. The full check also tests shapes and components.',
        ),
      ],
      [
        t('扩大数据规模前', 'Before scaling up'),
        t(
          '按客户、工单或来源文档分组划分数据，防止同一材料出现在训练和验证中。先检查正负类比例，再决定重点观察误报还是漏报。把权重替换成本地 Qwen3 目录后重新运行检查。',
          'Split by customer, case or source document to avoid leakage. Check class balance and decide whether false positives or false negatives matter more. Recheck after switching to local Qwen3 weights.',
        ),
        link('guide'),
        link('troubleshooting'),
      ],
    ],
  }
}
