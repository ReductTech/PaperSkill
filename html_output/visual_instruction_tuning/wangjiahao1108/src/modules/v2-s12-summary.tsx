import React, { useState } from 'react';

/** 07 · 总结：一条主线回顾 + 三件值得带走的事。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';
const PURPLE = '#7c3aed';

type Node = {
  k: string;
  n: string;
  title: string;
  brief: string;
  color: string;
  detail: string;
};

const NODES: Node[] = [
  {
    k: 'defect',
    n: '01',
    title: '缺陷',
    brief: '接口写死，只会描述',
    color: RED,
    detail: '同一句「哪里不寻常」，旧模型只能把物体名念一遍。问题不在看不清，而在它从来没有被训练成“按指令回答”。',
  },
  {
    k: 'bridge',
    n: '02',
    title: '投影',
    brief: '一层线性映射',
    color: ORANGE,
    detail: 'H_v = W·Z_v 只解决一件事：让视觉 token 与词嵌入同宽，能拼进一条序列。语义对不对，不靠这层结构保证。',
  },
  {
    k: 'data',
    n: '03',
    title: '数据',
    brief: '158K 指令数据',
    color: PURPLE,
    detail: '把图像写成 captions + boxes 交给纯文本 GPT-4，得到对话 / 详细描述 / 复杂推理三类。图像本身从不进入 GPT-4。',
  },
  {
    k: 'train',
    n: '04',
    title: '训练',
    brief: '先对齐，再放开',
    color: GREEN,
    detail: '阶段一只训投影，让视觉特征落进词空间；阶段二放开语言模型，学会照做。损失只落在回答与终止符上。',
  },
  {
    k: 'limit',
    n: '05',
    title: '边界',
    brief: '细节与组合语义',
    color: BLUE,
    detail: '冰箱例子说明它会把不同 patch 的语义直接拼接；读出品牌这类细节，还需要更高分辨率与外部知识。',
  },
];

const TAKEAWAYS = [
  {
    k: 'a',
    title: '连接的代价很低',
    body: '整篇只新增一层线性投影。能力不来自复杂的连接结构，而来自数据和训练顺序——这也是它容易被复现的原因。',
    so: '所以：复现的门槛在数据和评测，不在结构。',
    color: GREEN,
  },
  {
    k: 'b',
    title: '数据决定能力种类',
    body: '三类指令数据互补：砍掉哪一类，就缺哪一块能力；只留对话，描述与推理一起掉。',
    so: '所以：先想清楚要什么能力，再决定造哪类数据。',
    color: PURPLE,
  },
  {
    k: 'c',
    title: '训练要分两步',
    body: '先对齐、再放开，比一步到位稳；视觉编码器全程冻结，两端预训练知识都不被冲掉。',
    so: '所以：一步到端的微调，容易把预训练知识冲掉。',
    color: ORANGE,
  },
];

export const V2Summary: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('defect');
  const cur = NODES.find((n) => n.k === sel)!;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, height: '100%', boxSizing: 'border-box' }}>
      {/* 主线链条 */}
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 6 }}>
        {NODES.map((n, i) => {
          const on = n.k === sel;
          return (
            <React.Fragment key={n.k}>
              <button onClick={() => setSel(n.k)} aria-pressed={on}
                style={{
                  flex: 1, textAlign: 'left', cursor: 'pointer', padding: '10px 14px', borderRadius: 12,
                  border: `2px solid ${on ? n.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                  display: 'flex', flexDirection: 'column', gap: 2, minHeight: 92,
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    width: 28, height: 28, borderRadius: 14, flex: 'none', textAlign: 'center', lineHeight: '28px',
                    background: on ? n.color : '#e6ebf3', color: on ? '#fff' : MUTED, fontSize: 15, fontWeight: 700,
                  }}>{n.n}</span>
                  <span style={{ fontSize: 22, fontWeight: 700, color: on ? n.color : INK }}>{n.title}</span>
                </div>
                <span style={{ fontSize: 18, color: on ? INK : MUTED, lineHeight: 1.35 }}>{n.brief}</span>
              </button>
              {i < NODES.length - 1 && (
                <span style={{ alignSelf: 'center', color: '#b9c3d1', fontSize: 22, flex: 'none' }}>→</span>
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ fontSize: 17, color: MUTED, marginTop: -6 }}>点击任一环节，看它在全篇里的位置与要点</div>

      {/* 选中环节的展开 */}
      <div style={{
        borderLeft: `4px solid ${cur.color}`, paddingLeft: 16, paddingTop: 4, paddingBottom: 4,
        minHeight: 74, display: 'flex', alignItems: 'center', fontSize: 22, color: INK, lineHeight: 1.5,
      }}>
        {cur.detail}
      </div>

      {/* 三件带走的事 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, flex: 1, minHeight: 0 }}>
        {TAKEAWAYS.map((t) => (
          <div key={t.k} style={{
            border: `2px solid ${LINE}`, borderRadius: 14, padding: '12px 16px', background: '#fbfcfe',
            display: 'flex', flexDirection: 'column', gap: 6,
          }}>
            <div style={{ fontSize: 21, color: t.color, fontWeight: 700 }}>{t.title}</div>
            <div style={{ fontSize: 19, color: INK, lineHeight: 1.5 }}>{t.body}</div>
            <div style={{ marginTop: 'auto', borderTop: `1.5px dashed ${LINE}`, paddingTop: 8, fontSize: 19, color: MUTED, lineHeight: 1.5 }}>{t.so}</div>
          </div>
        ))}
      </div>

      <div style={{
        fontSize: 21, color: INK, background: '#f5f8f0', borderRadius: 12,
        padding: '10px 16px', lineHeight: 1.45,
      }}>
        <span style={{ color: GREEN, fontWeight: 700 }}>一句话：</span>
        把「指令」从语言搬到视觉——桥要轻，数据要真，训练分两步，边界心里有数。
      </div>
    </div>
  );
};
