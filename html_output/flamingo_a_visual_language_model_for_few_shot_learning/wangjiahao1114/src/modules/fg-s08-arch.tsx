import React, { useState } from 'react';

/** 07 · 三个零件拼起来：原图 + 三处热区。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const WOOD = '#92400e';

type Key = 'prep' | 'gate' | 'stove';

const PARTS: { k: Key; label: string; color: string; title: string; body: string; state: string }[] = [
  {
    k: 'prep', label: '备菜台', color: WOOD,
    title: '先压成 64 碟',
    body: '视觉编码器把图（或视频的每一帧）读成一堆特征格子，备菜台把它们压成固定的 64 碟，再往右送。',
    state: '从零训练 · 参数量相对很小',
  },
  {
    k: 'gate', label: '加料层', color: BLUE,
    title: '插在老灶台的层与层之间',
    body: '每层加料用语言表示去查那 64 碟，再按 tanh(α) 兑回去。α 初值 0，出厂时等同于没加。',
    state: '从零训练 · 门控初值 0',
  },
  {
    k: 'stove', label: '老灶台', color: GREEN,
    title: '语言模型一层都不动',
    body: '原来的自注意力与前馈层全部冻结，负责把「文字 + 加进来的视觉」写成下一句。',
    state: '预训练权重 · 全程冻结',
  },
];

export const FgArch: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState<Key>('prep');
  const cur = PARTS.find((p) => p.k === sel)!;

  return (
    <div style={{ display: 'flex', gap: 24, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ position: 'relative', width: '100%', border: `2px solid ${LINE}`, borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
          <img src="./images/fig3.png" alt="Flamingo 架构总览：冻结的视觉编码器与语言模型，中间插入可训练的 Perceiver Resampler 与门控交叉注意力层"
            style={{ display: 'block', width: '100%' }} />

          {/* 热区 */}
          <div onClick={() => setSel('prep')} style={{
            position: 'absolute', left: '1%', top: '27%', width: '20%', height: '22%', cursor: 'pointer', borderRadius: 10,
            border: `3px ${sel === 'prep' ? 'solid' : 'dashed'} ${sel === 'prep' ? WOOD : 'rgba(146,64,14,0.35)'}`, background: sel === 'prep' ? 'rgba(146,64,14,0.07)' : 'transparent',
          }} />
          <div onClick={() => setSel('stove')} style={{
            position: 'absolute', left: '53%', top: '15%', width: '40%', height: '18%', cursor: 'pointer', borderRadius: 10,
            border: `3px ${sel === 'stove' ? 'solid' : 'dashed'} ${sel === 'stove' ? GREEN : 'rgba(34,141,92,0.35)'}`, background: sel === 'stove' ? 'rgba(34,141,92,0.07)' : 'transparent',
          }} />
          <div onClick={() => setSel('gate')} style={{
            position: 'absolute', left: '53%', top: '31%', width: '40%', height: '20%', cursor: 'pointer', borderRadius: 10,
            border: `3px ${sel === 'gate' ? 'solid' : 'dashed'} ${sel === 'gate' ? BLUE : 'rgba(39,68,110,0.35)'}`, background: sel === 'gate' ? 'rgba(39,68,110,0.07)' : 'transparent',
          }} />
        </div>
        <div style={{ fontSize: 18, color: MUTED }}>原图：论文 Figure 3（p.4）。深蓝＝预训练且冻结，浅紫＝从零训练。</div>
      </div>

      <div style={{ flex: '0 0 508px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          {PARTS.map((p) => (
            <button key={p.k} onClick={() => setSel(p.k)} aria-pressed={sel === p.k}
              style={{
                flex: 1, cursor: 'pointer', padding: '10px 0', borderRadius: 10, fontSize: 22,
                border: `2px solid ${sel === p.k ? p.color : LINE}`, background: sel === p.k ? '#fff' : '#fbfcfe',
                color: sel === p.k ? p.color : INK, fontWeight: sel === p.k ? 700 : 500,
              }}>{p.label}</button>
          ))}
        </div>

        <div style={{ flex: 1, border: `2px solid ${cur.color}`, borderRadius: 14, padding: '18px 20px', background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>
          <div style={{ fontSize: 34, color: cur.color, fontWeight: 700, lineHeight: 1.25 }}>{cur.title}</div>
          <div style={{ fontSize: 24, color: INK, lineHeight: 1.55 }}>{cur.body}</div>
          <div style={{ marginTop: 'auto', fontSize: 20, color: MUTED, borderTop: `1.5px dashed ${LINE}`, paddingTop: 10 }}>
            {cur.state}
          </div>
        </div>

        <div style={{ border: `2px dashed ${ORANGE}`, borderRadius: 12, padding: '12px 16px', background: '#fff7f2', fontSize: 20, color: INK, lineHeight: 1.45 }}>
          可训练的部分只有备菜台和加料层；视觉编码器与语言模型都写着雪花——全程不动。
        </div>
      </div>
    </div>
  );
};
