// Keep the public recipe names paired with searchable task descriptions.
export function recipeGroups(t) {
  return [
    [
      t('分类与评分', 'Classification and scoring'),
      'guide',
      [
        [
          'example',
          t(
            '用共享评分头判断是否复核、下一步行动和紧急程度',
            'Predict review, next action and urgency with a shared head',
          ),
        ],
        [
          'quickstart',
          t('继承基础配方，用新名称单独保存训练结果', 'Inherit the base recipe and save a separate run'),
        ],
        ['binary-classification', t('判断一个条件是否成立', 'Predict whether a condition holds')],
        ['multiple-choice', t('从候选项中选出一个答案', 'Choose one option with an MLP head')],
        [
          'ordinal-scoring',
          t('预测有顺序的等级，例如低、中、高', 'Predict ordered levels such as low, medium and high'),
        ],
        ['sequence', t('给序列中的各个位置分配标签', 'Assign labels to positions in a sequence')],
      ],
    ],
    [
      t('多任务模型', 'Multi-task models'),
      'assembly',
      [
        [
          'assembly',
          t('共享主干，为三种问题分别配置评分头', 'Share a backbone across three task-specific heads'),
        ],
        [
          'multi-task',
          t('调整各任务的训练权重并记录多种指标', 'Adjust task weights and track multiple metrics'),
        ],
        [
          'mixed-decisions',
          t(
            '联合训练多标签分类、回归和排序',
            'Train multi-label classification, regression and ranking together',
          ),
        ],
      ],
    ],
    [
      t('匹配与检索', 'Matching and retrieval'),
      'networks',
      [
        [
          'dual-tower',
          t(
            '分别编码查询和文档，计算余弦相似度',
            'Encode queries and documents separately and compare their vectors',
          ),
        ],
        [
          'siamese-retrieval',
          t(
            '用对比损失和难负样本训练双塔检索模型',
            'Train a dual-tower retriever with contrastive loss and hard negatives',
          ),
        ],
        [
          'cross-encoder',
          t('联合编码查询和文档，为候选文档重排打分', 'Score query–document pairs jointly for reranking'),
        ],
        [
          'candidate-ranking',
          t('读取每个候选项的特征，逐项打分', 'Read and score each candidate separately'),
        ],
      ],
    ],
    [
      t('图文模型', 'Vision and language'),
      'vision',
      [
        [
          'vision-language',
          t('用视觉语言模型判断图片与描述是否匹配', 'Check whether an image matches its description'),
        ],
        [
          'image-retrieval',
          t('分别提取图片与文本特征，用于图文检索', 'Encode images and captions separately for retrieval'),
        ],
        [
          'vision-fusion',
          t('使用交叉注意力融合图像和文本特征', 'Fuse image and text features with cross-attention'),
        ],
      ],
    ],
    [
      t('自定义网络', 'Custom networks'),
      'networks',
      [
        [
          'cross-model',
          t(
            '让两个主干分别处理问题和材料，再交互特征',
            'Use separate backbones for questions and evidence, then combine their features',
          ),
        ],
        [
          'hybrid',
          t(
            '堆叠 Transformer、Mamba 和 MoE，再加入交叉注意力',
            'Stack Transformer, Mamba and MoE blocks before cross-attention',
          ),
        ],
        ['textcnn', t('用卷积提取局部文本特征', 'Extract local text features with convolutions')],
        ['gqa-encoder', t('用分组查询注意力搭建编码器', 'Build an encoder with grouped-query attention')],
        [
          'gated-fusion',
          t('通过门控融合卷积和注意力分支', 'Gate features from convolution and attention branches'),
        ],
      ],
    ],
    [
      t('微调与多卡训练', 'Fine-tuning and multi-GPU training'),
      'platform',
      [
        ['frozen-backbone', t('冻结主干，训练新的评分头', 'Freeze the backbone and train a new head')],
        [
          'lora',
          t('配置 LoRA 适配器、学习率和调度器', 'Configure LoRA adapters, learning rate and scheduler'),
        ],
        [
          'full-finetuning',
          t(
            '更新全部主干参数，启用梯度检查点',
            'Update all backbone parameters with gradient checkpointing',
          ),
        ],
        ['multi-gpu', t('在两张 GPU 上使用 DDP 训练', 'Train with DDP on two GPUs')],
      ],
    ],
  ]
}
