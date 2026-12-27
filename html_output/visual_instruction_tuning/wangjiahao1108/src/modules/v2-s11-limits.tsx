import React, { useState } from 'react';

/** 06 · 边界：细粒度与语义组合的失败，作者称为「把图像当成一袋 patch」。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

type Q = 'brand' | 'strawberry';

export const V2Limits: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [q, setQ] = useState<Q>('strawberry');
  const [grid, setGrid] = useState(false);

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      {/* 冰箱 */}
      <div style={{ flex: '0 0 600px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <svg viewBox="0 0 600 470" style={{ width: 600, height: 470, display: 'block' }} role="img"
          aria-label="冰箱内部：草莓盒、酸奶、牛奶、袋装食物">
          <rect x={0} y={0} width={600} height={470} rx={14} fill="#eef2f8" stroke={LINE} strokeWidth={2} />
          <rect x={28} y={20} width={544} height={430} rx={10} fill="#f8fafc" stroke="#c9d2de" strokeWidth={3} />
          <line x1={28} y1={168} x2={572} y2={168} stroke="#c9d2de" strokeWidth={3} />
          <line x1={28} y1={312} x2={572} y2={312} stroke="#c9d2de" strokeWidth={3} />

          {/* 上层：草莓盒 */}
          <rect x={56} y={86} width={132} height={72} rx={8} fill="#e7f5ee" stroke={GREEN} strokeWidth={2} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={76 + i * 22} cy={116} r={11} fill="#c43f52" opacity={0.85} />
          ))}
          <text x={122} y={152} fontSize={15} fill={MUTED} textAnchor="middle">草莓</text>

          {/* 胡萝卜 */}
          <rect x={206} y={100} width={86} height={52} rx={6} fill="#fdeee2" stroke={ORANGE} strokeWidth={2} />
          <text x={249} y={132} fontSize={15} fill="#92400e" textAnchor="middle">小胡萝卜</text>

          {/* 上层右侧：酱料瓶 */}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={410 + i * 44} y={92} width={34} height={64} rx={6} fill="#dfe8f6" stroke="#8fa9c9" strokeWidth={2} />
          ))}
          <text x={476} y={176} fontSize={15} fill={MUTED} textAnchor="middle">酱料</text>

          {/* 中层：酸奶 */}
          <rect x={56} y={236} width={70} height={62} rx={6} fill="#f3edfe" stroke="#7c3aed" strokeWidth={2} />
          <text x={91} y={256} fontSize={14} fill="#5b21b6" textAnchor="middle">蓝莓</text>
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={74 + (i % 2) * 30} cy={272 + Math.floor(i / 2) * 15} r={7} fill="#7c3aed" opacity={0.7} />
          ))}
          {[0, 1, 2].map((i) => (
            <rect key={i} x={150 + i * 62} y={244} width={48} height={54} rx={5} fill="#fff" stroke="#b9a27a" strokeWidth={2} />
          ))}
          <text x={332} y={278} fontSize={15} fill={MUTED}>酸奶杯 ×3</text>

          {/* 牛奶 */}
          <rect x={420} y={228} width={76} height={72} rx={6} fill="#fff" stroke="#8fa9c9" strokeWidth={2} />
          <text x={458} y={270} fontSize={15} fill={MUTED} textAnchor="middle">牛奶</text>

          {/* 下层：袋装 */}
          <rect x={70} y={344} width={120} height={80} rx={10} fill="#e6ebf3" stroke="#9aa7b8" strokeWidth={2} />
          <rect x={240} y={352} width={140} height={72} rx={10} fill="#e6ebf3" stroke="#9aa7b8" strokeWidth={2} />

          {/* patch 网格 */}
          {grid && (
            <g>
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={`v${i}`} x1={28 + i * 68} y1={20} x2={28 + i * 68} y2={450} stroke={ORANGE} strokeWidth={1.4} opacity={0.55} />
              ))}
              {Array.from({ length: 7 }).map((_, i) => (
                <line key={`h${i}`} x1={28} y1={20 + i * 68} x2={572} y2={20 + i * 68} stroke={ORANGE} strokeWidth={1.4} opacity={0.55} />
              ))}
              <rect x={28} y={20} width={544} height={430} rx={10} fill="none" stroke={ORANGE} strokeWidth={2} opacity={0.6} />
            </g>
          )}
        </svg>
        <div style={{ fontSize: 19, color: MUTED }}>
          论文 In-the-Wild 基准里的冰箱例子：每格被压成一个向量，品牌这类细节最先被平均掉。
        </div>
      </div>

      {/* 右：提问 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button onClick={() => setQ('strawberry')} aria-pressed={q === 'strawberry'}
            style={{
              fontSize: 21, padding: '7px 16px', borderRadius: 9, cursor: 'pointer',
              border: `2px solid ${q === 'strawberry' ? BLUE : LINE}`, background: q === 'strawberry' ? '#eef3fb' : '#fff',
              color: q === 'strawberry' ? BLUE : INK, fontWeight: q === 'strawberry' ? 700 : 500,
            }}>有草莓味酸奶吗？</button>
          <button onClick={() => setQ('brand')} aria-pressed={q === 'brand'}
            style={{
              fontSize: 21, padding: '7px 16px', borderRadius: 9, cursor: 'pointer',
              border: `2px solid ${q === 'brand' ? BLUE : LINE}`, background: q === 'brand' ? '#eef3fb' : '#fff',
              color: q === 'brand' ? BLUE : INK, fontWeight: q === 'brand' ? 700 : 500,
            }}>蓝莓酸奶是什么牌子？</button>
        </div>

        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{
            border: `2px solid ${q === 'strawberry' ? RED : ORANGE}`, borderRadius: 12, padding: '14px 18px',
            background: q === 'strawberry' ? '#fdf6f7' : '#fff8f2',
          }}>
            <div style={{ fontSize: 19, color: MUTED }}>LLaVA 的回答</div>
            <div style={{ fontSize: 26, color: INK, lineHeight: 1.4, marginTop: 4 }}>
              {q === 'strawberry' ? '“有。”（论文原文记录为回答 yes）' : '（这类题需要从高分辨率图里读出品牌，还需要品牌知识）'}
            </div>
            <div style={{ fontSize: 21, color: q === 'strawberry' ? RED : ORANGE, marginTop: 6 }}>
              {q === 'strawberry' ? '判断：错。冰箱里是草莓与蓝莓，酸奶只有原味和蓝莓味。' : '判断：论文把它列为挑战题，没有给出模型答案。'}
            </div>
          </div>

          <button onClick={() => setGrid(!grid)} aria-pressed={grid}
            style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', borderRadius: 10,
              cursor: 'pointer', border: `2px solid ${grid ? ORANGE : LINE}`,
              background: grid ? '#fff8f2' : '#fff', color: INK, fontSize: 21, textAlign: 'left',
            }}>
            <span style={{ width: 44, height: 24, borderRadius: 12, background: grid ? ORANGE : '#cfd8e3', position: 'relative', flex: 'none' }}>
              <span style={{ position: 'absolute', top: 3, left: grid ? 23 : 3, width: 18, height: 18, borderRadius: 9, background: '#fff', transition: 'left .18s ease' }} />
            </span>
            看它实际拿到的是什么（切块网格）
          </button>

          <div style={{ fontSize: 21, color: INK, lineHeight: 1.5 }}>
            {q === 'strawberry'
              ? '它认得“草莓”和“酸奶”两个概念，却把两个 patch 的语义直接拼成了“草莓味酸奶”——作者称之为把图像当成 a “bag of patches”。'
              : '品牌字母只有几个像素高，切块后落进同一个 token，被平均掉；而品牌知识又不在训练数据里。'}
          </div>
        </div>

        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.45, borderTop: `2px solid ${LINE}`, paddingTop: 8 }}>
          三条边界：① 投影方案没有和其他连接方式做受控对比，不能声称它更优；
          ② 评测依赖模型当裁判，评分本身有噪声；③ 细粒度识别与知识覆盖仍是短板。
        </div>
      </div>
    </div>
  );
};
