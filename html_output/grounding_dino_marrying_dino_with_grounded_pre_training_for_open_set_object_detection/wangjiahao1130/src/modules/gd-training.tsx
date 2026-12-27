import React, { useEffect, useRef, useState } from 'react';
import { C, drawStall, setupCanvas } from './gd-kit';

const W = 900;
const H = 396;
const TRUTH = { x: 118, y: 168, w: 104, h: 112 };

const DATA = [
  { name: '检测数据', body: '类别名拼成一句，框来自标注', detail: 'COCO / O365 / OI：把类别名随机采样拼成句子' },
  { name: 'grounding 数据', body: '短语与框成对出现', detail: 'GoldG（Flickr30k + Visual Genome）、RefC：短语级对齐' },
  { name: 'caption 数据', body: '图上自动标注的整句', detail: '伪标注：GLIP-T 标注给 T 模型，GLIP-L 标注给 L 模型' },
];

export function GdTraining() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [pred, setPred] = useState({ x: 158, y: 184, w: 118, h: 124 });
  const [card, setCard] = useState(0);
  const dragRef = useRef(false);

  const iou = overlapIou(pred, TRUTH);
  const l1 = (Math.abs(pred.x - TRUTH.x) + Math.abs(pred.y - TRUTH.y) + Math.abs(pred.w - TRUTH.w) + Math.abs(pred.h - TRUTH.h)) / 400;

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    drawStall(ctx, W, H, { lampX: 70 });

    // 真值框
    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.5)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 7]);
    ctx.strokeRect(TRUTH.x, TRUTH.y, TRUTH.w, TRUTH.h);
    ctx.setLineDash([]);
    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('真值框', TRUTH.x, TRUTH.y - 12);
    ctx.restore();

    // 重合区
    const ix = Math.max(pred.x, TRUTH.x);
    const iy = Math.max(pred.y, TRUTH.y);
    const iw = Math.min(pred.x + pred.w, TRUTH.x + TRUTH.w) - ix;
    const ih = Math.min(pred.y + pred.h, TRUTH.y + TRUTH.h) - iy;
    if (iw > 0 && ih > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(47,143,91,${0.15 + 0.5 * iou})`;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.restore();
    }

    // 预测框 + 右下角把手
    ctx.save();
    ctx.strokeStyle = C.orange;
    ctx.lineWidth = 3.2;
    ctx.strokeRect(pred.x, pred.y, pred.w, pred.h);
    ctx.fillStyle = C.orange;
    ctx.beginPath();
    ctx.arc(pred.x + pred.w, pred.y + pred.h, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C.ink;
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('预测框（拖右下角）', pred.x, pred.y - 12);
    ctx.restore();

    // 场景里的词标签
    ctx.save();
    ctx.fillStyle = C.muted;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('桌上这只杯子，标注里写的是 cup', 40, H - 22);
    ctx.restore();
  }, [pred, iou]);

  const pointer = (e: React.MouseEvent<HTMLCanvasElement>, down = false) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const onHandle = Math.hypot(x - (pred.x + pred.w), y - (pred.y + pred.h)) < 26;
    if (down && !onHandle) return;
    if (down) dragRef.current = true;
    if (!dragRef.current) return;
    setPred((p) => ({
      ...p,
      w: Math.max(60, Math.min(230, x - p.x)),
      h: Math.max(60, Math.min(180, y - p.y)),
    }));
  };

  const cupScore = 0.55 + 0.4 * iou;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        <canvas
          ref={ref}
          style={{ display: 'block', cursor: 'grab' }}
          onMouseDown={(e) => pointer(e, true)}
          onMouseMove={(e) => pointer(e)}
          onMouseUp={() => { dragRef.current = false; }}
          onMouseLeave={() => { dragRef.current = false; }}
        />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ fontSize: 22, color: C.muted }}>三类数据，各教一件事</div>
          {DATA.map((d, i) => (
            <button
              key={d.name}
              onClick={() => setCard(i)}
              style={{
                textAlign: 'left',
                padding: '10px 14px',
                borderRadius: 12,
                border: `2px solid ${card === i ? C.orange : 'rgba(31,42,58,0.12)'}`,
                background: card === i ? 'rgba(217,116,48,0.10)' : 'rgba(255,255,255,0.5)',
                cursor: 'pointer',
              }}
            >
              <div style={{ fontSize: 23, fontWeight: 700, color: card === i ? C.orange : C.ink }}>{d.name}</div>
              <div style={{ fontSize: 20, color: C.muted, marginTop: 2 }}>{d.body}</div>
            </button>
          ))}
          <div style={{ fontSize: 20, color: C.ink, lineHeight: 1.45 }}>{DATA[card].detail}</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 26, alignItems: 'center' }}>
        <Metric label="L1 偏差" value={Math.min(1, l1 * 2.2)} text={`${(l1 * 100).toFixed(0)}%`} tone={C.red} />
        <Metric label="框重合" value={iou} text={iou.toFixed(2)} tone={C.green} />
        <Metric label="cup 得分" value={cupScore} text={cupScore.toFixed(2)} tone={C.blue} />
        <span style={{ fontSize: 21, color: iou > 0.85 ? C.green : C.red, whiteSpace: 'nowrap' }}>
          {iou > 0.85 ? '框贴合，名字的分才拿得到' : '框没贴合，位置分先扣掉一大截'}
        </span>
      </div>
    </div>
  );
}

function Metric({ label, value, text, tone }: { label: string; value: number; text: string; tone: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ fontSize: 21, color: C.ink, whiteSpace: 'nowrap' }}>{label}</span>
      <div style={{ width: 150, height: 12, borderRadius: 6, background: 'rgba(31,42,58,0.10)' }}>
        <div style={{ width: `${Math.min(100, value * 100)}%`, height: '100%', borderRadius: 6, background: tone }} />
      </div>
      <span style={{ fontSize: 21, color: tone, fontWeight: 600, whiteSpace: 'nowrap' }}>{text}</span>
    </div>
  );
}

function overlapIou(a: { x: number; y: number; w: number; h: number }, b: typeof a) {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.w, b.x + b.w);
  const y2 = Math.min(a.y + a.h, b.y + b.h);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const uni = a.w * a.h + b.w * b.h - inter;
  return uni <= 0 ? 0 : inter / uni;
}
