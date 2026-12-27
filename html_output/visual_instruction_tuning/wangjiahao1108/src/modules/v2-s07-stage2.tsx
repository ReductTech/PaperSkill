import React, { useState } from 'react';

/** 04 · 第二阶段：换成指令数据，训练对象扩到 {投影, 语言模型}。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';
const GRAY_ARROW = '#9aa7b8';

type Src = 'caption' | 'instruct';

export const V2Stage2: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [src, setSrc] = useState<Src>('instruct');
  const [trainLlm, setTrainLlm] = useState(true);

  const key = `${src}-${trainLlm ? 'llm' : 'proj'}`;
  const answer: Record<string, { text: string; tone: string; color: string }> = {
    'caption-proj': {
      text: '图里有一辆黑色越野车，旁边站着人，地上有行李。',
      tone: '复述式：把画面念一遍，和你问什么无关。',
      color: RED,
    },
    'instruct-proj': {
      text: '这是一辆黑色 SUV，人们正在往车上装行李，看起来行李有点多。',
      tone: '能答上，但口吻还是“读图注”，不会先解释再回答。',
      color: ORANGE,
    },
    'instruct-llm': {
      text: '他们正试着把全部行李塞进这辆 SUV——车厢空间不够，所以有人站在车尾重新码放箱子。',
      tone: '解释式：先给判断，再说依据。这是论文第 2 阶段的产物。',
      color: GREEN,
    },
    'caption-llm': {
      text: '（配置不成立）用 caption 数据做端到端微调，学不到“按提问回答”。',
      tone: '论文没有这一步：第 2 阶段用的是 158K 指令数据。',
      color: RED,
    },
  };
  const cur = answer[key];
  const ok = key === 'instruct-llm';

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ flex: '0 0 700px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          {([
            { k: 'caption' as Src, t: '60 万图文对' },
            { k: 'instruct' as Src, t: '158K 指令数据' },
          ]).map((b) => {
            const on = src === b.k;
            return (
              <button key={b.k} onClick={() => setSrc(b.k)} aria-pressed={on}
                style={{
                  fontSize: 22, padding: '8px 20px', borderRadius: 10, cursor: 'pointer',
                  border: `2px solid ${on ? BLUE : LINE}`, background: on ? '#eef3fb' : '#fff',
                  color: on ? BLUE : INK, fontWeight: on ? 700 : 500,
                }}>{b.t}</button>
            );
          })}
        </div>

        <button onClick={() => setTrainLlm(!trainLlm)} aria-pressed={trainLlm}
          style={{
            display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px', borderRadius: 12,
            cursor: 'pointer', border: `2px solid ${trainLlm ? GREEN : LINE}`,
            background: trainLlm ? '#f4fbf7' : '#fff', textAlign: 'left',
          }}>
          <span style={{ width: 52, height: 26, borderRadius: 13, background: trainLlm ? GREEN : '#cfd8e3', position: 'relative', flex: 'none' }}>
            <span style={{ position: 'absolute', top: 3, left: trainLlm ? 29 : 3, width: 20, height: 20, borderRadius: 10, background: '#fff', transition: 'left .18s ease' }} />
          </span>
          <span>
            <span style={{ display: 'block', fontSize: 23, color: INK, fontWeight: 600 }}>训练语言模型</span>
            <span style={{ display: 'block', fontSize: 19, color: MUTED }}>
              {trainLlm ? 'θ = { W, φ }：投影 + LLM 一起更新' : 'θ = W：只更新投影（等于只做第 1 阶段）'}
            </span>
          </span>
        </button>

        <div style={{ fontSize: 20, color: MUTED, lineHeight: 1.45 }}>
          视觉编码器始终冻结——两个阶段都没动它。变化的是「数据」和「谁在学」。
        </div>

        <svg viewBox="0 0 700 210" style={{ width: '100%', height: 210, display: 'block' }} role="img"
          aria-label="两阶段的可训练参数对比">
          <rect x={0} y={0} width={700} height={210} rx={12} fill="#fbfcfe" stroke={LINE} strokeWidth={1.5} />
          {[
            { y: 34, t: '第 1 阶段', enc: false, proj: true, llm: false, data: '60 万' },
            { y: 118, t: '第 2 阶段', enc: false, proj: true, llm: true, data: '158K' },
          ].map((row) => (
            <g key={row.t}>
              <text x={16} y={row.y + 22} fontSize={18} fill={MUTED}>{row.t}</text>
              <rect x={110} y={row.y} width={140} height={36} rx={8} fill="#fff4ec" stroke={ORANGE} strokeWidth={2} strokeDasharray="6 4" />
              <text x={180} y={row.y + 24} fontSize={16} fill="#92400e" textAnchor="middle">视觉编码器 冻结</text>
              <rect x={264} y={row.y} width={120} height={36} rx={8} fill="#e9f6ef" stroke={GREEN} strokeWidth={2} />
              <text x={324} y={row.y + 24} fontSize={16} fill={GREEN} textAnchor="middle">投影 更新</text>
              <rect x={398} y={row.y} width={140} height={36} rx={8}
                fill={row.llm ? '#eef3fb' : '#f2f4f7'} stroke={row.llm ? BLUE : '#c9d2de'} strokeWidth={2}
                strokeDasharray={row.llm ? '0' : '6 4'} />
              <text x={468} y={row.y + 24} fontSize={16} fill={row.llm ? BLUE : MUTED} textAnchor="middle">
                语言模型 {row.llm ? '更新' : '冻结'}
              </text>
              <text x={556} y={row.y + 24} fontSize={16} fill={MUTED}>数据 {row.data}</text>
            </g>
          ))}
          <text x={16} y={192} fontSize={16} fill={MUTED}>两阶段共用同一套权重：第 1 阶段只更新投影，第 2 阶段连语言模型一起更新。</text>
        </svg>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: INK }}>同一张照片、同一句提问</div>
        <div style={{
          border: `2px solid ${cur.color}`, borderRadius: 14,
          background: ok ? '#f4fbf7' : '#fff', padding: '14px 18px',
          display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div style={{ fontSize: 19, color: MUTED }}>问：他们遇到什么困难？</div>
          <div style={{ fontSize: 27, color: INK, lineHeight: 1.45 }}>{cur.text}</div>
          <div style={{
            border: `2px dashed ${LINE}`, borderRadius: 10, padding: '10px 14px',
            fontSize: 19, color: MUTED, lineHeight: 1.5, background: '#fbfcfe',
          }}>
            <span style={{ color: INK }}>对照 · 只做完阶段一的模型：</span>
            “一辆黑色 SUV，旁边站着人，地上有行李。”——它能把图说全，但不会回答“遇到什么困难”。
          </div>
          <div style={{ marginTop: 'auto', fontSize: 21, color: cur.color, lineHeight: 1.45 }}>{cur.tone}</div>
        </div>
        <div style={{
          flex: 1, minHeight: 0, border: `2px solid ${LINE}`, borderRadius: 12,
          background: '#fbfcfe', padding: '12px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-around',
        }}>
          {[
            ['数据', '图文对', '158K 指令数据'],
            ['谁在学', '只有投影 W', '投影 + 语言模型'],
            ['能力', '把图说全', '按问法回答'],
          ].map(([k, a, b]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 21, whiteSpace: 'nowrap' }}>
              <span style={{ flex: '0 0 76px', color: MUTED }}>{k}</span>
              <span style={{ color: MUTED }}>阶段一：{a}</span>
              <span style={{ color: GRAY_ARROW }}>→</span>
              <span style={{ color: INK, fontWeight: 700 }}>阶段二：{b}</span>
            </div>
          ))}
        </div>
        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.45 }}>
          两阶段的差别只有两处：换成什么数据、放开哪些参数。视觉编码器自始至终不动。
        </div>
      </div>
    </div>
  );
};
