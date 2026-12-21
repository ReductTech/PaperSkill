import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import { FolioBook, StudyBackdrop } from './studyKit';

type Stage = 'compute' | 'consolidate' | 'update';

const STAGE_INFO: Record<Stage, { title: string; short: string; detail: string }> = {
  compute: {
    title: '① Compute（计算预期更新）',
    short: '暂存 θ_new，暂不覆写运行模型',
    detail: '按累积梯度算出高频块预期新权重 θ_new，暂不写入运行模型，使教师 LM_θ 完整保留旧记忆。',
  },
  consolidate: {
    title: '② Consolidate（冻结旧参 + 向上蒸馏）',
    short: '仅训练低频块新低秩专家 {A, B}',
    detail: '学生在低频块解锁新低秩专家 {A, B}，冻结其余全部旧参数，执行自知识播种蒸馏。',
  },
  update: {
    title: '③ Update（应用更新 + 突触修剪）',
    short: '激活 {A, B} 并重置高频旧低秩专家',
    detail: '写入 θ → θ_new，激活低频新专家 {A, B}，并清空高频旧低秩专家（突触修剪）释放容量。',
  },
};

export function ComputeConsolidateUpdate() {
  const [stage, setStage] = useState<Stage>('consolidate');
  const [dLow, setDLow] = useState<number>(64);
  const [useExpansion, setUseExpansion] = useState<boolean>(true);

  const dModel = 4096;
  const paramRatio = ((2 * dModel * dLow) / (dModel * dModel)) * 100;
  const interferenceRisk = useExpansion ? '极低（旧专家冻结隔离）' : '高（直接覆写旧权重引发遗忘）';

  const feedback = !useExpansion
    ? '关闭参数扩容后，高频记忆被迫反复挤入固定低频参数，导致旧知识被覆盖（论文 Table 1 消融中 AIME-24 跌落 1.0%）。'
    : stage === 'compute'
      ? '关键顺序：先算出预期权重 θ_new 而不立即覆盖，保证教师模型在下一步仍能忠实表达更新前的短期记忆。'
      : stage === 'consolidate'
        ? `仅优化低秩 {A, B}（占单层稠密参数 ${paramRatio.toFixed(1)}%），掩码预留保持激活参数不变。`
        : '巩固完成后执行“突触修剪”：重置高频块已转存的低秩专家，使高频书桌重获可塑性，而低频书架已稳固保存抽象知识。';

  return (
    <div className="ppt-layout sleep-split">
      <div className="sleep-canvas-box">
        <svg
          viewBox="0 0 820 500"
          role="img"
          aria-label={`记忆巩固三步协议：当前处于${STAGE_INFO[stage].title}`}
        >
          <StudyBackdrop width={820} height={500} mode="sleep" />

          {/* Top: Low-frequency receiver MoE block */}
          <rect x="38" y="42" width="744" height="172" rx="16" fill="#ffffff" stroke="#92400e" strokeWidth="3.5" />
          <text x="60" y="78" fill="#21324a" fontSize="22" fontWeight="800">
            接收端：低频 MoE 书架 MLP^(f_ℓ*)（更稳定、更大容量）
          </text>

          {/* Frozen existing experts */}
          {[1, 2, 3].map((idx) => (
            <g key={idx}>
              <FolioBook
                x={62 + (idx - 1) * 96}
                y={96}
                w={78}
                h={96}
                fill={!useExpansion && stage !== 'compute' ? '#c43f52' : '#27446e'}
                label={`W_${idx}`}
              />
              <text x={101 + (idx - 1) * 96} y="206" textAnchor="middle" fill="#68778f" fontSize="15" fontWeight="700">
                {!useExpansion ? '被覆盖' : '已冻结'}
              </text>
            </g>
          ))}

          {/* Newly expanded low-rank expert {A, B} */}
          {useExpansion ? (
            <g>
              <rect
                x="384"
                y="94"
                width="176"
                height="98"
                rx="12"
                fill={stage === 'compute' ? '#f7f6f1' : '#e4f5ec'}
                stroke={stage === 'compute' ? '#8b7355' : '#228d5c'}
                strokeWidth={stage === 'consolidate' ? 4.5 : 3}
                strokeDasharray={stage === 'compute' ? '7 5' : undefined}
              />
              <text x="472" y="132" textAnchor="middle" fill={stage === 'compute' ? '#68778f' : '#228d5c'} fontSize="21" fontWeight="800">
                新低秩专家 {'{A, B}'}
              </text>
              <text x="472" y="164" textAnchor="middle" fill="#21324a" fontSize="18" fontWeight="700">
                d_low = {dLow}（{stage === 'compute' ? '待解锁' : stage === 'consolidate' ? '蒸馏优化中' : '已激活入库'}）
              </text>
            </g>
          ) : (
            <g>
              <rect x="384" y="94" width="176" height="98" rx="12" fill="#fdecef" stroke="#c43f52" strokeWidth="3" strokeDasharray="6 4" />
              <text x="472" y="148" textAnchor="middle" fill="#c43f52" fontSize="20" fontWeight="800">
                无新增低秩位
              </text>
            </g>
          )}

          {/* Masked future slots */}
          <rect x="582" y="94" width="176" height="98" rx="12" fill="#f6f8fc" stroke="#9fb0c8" strokeWidth="2.5" strokeDasharray="6 5" />
          <text x="670" y="136" textAnchor="middle" fill="#68778f" fontSize="19" fontWeight="700">
            预分配掩码槽位
          </text>
          <text x="670" y="166" textAnchor="middle" fill="#68778f" fontSize="17" fontWeight="600">
            激活参数量不变
          </text>

          {/* Upward distillation bridge */}
          <path
            d="M 380 304 C 380 256, 472 256, 472 214"
            fill="none"
            stroke={stage === 'consolidate' ? '#228d5c' : '#27446e'}
            strokeWidth={stage === 'consolidate' ? 6 : 3.5}
            strokeDasharray="10 6"
          />
          <rect x="242" y="238" width="336" height="44" rx="12" fill="#eef3fb" stroke="#27446e" strokeWidth="2" />
          <text x="410" y="267" textAnchor="middle" fill="#27446e" fontSize="19" fontWeight="800">
            {stage === 'compute'
              ? '暂存预期梯度 Δθ，教师保持原状'
              : stage === 'consolidate'
                ? '向上知识播种：教师 LM_θ → 学生 LM_θ_exp'
                : '写入 θ_new 并修剪高频旧低秩专家'}
          </text>

          {/* Bottom: High-frequency sender block */}
          <rect x="38" y="304" width="744" height="152" rx="16" fill="#ffffff" stroke="#27446e" strokeWidth="3.5" />
          <text x="60" y="340" fill="#27446e" fontSize="22" fontWeight="800">
            发送端：高频书桌 MLP^(f_(ℓ*-1))（即将到达更新周期）
          </text>

          <rect x="62" y="358" width="240" height="78" rx="10" fill={stage === 'update' ? '#e4f5ec' : '#eef3fb'} stroke="#27446e" strokeWidth="2.5" />
          <text x="182" y="392" textAnchor="middle" fill="#21324a" fontSize="19" fontWeight="800">
            基座权重 {stage === 'update' ? 'θ_new（已生效）' : 'θ（原状态）'}
          </text>
          <text x="182" y="420" textAnchor="middle" fill="#68778f" fontSize="17" fontWeight="700">
            {stage === 'compute' ? '已预算出 θ_new' : stage === 'consolidate' ? '教师用 θ / 学生用 θ_new' : '完成基座迭代'}
          </text>

          <rect
            x="332"
            y="358"
            width="426"
            height="78"
            rx="10"
            fill={stage === 'update' ? '#f7f6f1' : '#fff4eb'}
            stroke={stage === 'update' ? '#228d5c' : '#f07e47'}
            strokeWidth="2.5"
            strokeDasharray={stage === 'update' ? '8 5' : undefined}
          />
          <text x="545" y="392" textAnchor="middle" fill={stage === 'update' ? '#228d5c' : '#9a4414'} fontSize="20" fontWeight="800">
            {stage === 'update' ? '高频旧低秩专家已清空（突触修剪完成）' : '高频近期低秩专家（存有脆弱短期记忆）'}
          </text>
          <text x="545" y="420" textAnchor="middle" fill="#68778f" fontSize="17" fontWeight="700">
            {stage === 'update' ? '腾出高频空间，准备迎接下一轮清醒输入' : '需在重置前完整转存至低频块'}
          </text>
        </svg>
      </div>

      <div className="sleep-panel">
        <h3 className="sleep-heading">切换协议阶段</h3>
        <div className="sleep-btn-row" role="group" aria-label="计算-巩固-更新三阶段">
          {(['compute', 'consolidate', 'update'] as Stage[]).map((s) => (
            <button
              key={s}
              type="button"
              className={`sleep-btn ${stage === s ? 'is-active' : ''}`}
              onClick={() => setStage(s)}
            >
              {s === 'compute' ? '1. Compute' : s === 'consolidate' ? '2. Consolidate' : '3. Update'}
            </button>
          ))}
        </div>

        <p className="sleep-text">{STAGE_INFO[stage].detail}</p>

        <div className="sleep-formula-box">
          <SymbolHint meaning="A^(f_ℓ*)：新低秩专家的下投影矩阵，维度 d × d_low，d_low 远小于隐藏维度 d。">A<sup>(f<sub>ℓ*</sub>)</sup> ∈ ℝ<sup>d×d<sub>low</sub></sup></SymbolHint>
          {' ， '}
          <SymbolHint meaning="B^(f_ℓ*)：新低秩专家的上投影矩阵，维度 d_low × d；论文附录 B 中默认 d_low = 64。">B<sup>(f<sub>ℓ*</sub>)</sup> ∈ ℝ<sup>d<sub>low</sub>×d</sup></SymbolHint>
        </div>

        <div className="sleep-btn-row" role="group" aria-label="低秩维度与扩容开关">
          {[16, 64, 128].map((dim) => (
            <button
              key={dim}
              type="button"
              className={`sleep-btn is-orange ${dLow === dim ? 'is-active' : ''}`}
              onClick={() => setDLow(dim)}
            >
              d_low = {dim}
            </button>
          ))}
          <button
            type="button"
            className={`sleep-btn ${useExpansion ? 'is-green is-active' : 'is-red is-active'}`}
            onClick={() => setUseExpansion((v) => !v)}
          >
            {useExpansion ? '参数扩容：开' : '参数扩容：关'}
          </button>
        </div>

        <div className={`sleep-feedback ${useExpansion ? 'is-success' : 'is-danger'}`} aria-live="polite">
          {feedback}
        </div>
      </div>
    </div>
  );
}
