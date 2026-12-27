import React, { useEffect, useRef, useState } from 'react';
import { C, setupCanvas } from './gd-kit';

const W = 1440;
const H = 470;
const N = 9;
const CELL = 38;
const MX = 46;
const MY = 74;

const TOKENS = ['杯', '子', '.', '拖', '鞋', '.', '收', '音', '机'];
const GROUP = [0, 0, 0, 1, 1, 1, 2, 2, 2];
const GROUP_NAME = ['杯子', '拖鞋', '收音机'];

type Mode = 'sentence' | 'word' | 'sub';
const MODES: { key: Mode; name: string; desc: string }[] = [
  { key: 'sentence', name: '句子级', desc: '整句压成一个向量，句内细节丢了' },
  { key: 'word', name: '词级', desc: '词能互相看，拖鞋会污染杯子' },
  { key: 'sub', name: '子句级', desc: '只在同一词组内互看' },
];

export function GdSubSentence() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('word');
  const [cell, setCell] = useState<{ r: number; c: number } | null>(null);

  useEffect(() => {
    const ctx = setupCanvas(ref.current as HTMLCanvasElement, W, H);
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    // 标题
    ctx.save();
    ctx.fillStyle = C.ink;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('注意力矩阵：谁在看谁', MX - 10, 42);
    ctx.restore();

    if (mode === 'sentence') {
      ctx.save();
      ctx.fillStyle = 'rgba(31,42,58,0.06)';
      ctx.beginPath();
      ctx.roundRect(MX, MY, N * CELL, N * CELL, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(31,42,58,0.18)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = C.muted;
      ctx.font = '600 26px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('整句 → 一个向量', MX + (N * CELL) / 2, MY + (N * CELL) / 2 - 12);
      ctx.font = '21px system-ui, sans-serif';
      ctx.fillText('没有逐词位置，也就没有细粒度', MX + (N * CELL) / 2, MY + (N * CELL) / 2 + 26);
      ctx.restore();
    } else {
      // 行列标签
      ctx.save();
      ctx.font = '17px system-ui, sans-serif';
      ctx.textAlign = 'center';
      TOKENS.forEach((t, i) => {
        ctx.fillStyle = C.muted;
        ctx.fillText(t, MX + i * CELL + CELL / 2, MY - 10);
        ctx.fillText(t, MX - 16, MY + i * CELL + CELL / 2 + 6);
      });
      ctx.restore();

      for (let r = 0; r < N; r += 1) {
        for (let c = 0; c < N; c += 1) {
          const same = GROUP[r] === GROUP[c];
          const allowed = mode === 'sub' ? same : true;
          const x = MX + c * CELL;
          const y = MY + r * CELL;
          ctx.fillStyle = allowed
            ? mode === 'sub'
              ? 'rgba(217,116,48,0.55)'
              : same
                ? 'rgba(43,95,158,0.42)'
                : 'rgba(191,63,80,0.42)'
            : 'rgba(31,42,58,0.05)';
          ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
          if (!allowed) {
            ctx.strokeStyle = 'rgba(31,42,58,0.10)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 4, y + CELL - 4);
            ctx.lineTo(x + CELL - 4, y + 4);
            ctx.stroke();
          }
        }
      }
      // 组框
      ctx.save();
      ctx.strokeStyle = C.ink;
      ctx.lineWidth = 2.4;
      for (let g = 0; g < 3; g += 1) {
        ctx.strokeRect(MX + g * 3 * CELL, MY + g * 3 * CELL, 3 * CELL, 3 * CELL);
      }
      ctx.restore();

      if (cell) {
        ctx.save();
        ctx.strokeStyle = C.ink;
        ctx.lineWidth = 3;
        ctx.strokeRect(MX + cell.c * CELL, MY + cell.r * CELL, CELL, CELL);
        ctx.restore();
      }
    }

    // 右侧说明
    ctx.save();
    ctx.translate(620, 0);
    ctx.fillStyle = C.ink;
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('输入是三个类别名拼成的一句话：', 0, 44);
    ctx.fillStyle = C.orange;
    ctx.font = '600 23px system-ui, sans-serif';
    ctx.fillText('杯子 . 拖鞋 . 收音机', 0, 78);

    const idx = MODES.findIndex((m) => m.key === mode);
    MODES.forEach((m, i) => {
      const y = 104 + i * 62;
      const on = i === idx;
      ctx.beginPath();
      ctx.roundRect(0, y, 760, 52, 10);
      ctx.fillStyle = on ? 'rgba(217,116,48,0.10)' : 'rgba(255,253,248,0.8)';
      ctx.fill();
      ctx.strokeStyle = on ? C.orange : 'rgba(31,42,58,0.12)';
      ctx.lineWidth = on ? 2.4 : 1.4;
      ctx.stroke();
      ctx.fillStyle = on ? C.orange : C.ink;
      ctx.font = '600 22px system-ui, sans-serif';
      ctx.fillText(m.name, 16, y + 34);
      ctx.fillStyle = C.muted;
      ctx.font = '20px system-ui, sans-serif';
      ctx.fillText(m.desc, 120, y + 34);
    });

    // 判定结果
    const verdict =
      mode === 'sentence'
        ? { text: '只剩整句向量，杯子判不出来', tone: C.muted }
        : mode === 'word'
          ? { text: '拖鞋的注意力渗到杯子上，杯子被判成 slipper', tone: C.red }
          : { text: '三组各自独立，杯子 = cup', tone: C.green };
    ctx.fillStyle = verdict.tone;
    ctx.font = '600 24px system-ui, sans-serif';
    const lines = wrap(verdict.text, 30);
    lines.forEach((ln, i) => ctx.fillText(ln, 0, 320 + i * 34));

    ctx.fillStyle = C.muted;
    ctx.font = '20px system-ui, sans-serif';
    if (cell && mode !== 'sentence') {
      const same = GROUP[cell.r] === GROUP[cell.c];
      ctx.fillText(
        `「${TOKENS[cell.r]}」看「${TOKENS[cell.c]}」：${same ? '同组，允许' : mode === 'sub' ? '跨组，被遮罩' : '跨组，未被遮罩'}`,
        0,
        406,
      );
    } else {
      ctx.fillText('点矩阵任意一格，看这对词允不允许互相看', 0, 406);
    }
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = 'rgba(31,42,58,0.12)';
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(600, 20);
    ctx.lineTo(600, H - 24);
    ctx.stroke();
    ctx.restore();
  }, [mode, cell]);

  const hit = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (mode === 'sentence') return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) * (W / r.width);
    const y = (e.clientY - r.top) * (H / r.height);
    const c = Math.floor((x - MX) / CELL);
    const row = Math.floor((y - MY) / CELL);
    if (c >= 0 && c < N && row >= 0 && row < N) setCell({ r: row, c });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <canvas ref={ref} onClick={hit} style={{ display: 'block', cursor: 'pointer' }} />
      <div style={{ display: 'flex', gap: 12 }}>
        {MODES.map((m) => (
          <button
            key={m.key}
            onClick={() => { setMode(m.key); setCell(null); }}
            style={{
              fontSize: 23,
              padding: '8px 22px',
              borderRadius: 10,
              border: `2px solid ${mode === m.key ? C.orange : 'rgba(31,42,58,0.18)'}`,
              background: mode === m.key ? 'rgba(217,116,48,0.12)' : '#fffdf8',
              color: C.ink,
              cursor: 'pointer',
            }}
          >
            {m.name}
          </button>
        ))}
        <span style={{ fontSize: 21, color: C.muted, alignSelf: 'center', marginLeft: 6 }}>
          三种表示都能跑，差别在词与词之间允不允许互相看
        </span>
      </div>
    </div>
  );
}

function wrap(text: string, per: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += per) out.push(text.slice(i, i + per));
  return out;
}
