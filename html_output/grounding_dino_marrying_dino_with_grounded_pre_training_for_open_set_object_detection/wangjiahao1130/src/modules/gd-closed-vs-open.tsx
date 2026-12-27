import React, { useEffect, useRef, useState } from 'react';
import { C, drawBox, drawItem, drawNote, drawStall, setupCanvas, type ItemKind } from './gd-kit';

const W = 1440;
const H = 424;
const PANEL = 700;
const RIGHT_X = 740;

const LIST = ['台灯', '相框', '拖鞋'] as const;
const PHRASES = ['不是穿的', '比手掌小', '外面是蓝的'] as const;

const ITEMS: { kind: ItemKind; x: number; y: number; s: number; name: string }[] = [
  { kind: 'cup', x: 96, y: 336, s: 0.95, name: '杯子' },
  { kind: 'radio', x: 208, y: 330, s: 0.88, name: '收音机' },
  { kind: 'slipper', x: 320, y: 348, s: 0.88, name: '拖鞋' },
  { kind: 'lamp', x: 428, y: 322, s: 0.82, name: '台灯' },
  { kind: 'frame', x: 528, y: 330, s: 0.78, name: '相框' },
  { kind: 'plant', x: 616, y: 318, s: 0.7, name: '盆栽' },
];

export function GdClosedVsOpen() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [listPick, setListPick] = useState<string | null>(null);
  const [phrases, setPhrases] = useState<boolean[]>([false, false, false]);

  const allPhrases = phrases.every(Boolean);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    // 两桌之间不要留白，先铺一层墙面底
    ctx.fillStyle = C.wall;
    ctx.fillRect(0, 0, W, H);

    // 左：清单模式
    ctx.save();
    drawStall(ctx, PANEL, H, { lampX: 70 });
    // 清单里没有杯子，所以杯子保持暗淡
    ITEMS.forEach((it) => {
      const inList = LIST.includes(it.name as (typeof LIST)[number]);
      drawItem(ctx, it.kind, it.x, it.y, it.s, { dim: !inList });
      if (listPick === it.name) {
        drawBox(ctx, it.x - 44, it.y - 104, 88, 108, { tone: C.green, label: it.name });
      }
    });
    drawNote(ctx, 24, 30, 190, 118, ['台灯', '相框', '拖鞋'], { title: '清单上只有这三样', size: 19 });
    ctx.restore();

    // 右：听描述
    ctx.save();
    ctx.translate(RIGHT_X, 0);
    drawStall(ctx, PANEL, H, { lampX: 70 });
    const excluded = new Set<string>();
    if (phrases[0]) excluded.add('拖鞋');
    if (phrases[1]) { excluded.add('台灯'); excluded.add('相框'); excluded.add('盆栽'); }
    if (phrases[2]) excluded.add('收音机');
    ITEMS.forEach((it) => {
      const out = excluded.has(it.name);
      drawItem(ctx, it.kind, it.x, it.y, it.s, { dim: out, glow: allPhrases && it.name === '杯子' ? 'rgba(47,143,91,0.5)' : undefined });
      if (allPhrases && it.name === '杯子') {
        drawBox(ctx, it.x - 42, it.y - 102, 84, 106, { tone: C.green, label: 'cup' });
      }
    });
    drawNote(ctx, 24, 30, 236, 140, ['不是穿的', '比手掌小', '外面是蓝的'], { title: '买家这么描述', size: 19 });
    ctx.restore();

    // 分隔线
    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.14)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(720, 24);
    ctx.lineTo(720, H - 40);
    ctx.stroke();
    ctx.restore();
  }, [listPick, phrases, allPhrases]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} style={{ display: 'block' }} />

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        <div style={{ width: PANEL }}>
          <div style={{ fontSize: 22, color: C.muted, marginBottom: 8 }}>点清单上的词，摊主只认这三个</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {LIST.map((w) => (
              <button
                key={w}
                onClick={() => setListPick(w)}
                style={{
                  fontSize: 24,
                  padding: '8px 18px',
                  borderRadius: 10,
                  border: `2px solid ${listPick === w ? C.green : 'rgba(31,42,58,0.18)'}`,
                  background: listPick === w ? 'rgba(47,143,91,0.12)' : '#fffdf8',
                  color: C.ink,
                  cursor: 'pointer',
                }}
              >
                {w}
              </button>
            ))}
          </div>
          {listPick && listPick !== '杯子' && (
            <div style={{ fontSize: 21, color: C.red, marginTop: 8 }}>
              清单里没有「杯子」，摊主只能摇头
            </div>
          )}
        </div>

        <div style={{ width: PANEL }}>
          <div style={{ fontSize: 22, color: C.muted, marginBottom: 8 }}>点片语，看描述怎么把范围收窄</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {PHRASES.map((p, i) => (
              <button
                key={p}
                onClick={() => setPhrases((prev) => prev.map((v, k) => (k === i ? !v : v)))}
                style={{
                  fontSize: 24,
                  padding: '8px 16px',
                  borderRadius: 10,
                  border: `2px solid ${phrases[i] ? C.orange : 'rgba(31,42,58,0.18)'}`,
                  background: phrases[i] ? 'rgba(217,116,48,0.12)' : '#fffdf8',
                  color: C.ink,
                  cursor: 'pointer',
                }}
              >
                {p}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 21, color: allPhrases ? C.green : C.muted, marginTop: 8 }}>
            {allPhrases ? '三个片语合起来，只剩那只杯子' : `已排除 ${countExcluded(phrases)} 件，还没唯一`}
          </div>
        </div>
      </div>
    </div>
  );
}

function countExcluded(p: boolean[]) {
  let n = 0;
  if (p[0]) n += 1;
  if (p[1]) n += 3;
  if (p[2]) n += 1;
  return n;
}
