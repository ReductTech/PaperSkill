import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { QUIZ } from './quizBank';
import { SEM, clearScene, drawSceneLabel, roundRect } from './sceneKit';

// §9-1 综合测验：the full 42-item bank. choice/tf are graded instantly; open items
// reveal a reference answer and are self-graded. Every item points back to a chapter.
// §9-2 知识地图：the K01–K12 dependency graph; numbers live in the canvas, names in the DOM.

const W = 1080;
const H = 280;

type Mark = 'right' | 'wrong' | 'seen';

export const Ch9Quiz: React.FC<WidgetProps> = () => {
  const [filter, setFilter] = useState<'all' | 'closed' | 'final'>('all');
  const [idx, setIdx] = useState(0);
  const [marks, setMarks] = useState<Record<string, Mark | undefined>>({});
  const [revealed, setRevealed] = useState(false);

  const items = QUIZ.filter((q) => {
    if (filter === 'closed') return q.type !== 'open';
    if (filter === 'final') return q.id.startsWith('C');
    return true;
  });
  const cur = items[Math.min(idx, items.length - 1)];
  const mark = marks[cur.id];
  const right = Object.values(marks).filter((m) => m === 'right').length;
  const done = Object.values(marks).length;

  const setMark = (m: Mark) => setMarks((prev) => (prev[cur.id] ? prev : { ...prev, [cur.id]: m }));

  const go = (d: number) => {
    setIdx((i) => Math.max(0, Math.min(items.length - 1, i + d)));
    setRevealed(false);
  };

  return (
    <div>
      <div className="ctrl">
        <label>题库</label>
        <div className="chip-row">
          <button className={`chip ${filter === 'all' ? 'active' : ''}`} onClick={() => { setFilter('all'); setIdx(0); setRevealed(false); }}>
            全部 42
          </button>
          <button className={`chip ${filter === 'closed' ? 'active' : ''}`} onClick={() => { setFilter('closed'); setIdx(0); setRevealed(false); }}>
            选择/判断
          </button>
          <button className={`chip ${filter === 'final' ? 'active' : ''}`} onClick={() => { setFilter('final'); setIdx(0); setRevealed(false); }}>
            综合 10
          </button>
        </div>
        <label>
          进度 <span className="val">{idx + 1}/{items.length}</span>
        </label>
        <label>
          答对 <span className="val">{right}/{done}</span>
        </label>
      </div>

      <div className="stat-row" style={{ marginTop: 12 }}>
        <div className="stat" style={{ flex: '1 1 100%' }}>
          <div className="k">
            {cur.id} · 回看 §{cur.ch} · {cur.type === 'choice' ? '单选' : cur.type === 'tf' ? '判断' : '简答'}
          </div>
          <div style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--ink)', marginTop: 6 }}>{cur.q}</div>
        </div>
      </div>

      {cur.type === 'choice' && cur.opts ? (
        <div className="chip-row" style={{ marginTop: 12 }}>
          {cur.opts.map((o, i) => {
            const chosen = mark !== undefined;
            const isAnswer = cur.ans === i;
            const cls = chosen ? (isAnswer ? 'done' : 'active') : '';
            return (
              <button
                key={i}
                className={`chip ${cls}`}
                disabled={chosen}
                onClick={() => setMark(isAnswer ? 'right' : 'wrong')}
              >
                {String.fromCharCode(65 + i)}. {o}
              </button>
            );
          })}
        </div>
      ) : cur.type === 'tf' ? (
        <div className="chip-row" style={{ marginTop: 12 }}>
          {['对', '错'].map((o) => {
            const chosen = mark !== undefined;
            const isAnswer = cur.ans === o;
            return (
              <button
                key={o}
                className={`chip ${chosen ? (isAnswer ? 'done' : 'active') : ''}`}
                disabled={chosen}
                onClick={() => setMark(isAnswer ? 'right' : 'wrong')}
              >
                {o}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="chip-row" style={{ marginTop: 12 }}>
          <button className="chip" onClick={() => setRevealed(true)}>
            看参考答案
          </button>
          <button className="chip" onClick={() => setMark('right')}>
            我答到了
          </button>
          <button className="chip" onClick={() => setMark('wrong')}>
            没答到
          </button>
        </div>
      )}

      <div className={`feedback ${mark === 'right' ? 'good' : mark === 'wrong' ? 'bad' : ''}`}>
        {mark === undefined && !revealed
          ? '先作答。答错会给出解释与页码；简答题可以对照参考答案自评。'
          : (
            <>
              {cur.type === 'open' && revealed ? <div style={{ marginBottom: 6 }}><b>参考答案：</b>{String(cur.ans)}</div> : null}
              <div>
                <b>解释：</b>
                {cur.exp}
              </div>
              <div style={{ marginTop: 4 }}>
                <b>出处：</b>
                {cur.ev}（回看 §{cur.ch}）
              </div>
            </>
          )}
      </div>

      <div className="ctrl">
        <button className="btn ghost" onClick={() => go(-1)} disabled={idx === 0}>
          上一题
        </button>
        <button className="btn" onClick={() => go(1)} disabled={idx >= items.length - 1}>
          下一题
        </button>
      </div>
    </div>
  );
};

// ---------- §9-2 ----------

const NODES = [
  { id: 'K01', name: '视觉指令微调', ch: 2, pre: [] as string[] },
  { id: 'K02', name: 'GPT-4 造数据', ch: 3, pre: ['K01'] },
  { id: 'K03', name: '符号化上下文', ch: 3, pre: ['K02'] },
  { id: 'K04', name: '指令数据三分型', ch: 3, pre: ['K02', 'K03'] },
  { id: 'K05', name: 'CLIP 视觉编码器', ch: 4, pre: ['K01'] },
  { id: 'K06', name: '线性投影与视觉 token', ch: 4, pre: ['K05', 'K01'] },
  { id: 'K07', name: '两阶段训练', ch: 5, pre: ['K06', 'K03'] },
  { id: 'K08', name: '指令跟随序列', ch: 6, pre: ['K07', 'K06'] },
  { id: 'K09', name: 'GPT-4 裁判与相对分', ch: 7, pre: ['K07'] },
  { id: 'K10', name: 'LLaVA-Bench 双基准', ch: 7, pre: ['K09'] },
  { id: 'K11', name: 'ScienceQA 与集成', ch: 8, pre: ['K07', 'K09'] },
  { id: 'K12', name: '涌现与局限', ch: 8, pre: ['K10', 'K11'] },
];

const pos = (i: number): { x: number; y: number } => ({
  x: 130 + (i % 4) * 260,
  y: 64 + Math.floor(i / 4) * 84,
});

export const Ch9Map: React.FC<WidgetProps> = () => {
  const [sel, setSel] = useState(0);
  const node = NODES[sel];

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      NODES.forEach((n, i) => {
        n.pre.forEach((p) => {
          const from = NODES.findIndex((x) => x.id === p);
          const a = pos(from);
          const b = pos(i);
          const active = sel === i || sel === from;
          ctx.strokeStyle = active ? SEM.green : SEM.line;
          ctx.lineWidth = active ? 3 : 2;
          ctx.beginPath();
          ctx.moveTo(a.x + 24, a.y);
          ctx.bezierCurveTo(a.x + 100, a.y, b.x - 100, b.y, b.x - 24, b.y);
          ctx.stroke();
        });
      });
      NODES.forEach((n, i) => {
        const p = pos(i);
        const active = i === sel;
        const related = node.pre.includes(n.id) || n.pre.includes(node.id);
        ctx.beginPath();
        ctx.arc(p.x, p.y, active ? 24 : 18, 0, Math.PI * 2);
        ctx.fillStyle = active ? SEM.orange : related ? 'rgba(39,68,110,0.14)' : SEM.white;
        ctx.fill();
        ctx.strokeStyle = active ? SEM.orange : SEM.line;
        ctx.lineWidth = active ? 3 : 2;
        ctx.stroke();
        drawSceneLabel(ctx, p.x - 6, p.y + 1, String(i + 1), active ? SEM.ink : SEM.muted, 14);
      });
    },
    [sel, node]
  );

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="chip-row" style={{ marginTop: 12 }}>
        {NODES.map((n, i) => (
          <button key={n.id} className={`chip ${i === sel ? 'active' : ''}`} onClick={() => setSel(i)}>
            {i + 1}. {n.name}
          </button>
        ))}
      </div>
      <div className="stat-row">
        <div className="stat">
          <div className="k">知识点</div>
          <div className="v" style={{ fontSize: '1.05rem' }}>
            {node.id} {node.name}
          </div>
        </div>
        <div className="stat">
          <div className="k">前置</div>
          <div className="v" style={{ fontSize: '1.05rem' }}>
            {node.pre.length ? node.pre.join('、') : '无（根节点）'}
          </div>
        </div>
        <div className="stat">
          <div className="k">回看</div>
          <div className="v">§{node.ch}</div>
        </div>
      </div>
      <div className="feedback">这个依赖图的每个节点都能在 §{node.ch} 找到对应的交互模块；序号与画布上的编号一一对应。</div>
    </div>
  );
};
