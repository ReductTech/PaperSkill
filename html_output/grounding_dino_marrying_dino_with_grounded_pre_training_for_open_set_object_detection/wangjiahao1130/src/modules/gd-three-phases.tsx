import React, { useEffect, useRef, useState } from 'react';
import { C, setupCanvas } from './gd-kit';

const W = 820;
const H = 472;

type NodeKey = 'A' | 'B' | 'C';
const NODES: { key: NodeKey; x: number; w: number; title: string; sub: string; icon: string }[] = [
  { key: 'A', x: 28, w: 224, title: '扫视时对词', sub: '颈部融合', icon: 'eye' },
  { key: 'B', x: 288, w: 224, title: '挑候选时对词', sub: '查询初始化', icon: 'flag' },
  { key: 'C', x: 548, w: 224, title: '端详时对词', sub: '头部融合', icon: 'lens' },
];

const CMP = [
  { name: 'GLIP', desc: '只在扫视阶段融', on: ['A'] },
  { name: 'OV-DETR', desc: '只在挑候选阶段融', on: ['B'] },
  { name: 'OmDet', desc: '只在头部融', on: ['C'] },
  { name: 'Grounding DINO', desc: '三个阶段都融', on: ['A', 'B', 'C'] },
];

export function GdThreePhases() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState<Record<NodeKey, boolean>>({ A: true, B: true, C: true });
  const [tick, setTick] = useState(0);

  // 词块沿连线流动：低频重绘即可，避免整页高频重排
  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 1000), 90);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const cv = ref.current as HTMLCanvasElement;
    const ctx = setupCanvas(cv, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 顶部：买家的那句话，作为贯穿全程的“词”
    ctx.save();
    ctx.fillStyle = 'rgba(217,116,48,0.10)';
    ctx.beginPath();
    ctx.roundRect(28, 18, 744, 52, 10);
    ctx.fill();
    ctx.fillStyle = C.orange;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('买家的话：装热水的 · 有把儿的 · 蓝的', 46, 52);
    ctx.restore();

    // 三个节点之间的流向
    NODES.forEach((n, i) => {
      if (i === 0) return;
      const prev = NODES[i - 1];
      const x1 = prev.x + prev.w;
      const x2 = n.x;
      const y = 250;
      const active = on[prev.key] && on[n.key];
      ctx.save();
      ctx.strokeStyle = active ? C.orange : 'rgba(31,42,58,0.22)';
      ctx.lineWidth = active ? 4 : 2;
      ctx.setLineDash(active ? [] : [8, 7]);
      ctx.beginPath();
      ctx.moveTo(x1 + 4, y);
      ctx.lineTo(x2 - 12, y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(x2 - 4, y);
      ctx.lineTo(x2 - 16, y - 7);
      ctx.lineTo(x2 - 16, y + 7);
      ctx.closePath();
      ctx.fillStyle = active ? C.orange : 'rgba(31,42,58,0.30)';
      ctx.fill();
      // 词块流动
      if (active) {
        ctx.fillStyle = 'rgba(217,116,48,0.85)';
        for (let k = 0; k < 2; k += 1) {
          const t = (Date.now() / 900 + k * 0.5 + i * 0.3) % 1;
          ctx.beginPath();
          ctx.arc(x1 + 8 + (x2 - x1 - 24) * t, y, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    });

    // 节点
    NODES.forEach((n) => {
      const active = on[n.key];
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(n.x, 104, n.w, 292, 16);
      ctx.fillStyle = active ? 'rgba(217,116,48,0.08)' : 'rgba(255,253,248,0.9)';
      ctx.fill();
      ctx.strokeStyle = active ? C.orange : 'rgba(31,42,58,0.18)';
      ctx.lineWidth = active ? 3 : 2;
      ctx.stroke();

      // 图标
      const cx = n.x + n.w / 2;
      ctx.strokeStyle = active ? C.orange : C.muted;
      ctx.fillStyle = active ? C.orange : C.muted;
      ctx.lineWidth = 3;
      if (n.icon === 'eye') {
        ctx.beginPath();
        ctx.ellipse(cx, 176, 40, 24, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, 176, 11, 0, Math.PI * 2);
        ctx.fill();
      } else if (n.icon === 'flag') {
        ctx.beginPath();
        ctx.moveTo(cx - 14, 206);
        ctx.lineTo(cx - 14, 150);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx - 14, 150);
        ctx.lineTo(cx + 26, 160);
        ctx.lineTo(cx - 14, 172);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(cx - 6, 172, 20, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + 9, 187);
        ctx.lineTo(cx + 28, 206);
        ctx.stroke();
      }

      ctx.fillStyle = C.ink;
      ctx.font = '600 25px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(n.title, cx, 254);
      ctx.fillStyle = C.muted;
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(n.sub, cx, 288);
      ctx.fillStyle = active ? C.orange : C.muted;
      ctx.font = '600 21px system-ui, sans-serif';
      ctx.fillText(active ? '词能流到这里' : '词在这里断了', cx, 336);
      ctx.restore();
    });

    // 底部提示
    ctx.save();
    ctx.fillStyle = C.muted;
    ctx.font = '21px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('点节点开关，看词能跟到哪一步', 30, 448);
    ctx.restore();
  }, [on, tick]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cv = e.currentTarget;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const node = NODES.find((n) => x >= n.x && x <= n.x + n.w && y >= 104 && y <= 396);
    if (!node) return;
    setOn((prev) => ({ ...prev, [node.key]: !prev[node.key] }));
  };

  const activeKeys = (Object.keys(on) as NodeKey[]).filter((k) => on[k]);
  const bestMatch = CMP.find(
    (c) => c.on.length === activeKeys.length && c.on.every((k) => activeKeys.includes(k as NodeKey)),
  );

  return (
    <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start' }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 22, color: C.muted }}>已有的做法各自只占一个环节</div>
        {CMP.map((c) => {
          const isMe = c.name === 'Grounding DINO';
          const matched = bestMatch?.name === c.name;
          return (
            <div
              key={c.name}
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                border: `2px solid ${matched ? (isMe ? C.orange : C.blue) : 'rgba(31,42,58,0.10)'}`,
                background: matched ? (isMe ? 'rgba(217,116,48,0.10)' : 'rgba(43,95,158,0.08)') : 'rgba(255,255,255,0.5)',
              }}
            >
              <div style={{ fontSize: 25, fontWeight: 700, color: isMe ? C.orange : C.ink }}>{c.name}</div>
              <div style={{ fontSize: 21, color: C.muted, marginTop: 4 }}>{c.desc}</div>
            </div>
          );
        })}
        <div style={{ fontSize: 21, color: C.ink, lineHeight: 1.5, marginTop: 4 }}>
          三处都对词，词才能从扫视一路跟到端详；只对一处，后面的步骤就只能在残缺的信息上判断。
        </div>
      </div>
    </div>
  );
}
