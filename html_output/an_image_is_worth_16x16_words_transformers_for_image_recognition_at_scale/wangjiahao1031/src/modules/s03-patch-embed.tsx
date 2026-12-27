import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';

import { FoldNote } from './ui-fold';
/**
 * 章节 2：一张 224×224 的图，怎样一步步变成 Transformer 的输入序列。
 * 四步严格按 Eq.1 的顺序：切块 → 展平 → 乘 E 得 patch embedding → 在最前面 prepend class token。
 * 数字都是真实的（14×14=196、16×16×3=768），矩阵里的数值是示意。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';
const D = 768;
const IMG = 224;

type StepKey = 'cut' | 'flat' | 'proj' | 'cls';

const STEPS: { k: StepKey; n: string; label: string }[] = [
  { k: 'cut', n: '①', label: '切块' },
  { k: 'flat', n: '②', label: '展平' },
  { k: 'proj', n: '③', label: '线性投影' },
  { k: 'cls', n: '④', label: '插入 class' },
];

function picColor(fx: number, fy: number): string {
  if (Math.hypot(fx - 0.79, fy - 0.2) < 0.1) return '#f3c969';
  if (fy < 0.55) return '#cfe0ea';
  let c = '#9fc3a8';
  if (fx > 0.06 && fx < 0.36 && fy > 0.26 && fy < 0.62) c = '#76906a';
  if (fx > 0.42 && fx < 0.93 && fy > 0.34 && fy < 0.62) c = '#5f7d57';
  if (fx > 0.18 && fx < 0.35 && fy > 0.55 && fy < 0.9) c = '#b98a5a';
  if (fx > 0.6 && fx < 0.645 && fy > 0.58) c = '#6b4a2f';
  if (Math.hypot(fx - 0.62, fy - 0.64) < 0.085) return '#4e7c4a';
  return c;
}

/** 一块 P×P 的像素放大图：每格是一个像素，颜色取自样图。 */
function PixelBlock({ size, p, r, c, g }: { size: number; p: number; r: number; c: number; g: number }) {
  const cell = size / p;
  return (
    <svg viewBox={`0 0 ${size + 2} ${size + 2}`} style={{ width: size, height: size, display: 'block' }}
      role="img" aria-label={`第 ${r + 1} 行第 ${c + 1} 块的 ${p}×${p} 像素`}>
      {Array.from({ length: p * p }).map((_, i) => {
        const ri = Math.floor(i / p);
        const ci = i % p;
        return (
          <rect key={i} x={ci * cell + 1} y={ri * cell + 1} width={Math.max(1, cell - 1.6)} height={Math.max(1, cell - 1.6)}
            fill={picColor((c + (ci + 0.5) / p) / g, (r + (ri + 0.5) / p) / g)} />
        );
      })}
    </svg>
  );
}

