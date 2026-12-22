export function compatibility({ t, link, table, entry }) {
  return [
    t('支持能力矩阵', 'Compatibility matrix'),
    t(
      '按模型结构选择微调和导出方式。这里的支持范围来自内置组件和配方约束，实际组合还取决于权重、插件、硬件和依赖。',
      'Choose a tuning strategy and export format by architecture. The matrix reflects built-in component and recipe constraints. Weights, plugins, hardware and dependencies also affect compatibility.',
    ),
    [
      t('模型、训练与导出', 'Architectures, training and export'),
      t(
        '点选模型名称查看原因。全参数指文本主干的全部参数。待验证表示缺少足够的组合验证依据。',
        'Select an architecture to see its constraints. Full tuning applies to the text backbone. Unverified combinations still need validation.',
      ),
      entry('SupportMatrix'),
      t(
        '¹ 混合网络一行指内置 hybrid 配方。它的输入全部使用 embedding，必须设置 tuner 为 frozen。其他图需根据实际输入判断。',
        '¹ The hybrid row describes the bundled hybrid recipe. All inputs use embedding, so the tuner must be frozen. Other graphs depend on their input encoders.',
      ),
      link('recipes'),
    ],
    [
      t('微调和多卡条件', 'Tuning and multi-GPU conditions'),
      table(
        [t('方式', 'Method'), t('适用条件', 'Requirements')],
        [
          [
            t('冻结主干', 'Frozen backbone'),
            t(
              '保留主干权重，只优化开放的网络块和任务头。',
              'Keep backbone weights fixed and train the enabled blocks and task heads.',
            ),
          ],
          [
            'LoRA',
            t(
              '检查主干是否提供目标模块，确认目标层和秩设置。多卡通常从 DDP 开始。',
              'Confirm the target modules, layers and ranks. DDP is a common starting point for multiple GPUs.',
            ),
          ],
          [
            'FSDP2',
            t(
              '适合需要分片的全参数训练。恢复训练时保持进程数一致。',
              'Shard full-parameter training. Keep the same process count when resuming.',
            ),
          ],
          [
            'DeepSpeed',
            t(
              '需要额外依赖。ZeRO-3 需关闭梯度检查点，并为验证和保存预留完整参数空间。',
              'Install the optional dependency. For ZeRO-3, disable gradient checkpointing and allow room for full weights during validation and saving.',
            ),
          ],
        ],
      ),
      t(
        '启用编译、动态任务权重或 EMA/SWA 时使用单设备。network 计算图使用独立问题布局，不支持共享前缀打包。',
        'Use one device for compilation, dynamic task weights or EMA/SWA. Network graphs require independent question layout and cannot use shared-prefix packing.',
      ),
      link('platform') + ' · ' + link('planning'),
    ],
    [
      t('HF 与 ONNX 的导出范围', 'HF and ONNX requirements'),
      table(
        [t('检查项', 'Check'), t('支持范围', 'Scope')],
        [
          [t('主干', 'Backbone'), 'Llama, Qwen2, Qwen3, BERT, DistilBERT, ELECTRA, RoBERTa, XLM-R'],
          [
            t('读出', 'Readout'),
            t(
              'question-mean、question-last，或联合布局的 question-anchor',
              'question-mean, question-last or question-anchor with joint layout',
            ),
          ],
          [t('顺序投影', 'Sequential projection'), 'linear, layernorm, rmsnorm, dropout'],
          [t('分类头', 'Classifier'), 'linear, mlp'],
        ],
      ),
      t(
        '以上条件需要同时满足，且注意力模式与输入布局必须兼容。多主干、跳接、多层融合、序列解码和自定义计算图使用原生包。',
        'Meet all of these requirements and use compatible attention and input layouts. Use native export for multiple backbones, skip connections, layer fusion, sequence decoders and custom graphs.',
      ),
      link('delivery'),
    ],
    [
      t('如何确认自己的配方', 'Check your own recipe'),
      t(
        '先用 doctor 检查环境，再用 plan 查看实际选中的组件，并用 check 核对数据和配置。导出时通过 verify 对比重载前后的预测。',
        'Inspect the environment with doctor, review resolved components with plan and run check against your data and settings. Use export verification to compare predictions after reloading.',
      ),
      link('commands/check') + ' · ' + link('commands/export'),
    ],
  ]
}
