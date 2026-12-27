import React, { useState } from 'react';
import { NoteLine } from './ui-note';

/** 05 · 备料配比：三类料按权重混成一锅，交错图文是 few-shot 的底料。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const RED = '#c43f52';
const PURPLE = '#7c3aed';

type Key = 'm3w' | 'altp' | 'vtp';

const DATA: { k: Key; name: string; amount: string; color: string; role: string }[] = [
  { k: 'm3w', name: '交错图文', amount: '4300 万网页', color: BLUE,
    role: '网页里的图与文字本来就交错排列，这是 few-shot 提示能成立的前提。' },
  { k: 'altp', name: '图文对', amount: '18 亿 + 3.12 亿', color: PURPLE,
    role: '一条图配一段更长的描述，教它把画面说细。' },
  { k: 'vtp', name: '视频文本', amount: '2700 万段', color: ORANGE,
    role: '约 22 秒的短视频配一句话，补上时间维度。' },
];

export const FgMixture: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [w, setW] = useState<Record<Key, number>>({ m3w: 1, altp: 1, vtp: 1 });
  const [noM3W, setNoM3W] = useState(false);
  const [roundRobin, setRoundRobin] = useState(false);

  const eff = (k: Key) => (noM3W && k === 'm3w' ? 0 : w[k]);
  const total = eff('m3w') + eff('altp') + eff('vtp');
  const pct = (k: Key) => (total <= 0 ? 0 : (eff(k) / total) * 100);

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%', boxSizing: 'border-box' }}>
      {/* 三个权重 */}
      <div style={{ flex: '0 0 420px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {DATA.map((d) => (
          <div key={d.k} style={{ border: `2px solid ${LINE}`, borderRadius: 12, padding: '12px 16px', background: '#fff' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
              <span style={{ fontSize: 24, color: INK, fontWeight: 700 }}>{d.name}</span>
              <span style={{ fontSize: 18, color: MUTED }}>{d.amount}</span>
              <span style={{ marginLeft: 'auto', fontSize: 22, color: d.color, fontWeight: 700 }}>{pct(d.k).toFixed(0)}%</span>
            </div>
            <input type="range" min={0} max={3} step={0.1} value={eff(d.k)} disabled={noM3W && d.k === 'm3w'}
              onChange={(e) => setW((p) => ({ ...p, [d.k]: Number(e.target.value) }))}
              style={{ width: '100%', accentColor: d.color, height: 28 }} aria-label={`${d.name} 权重`} />
          </div>
        ))}
        <NoteLine kind="demo" size={18} style={{ marginTop: 2 }}>
          三路权重是示意：论文只说明「逐数据集权重 λ 对结果很关键」，具体取值在附录 B.1.2。
        </NoteLine>
      </div>

      {/* 混料槽与作用 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 22, color: MUTED }}>这一锅料的配比</div>
        <svg viewBox="0 0 640 96" preserveAspectRatio="none" style={{ width: '100%', height: 96, display: 'block' }} role="img"
          aria-label="三类训练数据的配比">
          <rect x={0} y={0} width={640} height={72} rx={12} fill="#eef2f8" />
          {(() => {
            let x = 0;
            return DATA.map((d) => {
              const width = (640 * pct(d.k)) / 100;
              const el = (
                <g key={d.k}>
                  <rect x={x} y={0} width={Math.max(0, width - 3)} height={72} rx={10} fill={d.color} opacity={0.85} />
                  {width > 60 && (
                    <text x={x + width / 2 - 1} y={44} fontSize={22} fill="#fff" textAnchor="middle">
                      {pct(d.k).toFixed(0)}%
                    </text>
                  )}
                </g>
              );
              x += width;
              return el;
            });
          })()}
        </svg>

        {DATA.map((d) => (
          <div key={d.k} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ flex: '0 0 12px', height: 12, marginTop: 9, borderRadius: 3, background: d.color }} />
            <div style={{ fontSize: 20, color: INK, lineHeight: 1.5 }}>
              <span style={{ fontWeight: 700 }}>{d.name}：</span>
              <span style={{ color: MUTED }}>{d.role}</span>
            </div>
          </div>
        ))}

        <div style={{
          border: `2px dashed ${LINE}`, borderRadius: 12, padding: '14px 18px', background: '#fbfcfe',
          fontSize: 20, color: INK, lineHeight: 1.5,
        }}>
          <span style={{ color: BLUE, fontWeight: 700 }}>为什么不轮流训：</span>
          一轮只喂一类料，每换一次都在把刚学到的方向拧回去；三路梯度累加，一次更新同时照顾三种分布。
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 'auto' }}>
          <button onClick={() => setNoM3W((v) => !v)} aria-pressed={noM3W}
            style={{
              flex: 1, cursor: 'pointer', borderRadius: 12, padding: '10px 14px', fontSize: 20, textAlign: 'left',
              border: `2px solid ${noM3W ? RED : LINE}`, background: noM3W ? '#fdf3f4' : '#fff', color: noM3W ? RED : INK,
            }}>
            {noM3W ? '✓ 已抽掉交错图文' : '抽掉交错图文会怎样'}
          </button>
          <button onClick={() => setRoundRobin((v) => !v)} aria-pressed={roundRobin}
            style={{
              flex: 1, cursor: 'pointer', borderRadius: 12, padding: '10px 14px', fontSize: 20, textAlign: 'left',
              border: `2px solid ${roundRobin ? ORANGE : LINE}`, background: roundRobin ? '#fff7f2' : '#fff', color: roundRobin ? ORANGE : INK,
            }}>
            {roundRobin ? '✓ 已改成轮转更新' : '改成一轮一轮轮流训'}
          </button>
        </div>
      </div>

      {/* 结论 */}
      <div style={{ flex: '0 0 360px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ borderRadius: 12, padding: '16px 18px', background: noM3W ? '#fdf3f4' : '#f4fbf7', border: `2px solid ${noM3W ? RED : GREEN}` }}>
          <div style={{ fontSize: 19, color: MUTED }}>抽掉交错图文之后</div>
          <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, color: noM3W ? RED : GREEN }}>
            {noM3W ? '−17.3%' : '0.0%'}
          </div>
          <div style={{ fontSize: 20, color: INK, lineHeight: 1.45 }}>
            {noM3W ? '总评掉幅最大的一项（70.7 → 53.4）：没有交错格式，学不会「照着几个例子接着写」。' : '保留交错图文时，它的贡献计入 baseline。'}
          </div>
        </div>

        <div style={{ borderRadius: 12, padding: '14px 18px', background: '#fff', border: `2px solid ${roundRobin ? ORANGE : LINE}` }}>
          <div style={{ fontSize: 19, color: MUTED }}>更新顺序</div>
          <div style={{ fontSize: 20, color: INK, lineHeight: 1.5 }}>
            {roundRobin
              ? '轮转更新实测略差：每换一次都在把刚学的方向拧回去。'
              : '现在是「三路梯度累加」：一次更新同时照顾三种数据，实测优于轮转。'}
          </div>
        </div>

        <div style={{ marginTop: 'auto', fontSize: 20, color: INK, borderLeft: `4px solid ${BLUE}`, paddingLeft: 12, lineHeight: 1.5 }}>
          比例不是玄学：交错图文管「怎么照着例子写」，图文对管「写多细」，视频管「时间上怎么看」。
        </div>
      </div>
    </div>
  );
};