export function S03PatchEmbed() {
  const [patch, setPatch] = useState<16 | 32>(16);
  const [step, setStep] = useState<StepKey>('cut');
  const [selected, setSelected] = useState(7 * 14 + 3);

  const g = IMG / patch;
  const tokens = g * g;
  const flat = patch * patch * 3;
  const selR = Math.floor(selected / g);
  const selC = selected % g;
  const cell = 372 / g;

  const dims = `N = ${IMG}² / ${patch}² = ${tokens}`;

  return (
    <div style={{ position: 'relative', display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      {/* ---------- 左：图像与切块 ---------- */}
      <div style={{ flex: '0 0 auto', width: 392 }}>
        <svg viewBox="0 0 376 376" style={{ width: 376, height: 376, display: 'block' }}
          role="img" aria-label={`${g}×${g} 的切块网格`}>
          {Array.from({ length: tokens }).map((_, i) => {
            const r = Math.floor(i / g);
            const c = i % g;
            return (
              <rect key={i} x={c * cell + 2} y={r * cell + 2} width={cell - 1.2} height={cell - 1.2}
                fill={picColor((c + 0.5) / g, (r + 0.5) / g)}
                stroke="rgba(255,255,255,0.6)" strokeWidth="0.9"
                style={{ cursor: 'pointer' }}
                onClick={() => setSelected(i)} />
            );
          })}
          <rect x={selC * cell + 2} y={selR * cell + 2} width={cell - 1.2} height={cell - 1.2}
            fill="none" stroke={ORANGE} strokeWidth="4" pointerEvents="none" />
        </svg>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8 }}>
          {([16, 32] as const).map((p) => (
            <button key={p} onClick={() => { setPatch(p); setSelected(Math.round(((p === 16 ? 14 : 7) ** 2) * 0.58)); }} aria-pressed={patch === p}
              style={{
                fontSize: 22, padding: '5px 14px', borderRadius: 8, cursor: 'pointer',
                border: `2px solid ${patch === p ? ORANGE : LINE}`,
                background: patch === p ? '#fff2e8' : '#fff', color: INK, fontWeight: patch === p ? 700 : 500,
              }}>
              P = {p}
            </button>
          ))}
          <span style={{ fontSize: 20, color: MUTED }}>点任意一块</span>
        </div>
      </div>

      {/* ---------- 右：四步链条 ---------- */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          {STEPS.map((s) => {
            const on = s.k === step;
            return (
              <button key={s.k} onClick={() => setStep(s.k)} aria-pressed={on}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6, fontSize: 22, padding: '7px 20px',
                  borderRadius: 10, cursor: 'pointer', whiteSpace: 'nowrap', flex: 'none',
                  border: `2px solid ${on ? BLUE : LINE}`,
                  background: on ? '#eef3fb' : '#fff', color: on ? BLUE : INK,
                  fontWeight: on ? 700 : 500,
                }}>
                <span style={{ color: on ? BLUE : MUTED }}>{s.n}</span>{s.label}
              </button>
            );
          })}
        </div>
        <div style={{ fontSize: 20, color: MUTED }}>
          四步是串联的，不是并列：<span style={{ color: INK }}>先有 {tokens} 个 patch 嵌入，再 prepend class，位置嵌入最后加</span>
        </div>

        <div style={{
          flex: 1, minHeight: 0, border: `2px solid ${LINE}`, borderRadius: 14,
          background: '#fbfcfe', padding: '14px 20px', display: 'flex', gap: 22,
        }}>
          {/* 切块 */}
          {step === 'cut' ? (
            <>
              <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <PixelBlock size={196} p={patch} r={selR} c={selC} g={g} />
                <div style={{ fontSize: 19, color: MUTED, textAlign: 'center' }}>
                  第 {selR + 1} 行第 {selC + 1} 块 · {patch}×{patch} 像素
                </div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 24, color: INK, lineHeight: 1.45 }}>
                <div style={{ fontSize: 28, fontWeight: 700 }}>
                  把照片裁成 {g}×{g} 张小张，一人一张
                </div>
                <div>
                  {IMG} ÷ {patch} = <span style={{ color: BLUE, fontWeight: 700 }}>{g}</span>
                  <span style={{ color: MUTED }}>（宽 {g} 列、高 {g} 行，正好整除、不留边）</span>
                </div>
                <div>
                  每块装 {patch}×{patch} 个像素 × 3 个通道 = <span style={{ color: BLUE, fontWeight: 700 }}>{flat}</span> 个数
                </div>
                <div style={{ color: MUTED, fontSize: 22 }}>
                  编号按行优先（raster 顺序）：左上第一块是 1 号，向右走完一行再换下一行 ——
                  序列里块的先后就是从这来的，和图像的空间结构无关。
                </div>
                <div style={{ marginTop: 'auto', fontSize: 23, color: INK }}>
                  切完得到 <span style={{ fontWeight: 700 }}>{tokens}</span> 块；切块这一步本身没有可学参数。
                </div>
              </div>
            </>
          ) : null}

          {/* 展平 */}
          {step === 'flat' ? (
            <>
              <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <svg viewBox={`0 0 ${patch * 9 + 2} ${patch * 9 + 2}`} style={{ width: 176, height: 176, display: 'block', background: '#f5f8f0', borderRadius: 8 }}
                  role="img" aria-label={`${patch}×${patch} 块按行优先展平`}>
                  {Array.from({ length: patch * patch }).map((_, i) => {
                    const ri = Math.floor(i / patch);
                    const ci = i % patch;
                    return (
                      <rect key={i} x={ci * 9 + 1} y={ri * 9 + 1} width={8.2} height={8.2}
                        fill={picColor(selC / g + (ci + 0.5) / (patch * g), selR / g + (ri + 0.5) / (patch * g))} />
                    );
                  })}
                  <line x1={1} y1={1} x2={patch * 9 - 1} y2={1} stroke={ORANGE} strokeWidth="3" />
                </svg>
                <div style={{ fontSize: 19, color: MUTED, textAlign: 'center' }}>同一块：逐行读数</div>
              </div>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>
                  每人把自己那张摊平成一串 {flat} 个数，{tokens} 人正好并成一张表
                </div>
                <svg viewBox="0 0 620 132" style={{ width: '100%', maxWidth: 620, height: 132, display: 'block' }}
                  role="img" aria-label="三个 patch 各展平成 768 维，叠成矩阵">
                  {[0, 1, 2].map((row) => (
                    <g key={row}>
                      <rect x={2} y={row * 42 + 4} width={96} height={32} rx="5"
                        fill={picColor((row + 0.5) / g, 0.5 / g)} stroke={LINE} />
                      <text x={122} y={row * 42 + 27} fontSize="19" fill={MUTED}>→</text>
                      <rect x={146} y={row * 42 + 4} width={462} height={32} rx="5"
                        fill="#e9eef8" stroke={LINE} />
                      <text x={158} y={row * 42 + 27} fontSize="18" fill={MUTED}>
                        {flat} 个数（先按行、再按通道）
                      </text>
                    </g>
                  ))}
                  <text x={2} y={128} fontSize="18" fill={MUTED}>3 行示意，实际 {tokens} 行</text>
                </svg>
                <div style={{ fontSize: 22, color: MUTED, lineHeight: 1.45, marginTop: 'auto' }}>
                  展平是纯 reshape，不丢信息也不学参数；此时每行还是「原始像素」，不是模型能直接用的特征。
                </div>
              </div>
            </>
          ) : null}

          {/* 投影 */}
          {step === 'proj' ? (
            <>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>
                  乘一个可学习矩阵 <SymbolHint meaning="E：把展平的像素块映射到模型宽度 D 的线性投影，训练学出来，所有块共用同一个。">E</SymbolHint>
                  <span style={{ fontSize: 22, color: MUTED }}>（{flat}×{D}），把一串数字压成一句 D 维的描述</span>
                </div>
                <svg viewBox="0 0 660 170" style={{ width: '100%', maxWidth: 660, height: 170, display: 'block' }}
                  role="img" aria-label="N×768 乘 768×768 得 N×768">
                  <rect x={4} y={30} width={120} height={112} rx="6" fill="#e9eef8" stroke={BLUE} strokeWidth="2" />
                  <text x={64} y={82} fontSize="22" fill={INK} textAnchor="middle" fontWeight="700">{tokens}×{flat}</text>
                  <text x={64} y={112} fontSize="18" fill={MUTED} textAnchor="middle">展平后的块</text>

                  <text x={148} y={92} fontSize="30" fill={MUTED}>×</text>

                  <rect x={186} y={30} width={120} height={112} rx="6" fill="#fff2e8" stroke={ORANGE} strokeWidth="2" />
                  <text x={246} y={82} fontSize="22" fill="#92400e" textAnchor="middle" fontWeight="700">{flat}×{D}</text>
                  <text x={246} y={112} fontSize="18" fill={MUTED} textAnchor="middle">E（可学习）</text>

                  <text x={330} y={92} fontSize="30" fill={MUTED}>=</text>

                  <rect x={368} y={30} width={120} height={112} rx="6" fill="#e7f5ee" stroke={GREEN} strokeWidth="2" />
                  <text x={428} y={82} fontSize="22" fill="#1c6b46" textAnchor="middle" fontWeight="700">{tokens}×{D}</text>
                  <text x={428} y={112} fontSize="18" fill={MUTED} textAnchor="middle">patch embedding</text>

                  <text x={520} y={70} fontSize="19" fill={MUTED}>每行独立投影</text>
                  <text x={520} y={98} fontSize="19" fill={MUTED}>所有块共用 E</text>
                </svg>
                <div style={{ fontSize: 21, color: MUTED, lineHeight: 1.45 }}>
                  {flat === D
                    ? `P=${patch} 时 ${flat}=${D}，输入输出同宽 —— 但 E 不是单位阵，它照样在重新组合这 ${flat} 个数。`
                    : `P=${patch} 时 ${flat} 维被压到 ${D} 维：投影在这里同时起到降维作用。`}
                </div>
                <div style={{
                  marginTop: 'auto', paddingLeft: 12, borderLeft: `3px solid ${ORANGE}`,
                  fontSize: 19, color: MUTED, lineHeight: 1.42,
                }}>
                  <span style={{ color: INK, fontWeight: 700 }}>等价写法：</span>
                  kernel = stride = {patch} 的卷积干的是同一件事 —— 不重叠、每个窗口出一个 {D} 维向量，
                  卷积核权重摊平后就是 E。
                </div>
              </div>
              <div style={{ flex: '0 0 auto', width: 420, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 22, color: INK, lineHeight: 1.45 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: BLUE }}>为什么必须有这一步？</div>
                <div><span style={{ color: MUTED }}>1 长度：</span>像素级序列是 224×224 = 50,176 个 token，注意力 O(N²) 撑不住；切块后只剩 {tokens}。</div>
                <div><span style={{ color: MUTED }}>2 宽度：</span>Transformer 每层宽度恒为 D，输入的 {flat} 维张量必须先映射到 D。</div>
                <div><span style={{ color: MUTED }}>3 可学习：</span>E 由训练得到，把「像素」变成「特征」；同一矩阵作用于每块（权重共享）。</div>
              </div>
            </>
          ) : null}

          {/* 插入 class */}
          {step === 'cls' ? (
            <>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 26, fontWeight: 700, color: INK }}>
                  再请一位<span style={{ color: ORANGE }}>没有照片的主持人</span>入座，坐最前面
                </div>
                <svg viewBox="0 0 660 150" style={{ width: '100%', maxWidth: 660, height: 150, display: 'block' }}
                  role="img" aria-label="class token 插在序列第 0 位">
                  <rect x={4} y={26} width={62} height={96} rx="6" fill="#fff2e8" stroke={ORANGE} strokeWidth="3" />
                  <text x={35} y={72} fontSize="17" fill="#92400e" textAnchor="middle" fontWeight="700">class</text>
                  <text x={35} y={94} fontSize="15" fill={MUTED} textAnchor="middle">x_class</text>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <rect key={i} x={76 + i * 46} y={26} width={40} height={96} rx="5" fill="#e7f5ee" stroke={GREEN} strokeWidth="1.6" />
                  ))}
                  <text x={76 + 8 * 46 + 10} y={80} fontSize="22" fill={MUTED}>…</text>
                  <text x={4} y={23} fontSize="17" fill={MUTED}>第 0 位</text>
                  <text x={150} y={142} fontSize="18" fill={MUTED}>共 {tokens} 个 patch embedding（左起第 1 位开始）</text>
                </svg>
                <div style={{ display: 'flex', gap: 26, fontSize: 23, color: INK }}>
                  <div>序列长度 {tokens} → <span style={{ color: BLUE, fontWeight: 700 }}>{tokens + 1}</span></div>
                  <div style={{ color: MUTED }}>位置嵌入再统一加在这 {tokens + 1} 个向量上</div>
                </div>
                <div style={{ marginTop: 'auto', fontSize: 22, color: MUTED, lineHeight: 1.45 }}>
                  顺序：<span style={{ color: INK }}>切块 → 展平 → 乘 E → prepend class → 加位置嵌入</span>。
                  主持人不过 E，一开始就是 D 维。
                </div>
              </div>
              <div style={{ flex: '0 0 auto', width: 330, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 22, color: INK, lineHeight: 1.45 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: ORANGE }}>这一步在干什么</div>
                <div style={{ color: MUTED }}>
                  不改变 patch 的个数或维度，只是多开一个「汇总位」；下一页讲它怎么收信息。
                </div>
                <div style={{ marginTop: 'auto', fontSize: 22 }}>
                  维度对照：{tokens} 个 <span style={{ fontWeight: 700 }}>{D}</span> 维 patch + 1 个 <span style={{ fontWeight: 700 }}>{D}</span> 维 class。
                </div>
              </div>
            </>
          ) : null}
        </div>

        <div style={{ fontSize: 22, color: MUTED }}>
          {dims}　·　单块 {patch}×{patch}×3 = {flat} 维　·　D = {D}
        </div>
      </div>

      <FoldNote
        label="实验约束与陷阱"
        items={[
          "P=16 时 P²·C=768 恰好等于 D=768，只是数值巧合；E 是可学习的投影矩阵，不是恒等映射。",
          "§3.1：序列长度与 P² 成反比 —— P 越大越省算力，但每块承载的细节被平均掉，这是精度与算力的权衡。",
          "工程实现上 E 常用 kernel=P、stride=P 的卷积落地，权重形状 (D, 3, P, P)；它与矩阵乘法严格等价，取决于「不重叠、无 padding」这两个条件，论文正文没有点出这层等价。",
        ]}
      />
    </div>
  );
}
