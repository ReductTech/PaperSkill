import React, { useState } from 'react';

/** 03 · 出题：把图像转成 captions / boxes 两种文字表示，纯文本 GPT-4 据此出题。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const PURPLE = '#7c3aed';

type Kind = 'conv' | 'detail' | 'reason';

const TABS: { k: Kind; t: string }[] = [
  { k: 'conv', t: '对话' },
  { k: 'detail', t: '详细描述' },
  { k: 'reason', t: '复杂推理' },
];

function output(kind: Kind, caps: boolean, boxes: boolean): { q: string; a: string; note: string } {
  const how = caps && boxes ? 2 : caps ? 1 : boxes ? 3 : 0;
  if (kind === 'conv') {
    return {
      q: '图中是什么车？',
      a: [
        '（没有任何上下文，只能瞎猜）',
        '一辆车，旁边站着人。',
        '一辆黑色 SUV，停在地下车库，几个人正在把行李装上车。',
        '检测到 人 / 背包 / 行李箱，但不知道他们在做什么。',
      ][how],
      note: ['缺少画面信息，问题无从谈起', '只有描述，答不出“几个人、在哪里”', '描述 + 定位，问答才有具体所指', '有位置没内容，答不出动作'][how],
    };
  }
  if (kind === 'detail') {
    return {
      q: '请详细描述这张图。',
      a: [
        '（没有任何上下文，只能瞎猜）',
        '地下车库里停着一辆黑色 SUV，旁边有几个人和行李。',
        '地下车库中停着一辆黑色 SUV，三人正把行李箱与背包往后备箱里塞；行李堆在车尾两侧。',
        '（只能列出框的坐标，写不出完整句子）',
      ][how],
      note: ['缺少画面信息', '有场景无布局', '描述与位置都齐了', '缺语义内容'][how],
    };
  }
  return {
    q: '这些人遇到了什么困难？',
    a: [
      '（没有任何上下文，只能瞎猜）',
      '他们在搬东西，看起来有点忙。',
      '行李太多、车厢空间有限，几个人正试着把所有箱子塞进同一辆车。',
      '（只有坐标，推不出“困难”）',
    ][how],
    note: ['缺少画面信息', '没有空间关系，推不出因果', '内容 + 位置支撑推理', '缺语义内容，无法推理'][how],
  };
}

export const V2Data: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [caps, setCaps] = useState(true);
  const [boxes, setBoxes] = useState(false);
  const [kind, setKind] = useState<Kind>('conv');
  const out = output(kind, caps, boxes);
  const dead = !caps && !boxes;

  const chip = (on: boolean, label: string, onClick: () => void, color: string) => (
    <button onClick={onClick} aria-pressed={on}
      style={{
        display: 'flex', alignItems: 'center', gap: 10, fontSize: 21, padding: '7px 14px',
        borderRadius: 9, cursor: 'pointer', whiteSpace: 'nowrap', width: '100%',
        border: `2px solid ${on ? color : LINE}`, background: on ? '#fff' : '#fbfcfe',
        color: on ? color : MUTED, fontWeight: on ? 700 : 500,
      }}>
      <span style={{
        width: 20, height: 20, borderRadius: 5, border: `2px solid ${on ? color : '#b9c3d1'}`,
        background: on ? color : '#fff', color: '#fff', fontSize: 14, lineHeight: '18px', textAlign: 'center',
      }}>{on ? '✓' : ''}</span>
      {label}
    </button>
  );

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%', boxSizing: 'border-box' }}>
      {/* 左：照片 + 两种文字版 */}
      <div style={{ flex: '0 0 620px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <svg viewBox="0 0 250 190" style={{ width: 244, height: 186, display: 'block', flex: 'none' }} role="img"
            aria-label="地下车库中往车上装行李">
            <rect x={0} y={0} width={250} height={190} rx={10} fill="#eef2f8" stroke={LINE} strokeWidth={2} />
            <rect x={10} y={10} width={230} height={122} rx={6} fill="#cfd8e0" />
            <rect x={58} y={44} width={120} height={62} rx={8} fill="#2c3742" />
            <rect x={74} y={56} width={38} height={22} rx={3} fill="#8fa3b5" />
            <rect x={128} y={56} width={38} height={22} rx={3} fill="#8fa3b5" />
            <rect x={66} y={96} width={16} height={16} rx={8} fill="#1a2229" />
            <rect x={154} y={96} width={16} height={16} rx={8} fill="#1a2229" />
            <rect x={22} y={110} width={30} height={22} rx={3} fill="#92400e" />
            <rect x={150} y={112} width={26} height={20} rx={3} fill="#92400e" />
            <circle cx={200} cy={86} r={10} fill="#f4d3b8" />
            <rect x={192} y={96} width={16} height={26} rx={6} fill="#27446e" />
            {boxes && (
              <g stroke={RED} strokeWidth={2} fill="none" strokeDasharray="6 4">
                <rect x={56} y={42} width={124} height={66} />
                <rect x={20} y={108} width={34} height={26} />
                <rect x={148} y={110} width={30} height={24} />
                <rect x={186} y={72} width={30} height={54} />
              </g>
            )}
          </svg>
          <div style={{ fontSize: 21, color: MUTED, lineHeight: 1.5 }}>
            照片先转成<span style={{ color: INK }}>文字</span>，再交给 GPT-4。
            <div style={{ marginTop: 6, fontSize: 19 }}>
              这两类文字各补一半信息：<span style={{ color: BLUE }}>描述</span>说清“是什么”，
              <span style={{ color: RED }}>框</span>说清“在哪里”。
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chip(caps, 'captions', () => setCaps(!caps), BLUE)}
            <div style={{
              border: `2px solid ${caps ? BLUE : LINE}`, borderRadius: 10, padding: '8px 12px', height: 92,
              fontSize: 17, color: caps ? INK : '#a9b3c1', lineHeight: 1.45, background: caps ? '#fff' : '#f7f9fc',
            }}>
              “几个人站在黑色越野车旁，周围堆着行李。”
              <br />“人们正把行李装上 SUV。”
            </div>
          </div>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {chip(boxes, 'bounding boxes', () => setBoxes(!boxes), RED)}
            <div style={{
              border: `2px solid ${boxes ? RED : LINE}`, borderRadius: 10, padding: '8px 12px', height: 92,
              fontSize: 16, color: boxes ? INK : '#a9b3c1', lineHeight: 1.5, background: boxes ? '#fff' : '#f7f9fc',
            }}>
              person: [0.68, 0.24, 0.77, 0.69]<br />
              suitcase: [0.38, 0.70, 0.49, 0.91]
            </div>
          </div>
        </div>

        <div style={{
          border: `2px dashed ${LINE}`, borderRadius: 10, padding: '10px 14px',
          fontSize: 20, color: INK, lineHeight: 1.5, background: '#fbfcfe',
        }}>
          <span style={{ color: MUTED }}>扩展流程：</span>
          图文对 → 人工写几条例题当种子 → 连同 captions / boxes 一起放进提示 → GPT-4 批量生成三类问答。
        </div>

        <div style={{ marginTop: 'auto', fontSize: 20, color: MUTED, lineHeight: 1.45 }}>
          关键：图像本身不进入 GPT-4，它只读这些文字。
          {dead && <span style={{ color: RED }}>　现在一个字都没有，出题本没法出题。</span>}
        </div>
      </div>

      {/* 右：出题本 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {TABS.map((t) => {
            const on = t.k === kind;
            return (
              <button key={t.k} onClick={() => setKind(t.k)} aria-pressed={on}
                style={{
                  fontSize: 21, padding: '6px 15px', borderRadius: 9, cursor: 'pointer',
                  border: `2px solid ${on ? PURPLE : LINE}`, background: on ? '#f3edfe' : '#fff',
                  color: on ? PURPLE : INK, fontWeight: on ? 700 : 500, whiteSpace: 'nowrap',
                }}>{t.t}</button>
            );
          })}
        </div>

        <div style={{
          flex: 1, minHeight: 0, border: `2px solid ${dead ? RED : LINE}`, borderRadius: 14,
          background: '#fff', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div style={{ fontSize: 20, color: MUTED }}>出题本（纯文本 GPT-4）产出</div>
          <div style={{ fontSize: 24, color: PURPLE, fontWeight: 700 }}>问：{out.q}</div>
          <div style={{ fontSize: 25, color: dead ? RED : INK, lineHeight: 1.45 }}>答：{out.a}</div>
          <div style={{ fontSize: 21, color: dead ? RED : MUTED, lineHeight: 1.45 }}>
            {out.note}
            {!dead && (caps && boxes
              ? '　→ 内容与位置都齐了，才问得出“谁在哪做了什么”。'
              : caps
              ? '　→ 只有描述：能问“有什么”，问不出空间与因果。'
              : '　→ 只有框：知道在哪，但说不出在干什么。')}
          </div>

          <div style={{ marginTop: 6 }}>
            <div style={{ fontSize: 19, color: MUTED, marginBottom: 6 }}>158K 的构成（共 158K 条）</div>
            <div style={{ display: 'flex', height: 26, borderRadius: 6, overflow: 'hidden' }}>
              <div style={{ width: '36.7%', background: '#8fa9c9', color: '#fff', fontSize: 15, lineHeight: '26px', textAlign: 'center' }}>58K</div>
              <div style={{ width: '14.6%', background: '#b9c9dd', color: '#fff', fontSize: 15, lineHeight: '26px', textAlign: 'center' }}>23K</div>
              <div style={{ width: '48.7%', background: '#6e8db4', color: '#fff', fontSize: 15, lineHeight: '26px', textAlign: 'center' }}>77K</div>
            </div>
            <div style={{ display: 'flex', gap: 16, fontSize: 18, color: MUTED, marginTop: 6 }}>
              <span>对话 58K</span><span>详细描述 23K</span><span>复杂推理 77K</span>
            </div>
            <div style={{ fontSize: 19, color: INK, lineHeight: 1.5, marginTop: 8 }}>
              三类各管一段能力：对话练多轮追问，详细描述练长文本覆盖，复杂推理练分步解释——
              第 05 章会把三类逐组砍掉，看能力缺在哪。
            </div>
          </div>

          <div style={{
            marginTop: 'auto', borderTop: `2px solid ${LINE}`, paddingTop: 10,
            fontSize: 20, color: INK, lineHeight: 1.5,
          }}>
            <span style={{ color: PURPLE, fontWeight: 700 }}>为什么能用纯文本模型：</span>
            出题只需要“文字版画面”，不需要真的看图——这正是这套管线便宜的原因。
          </div>
        </div>
      </div>
    </div>
  );
};
