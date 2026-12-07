import React, { useState } from 'react';

type Box = { id: string; fish: string; score: number; x: number; y: number; w: number; h: number };

const BOXES: Box[] = [
  { id: 'A1', fish: 'A', score: 0.95, x: 90, y: 90, w: 200, h: 130 },
  { id: 'A2', fish: 'A', score: 0.86, x: 102, y: 100, w: 200, h: 130 },
  { id: 'A3', fish: 'A', score: 0.84, x: 110, y: 100, w: 196, h: 126 },
  { id: 'B1', fish: 'B', score: 0.91, x: 410, y: 250, w: 210, h: 130 },
  { id: 'B2', fish: 'B', score: 0.73, x: 430, y: 260, w: 205, h: 128 },
  { id: 'C1', fish: 'C', score: 0.88, x: 620, y: 100, w: 200, h: 120 },
  { id: 'C2', fish: 'C', score: 0.70, x: 635, y: 108, w: 196, h: 118 },
  { id: 'D1', fish: 'D', score: 0.82, x: 640, y: 380, w: 210, h: 130 },
  { id: 'E1', fish: 'E', score: 0.60, x: 660, y: 397, w: 210, h: 124 },
];

// 分数标签的固定位置：同一条鱼的若干重叠框如果各自标在框的左上角会互相压住，
// 这里把 9 个标签按组排成一行行小标签，压在各自框的上沿（见 static 审图）。
const LABEL_POS: Record<string, { x: number; y: number; anchor?: 'start' | 'end' }> = {
  A1: { x: 94, y: 80 },
  A2: { x: 192, y: 80 },
  A3: { x: 290, y: 80 },
  B1: { x: 414, y: 240 },
  B2: { x: 512, y: 240 },
  C1: { x: 624, y: 90 },
  C2: { x: 722, y: 90 },
  D1: { x: 644, y: 370 },
  E1: { x: 892, y: 549, anchor: 'end' },
};

const FISH: Record<string, { cx: number; cy: number }> = {
  A: { cx: 190, cy: 155 }, B: { cx: 515, cy: 315 }, C: { cx: 720, cy: 160 },
  D: { cx: 720, cy: 440 }, E: { cx: 810, cy: 454 },
};

const iou = (a: Box, b: Box) => {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  return inter / (a.w * a.h + b.w * b.h - inter);
};

export function FcNms() {
  const [thr, setThr] = useState(0.7);
  const sorted = [...BOXES].sort((a, b) => b.score - a.score);
  const kept: Box[] = [];
  const dropped: Box[] = [];
  sorted.forEach((b) => {
    if (kept.every((k) => iou(k, b) <= thr)) kept.push(b);
    else dropped.push(b);
  });
  const fishKept = new Set(kept.map((b) => b.fish)).size;
  const feedback = kept.length === 5
    ? { text: `剩 5 条记录，5 条鱼各一条${Math.abs(thr - 0.7) < 0.001 ? '：阈值 0.7 与论文一致。' : '；论文固定用 0.7。'}`, tone: 'is-good' }
    : kept.length > 5
      ? { text: `剩 ${kept.length} 条：有重复框没被压掉，同一条鱼会被报两次。`, tone: 'is-bad' }
      : { text: `剩 ${kept.length} 条：有鱼的全部框被压掉，漏检了（覆盖 ${fishKept}/5 条鱼）。`, tone: 'is-bad' };

  return (
    <div className="fc-root">
      <div className="fc-abs" style={{ left: 0, top: 0, width: 900, height: 560 }}>
        <svg viewBox="0 0 900 560" className="fc-svg" role="img"
          aria-label="同一条鱼被多个候选框套住，按阈值保留一条记录">
          <rect x="0" y="0" width="900" height="560" fill="#e9f0e1" rx="16" />
          <rect x="0" y="0" width="900" height="28" className="fc-bank" />
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={40 + i * 100} y1="28" x2={40 + i * 100} y2="560" className="fc-grid" />
          ))}
          {Object.entries(FISH).map(([k, f]) => (
            <g key={k}>
              <ellipse cx={f.cx} cy={f.cy} rx="46" ry="20" fill="#76906a" opacity="0.85" />
              <path d={`M${f.cx + 46} ${f.cy} l22 -12 l0 24 z`} fill="#76906a" opacity="0.85" />
              <text x={f.cx} y={f.cy + 52} textAnchor="middle" fontSize="28" fill="#21324a">鱼 {k}</text>
            </g>
          ))}
          {BOXES.map((b) => {
            const isKept = kept.some((k) => k.id === b.id);
            const pos = LABEL_POS[b.id];
            return (
              <g key={b.id} opacity={isKept ? 1 : 0.42}>
                <rect x={b.x} y={b.y} width={b.w} height={b.h}
                  fill={isKept ? 'rgba(34,141,92,0.10)' : 'rgba(196,63,82,0.06)'}
                  stroke={isKept ? '#228d5c' : '#c43f52'} strokeWidth={isKept ? 4 : 2}
                  strokeDasharray={isKept ? undefined : '8 6'} />
                <text x={pos.x} y={pos.y} textAnchor={pos.anchor || 'start'} fontSize="24" fill={isKept ? '#228d5c' : '#c43f52'}>
                  {b.id} {b.score.toFixed(2)}
                </text>
              </g>
            );
          })}
          <text x="24" y="540" fontSize="28" fill="#68778f">
            实线 = 保留（{kept.length}），虚线 = 压掉（{dropped.length}）
          </text>
        </svg>
      </div>

      <div className="fc-abs fc-col" style={{ left: 924, top: 0, width: 548, height: 622, gap: 12 }}>
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-h" style={{ fontSize: 28 }}>NMS 阈值</span>
          <span className="fc-num">{thr.toFixed(2)}</span>
        </div>
        <input className="fc-slider is-orange" type="range" min={0.5} max={0.9} step={0.01} value={thr}
          aria-label="非极大值抑制阈值" onChange={(e) => setThr(Number(e.target.value))} />
        <div className="fc-row" style={{ justifyContent: 'space-between' }}>
          <span className="fc-muted">保留记录</span>
          <span className="fc-big" style={{ color: kept.length === 5 ? '#228d5c' : '#c43f52' }}>{kept.length}</span>
        </div>
        <div className="fc-keptlist" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
          {kept.slice(0, 6).map((b) => (
            <div key={b.id} className="fc-keptrow">
              <span>{b.fish} 号鱼</span><span>{b.score.toFixed(2)}</span>
            </div>
          ))}
          {kept.length > 6 && (
            <div className="fc-keptrow is-dup"><span>…还有 {kept.length - 6} 条</span><span>—</span></div>
          )}
        </div>
        <div className={`fc-fb ${feedback.tone}`} style={{ minHeight: 92, marginTop: 'auto' }}>
          <span>{feedback.text}</span>
        </div>
        <div className="fc-note">NMS 后约 2000，测试取 300；不做 NMS 6000 → 55.2%（Table 2）。</div>
      </div>
    </div>
  );
}
