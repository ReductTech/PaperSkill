import React, { useState } from 'react';

/** 04 · 损失只落在回答上：自回归目标只对 assistant 的回答与终止符计损失。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

type Role = 'sys' | 'q' | 'a' | 'stop';
const TOKENS: { t: string; role: Role }[] = [
  { t: '<s>', role: 'sys' }, { t: '系统消息', role: 'sys' }, { t: '###', role: 'stop' },
  { t: 'Human:', role: 'q' }, { t: '这张', role: 'q' }, { t: '照片', role: 'q' },
  { t: '哪儿', role: 'q' }, { t: '不对劲？', role: 'q' }, { t: '###', role: 'stop' },
  { t: 'Assistant:', role: 'a' }, { t: '他', role: 'a' }, { t: '站在', role: 'a' },
  { t: '车顶', role: 'a' }, { t: '上', role: 'a' }, { t: '熨衣服，', role: 'a' },
  { t: '很', role: 'a' }, { t: '不寻常。', role: 'a' }, { t: '###', role: 'stop' },
];

const presetAnswer = () => new Set(TOKENS.map((x, i) => (x.role === 'a' || (x.role === 'stop' && i === TOKENS.length - 1) ? i : -1)).filter((i) => i >= 0));
const presetAll = () => new Set(TOKENS.map((_, i) => i));

export const V2Loss: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [inc, setInc] = useState<Set<number>>(presetAnswer());

  const toggle = (i: number) => {
    const next = new Set(inc);
    if (next.has(i)) next.delete(i); else next.add(i);
    setInc(next);
  };
  const ratio = inc.size / TOKENS.length;
  const leaked = [...inc].some((i) => TOKENS[i].role === 'q');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={() => setInc(presetAnswer())}
          style={{
            fontSize: 22, padding: '7px 18px', borderRadius: 10, cursor: 'pointer',
            border: `2px solid ${!leaked ? GREEN : LINE}`, background: !leaked ? '#e9f6ef' : '#fff',
            color: !leaked ? GREEN : INK, fontWeight: 700,
          }}>论文做法：只算回答</button>
        <button onClick={() => setInc(presetAll())}
          style={{
            fontSize: 22, padding: '7px 18px', borderRadius: 10, cursor: 'pointer',
            border: `2px solid ${leaked ? RED : LINE}`, background: leaked ? '#fdeef0' : '#fff',
            color: leaked ? RED : INK, fontWeight: leaked ? 700 : 500,
          }}>如果全序列都算</button>
        <span style={{ fontSize: 21, color: MUTED }}>也可以逐个点 token 改</span>
      </div>

      <div style={{
        border: `2px solid ${LINE}`, borderRadius: 14, background: '#fbfcfe',
        padding: '16px 18px', display: 'flex', flexWrap: 'wrap', gap: 8, alignContent: 'flex-start',
        height: 186,
      }}>
        {TOKENS.map((tk, i) => {
          const on = inc.has(i);
          const isStop = tk.role === 'stop';
          const bg = on ? (isStop ? '#fdeee2' : '#e9f6ef') : '#fff';
          const bd = on ? (isStop ? ORANGE : GREEN) : '#c9d2de';
          return (
            <button key={`${tk.t}-${i}`} onClick={() => toggle(i)} aria-pressed={on}
              style={{
                fontSize: 20, padding: '6px 10px', borderRadius: 8, cursor: 'pointer',
                border: `2px ${on ? 'solid' : 'dashed'} ${bd}`, background: bg,
                color: on ? INK : '#9aa7b8', fontWeight: on ? 600 : 400,
                fontFamily: tk.role === 'sys' || tk.role === 'q' || tk.role === 'a' ? 'inherit' : 'inherit',
              }}>{tk.t}</button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 21, color: MUTED, marginBottom: 6 }}>
            <span>计入损失的 token 比例</span>
            <span style={{ color: leaked ? RED : GREEN, fontWeight: 700 }}>{Math.round(ratio * 100)}%</span>
          </div>
          <div style={{ height: 26, background: '#e6ebf3', borderRadius: 6, overflow: 'hidden' }}>
            <div style={{ width: `${ratio * 100}%`, height: '100%', background: leaked ? RED : GREEN, transition: 'width .25s ease' }} />
          </div>
          <div style={{ fontSize: 22, color: INK, lineHeight: 1.45, marginTop: 10 }}>
            {leaked
              ? '问题也被算进损失：模型会去“背题面”，而不是专心学怎么回答。'
              : '只有 assistant 的内容与收尾的 ### 参与损失：模型学的是“接着往下说答案”。'}
          </div>
        </div>
        <div style={{
          flex: '0 0 470px', fontSize: 19, color: MUTED, lineHeight: 1.5,
          borderLeft: `3px solid ${LINE}`, paddingLeft: 14,
        }}>
          训练目标：在图像与指令的条件下，逐个 token 预测回答（自回归交叉熵）。
          图像与指令只作为“条件”参与，不作为“被预测的目标”——所以它们不进损失。
        </div>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        <div style={{
          flex: 1, border: `2px solid ${GREEN}`, borderRadius: 12, padding: '12px 16px',
          background: '#f4fbf7', fontSize: 22, color: INK, lineHeight: 1.5,
        }}>
          <span style={{ color: GREEN, fontWeight: 700 }}>为什么只算回答：</span>
          题目是给定的输入，不用学；把容量花去“重建问题”没有收益。
          推理时模型要做的也只有一件事——接着往下把答案说对。
        </div>
        <div style={{ flex: '0 0 420px', fontSize: 19, color: MUTED, lineHeight: 1.5 }}>
          注：这里的 token 切分是示意（真实分词器切得更细）；颜色只表示“是否计入”，不代表概率大小。
          图像 token 也在输入里，但同样不作为训练目标。
        </div>
      </div>
    </div>
  );
};
