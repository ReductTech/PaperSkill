import React, { useRef, useState } from 'react';
import type { WidgetProps } from './registry';
import { useStaticScene } from './useScene';
import { clamp } from '../lib/canvasKit';
import { SEM, clearScene, drawSceneLabel, roundRect, drawCloth, drawLegend } from './sceneKit';

// §4-1 维度对齐：drag the cloth width until it matches the garment width.
// §4-2 三部件热点：click a stage of Figure 1 and highlight the active path.

const W = 1080;
const H = 280;

const GARMENT_X = 780;
const GARMENT_W = 220;
const TARGET = 1;
const TOL = 0.035;

export const Ch4DimAlign: React.FC<WidgetProps> = () => {
  const [w, setW] = useState(0.58);
  const draggingRef = useRef(false);
  const ok = Math.abs(w - TARGET) < TOL;

  const setFromPointer = (clientX: number, canvas: HTMLCanvasElement) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) * W) / rect.width;
    // Direct mapping: the pointer drags the right edge of the cloth.
    setW(clamp((x - 90) / GARMENT_W, 0.4, 1.2));
  };

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      // 衣身：词嵌入宽度，固定
      roundRect(ctx, 90, 158, GARMENT_W, 84, 10);
      ctx.fillStyle = 'rgba(184,201,167,0.35)';
      ctx.fill();
      ctx.strokeStyle = SEM.dark;
      ctx.lineWidth = 3;
      ctx.stroke();
      drawSceneLabel(ctx, 100, 206, '衣身', SEM.muted, 16);

      // 布片：视觉特征宽度，可拖
      const clothW = GARMENT_W * w;
      drawCloth(ctx, 90, 44, clothW, 84, ok ? 'rgba(34,141,92,0.20)' : 'rgba(240,126,71,0.18)', false);
      ctx.strokeStyle = ok ? SEM.green : SEM.orange;
      ctx.lineWidth = 4;
      ctx.strokeRect(90, 44, clothW, 84);
      drawSceneLabel(ctx, 100, 92, '布片', ok ? SEM.green : SEM.wood, 16);

      // 对齐线
      ctx.strokeStyle = ok ? SEM.green : SEM.red;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(90 + GARMENT_W, 32);
      ctx.lineTo(90 + GARMENT_W, 254);
      ctx.stroke();

      if (ok) {
        for (let i = 0; i < 7; i++) {
          const y = 50 + i * 12;
          ctx.strokeStyle = SEM.green;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(90 + GARMENT_W - 8, y);
          ctx.lineTo(90 + GARMENT_W + 8, y);
          ctx.stroke();
        }
      }
    },
    [w, ok]
  );

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        style={{ cursor: draggingRef.current ? 'grabbing' : 'grab', touchAction: 'none' }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
          setFromPointer(e.clientX, e.currentTarget);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          setFromPointer(e.clientX, e.currentTarget);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      />
      <div className="ctrl">
        <label>
          布片宽度 <span className="val">{Math.round(w * 100)}%</span>
        </label>
        <input
          type="range"
          min={40}
          max={120}
          value={Math.round(w * 100)}
          onChange={(e) => setW(Number(e.target.value) / 100)}
          aria-label="布片宽度"
        />
      </div>
      <div className={`feedback ${ok ? 'good' : 'bad'}`}>
        {ok
          ? '同维：Hv = W · Zv 之后，视觉 token 的维数与词嵌入一致，可直接拼进文本序列；片数 N 一片没变（p4 式(1)）。'
          : '缝不上：两列网格的维度对不齐，接不到一条序列里。投影矩阵 W 只改维度，不改片数——把宽度拖到 100% 试试。'}
      </div>
    </div>
  );
};

// ---------- §4-2 ----------

const NODES = ['图像', 'CLIP', 'W', 'Vicuna'];

type Stage = 's1' | 's2';

export const Ch4Arch: React.FC<WidgetProps> = () => {
  const [node, setNode] = useState(1);
  const [stage, setStage] = useState<Stage>('s1');

  const trainable = (i: number): boolean => {
    if (i === 1) return false; // CLIP: always frozen
    if (i === 2) return true; // projection: trainable in both stages
    if (i === 3) return stage === 's2'; // LLM: frozen in stage 1
    return false;
  };

  const canvasRef = useStaticScene(
    W,
    H,
    (ctx) => {
      clearScene(ctx, W, H);
      const xs = [60, 320, 580, 840];
      xs.forEach((x, i) => {
        const active = i === node;
        roundRect(ctx, x, 74, 160, 92, 10);
        ctx.fillStyle = active ? 'rgba(39,68,110,0.10)' : SEM.white;
        ctx.fill();
        ctx.strokeStyle = active ? SEM.blue : SEM.line;
        ctx.lineWidth = active ? 4 : 2;
        ctx.stroke();
        drawSceneLabel(ctx, x + 18, 104, NODES[i], active ? SEM.blue : SEM.ink, 16);
        // 状态只靠颜色：橙=可训练，灰=冻结
        ctx.fillStyle = trainable(i) ? SEM.orange : SEM.muted;
        ctx.beginPath();
        ctx.arc(x + 132, 100, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = trainable(i) ? SEM.orange : SEM.muted;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x + 132, 100, 13, 0, Math.PI * 2);
        ctx.stroke();
        if (i < 3) {
          const on = i < node;
          ctx.strokeStyle = on ? SEM.green : SEM.line;
          ctx.lineWidth = on ? 4 : 2;
          ctx.beginPath();
          ctx.moveTo(x + 164, 120);
          ctx.lineTo(xs[i + 1] - 8, 120);
          ctx.stroke();
        }
      });
      drawLegend(ctx, 60, 236, [
        { color: SEM.orange, text: '可训练' },
        { color: SEM.muted, text: '冻结' },
      ]);
    },
    [node, stage]
  );

  const detail = (): { k: string; v: string }[] => {
    switch (node) {
      case 0:
        return [
          { k: '输入', v: 'Xv' },
          { k: '输出', v: '图像张量' },
          { k: '证据', v: 'p4 式(1)' },
        ];
      case 1:
        return [
          { k: '模型', v: 'CLIP ViT-L/14' },
          { k: '输出', v: 'Zv = g(Xv)' },
          { k: '状态', v: '两阶段全程冻结' },
        ];
      case 2:
        return [
          { k: '层类型', v: '线性层 W' },
          { k: '输出', v: 'Hv = W · Zv' },
          { k: '状态', v: 'Stage1 唯一可训练' },
        ];
      default:
        return [
          { k: '模型', v: 'Vicuna fφ' },
          { k: '状态', v: stage === 's1' ? 'Stage1 冻结' : 'Stage2 解冻' },
          { k: '证据', v: 'p5 §4.2' },
        ];
    }
  };

  const feedback = (): string => {
    switch (node) {
      case 0:
        return '输入是一张图像 Xv。它不会以像素形态进入语言模型，必须先被编码成特征（p4 §4.1）。';
      case 1:
        return 'CLIP ViT-L/14 是这只眼睛，给出网格特征 Zv；两个训练阶段都冻结，论文只借它的看图能力（p4；p5）。';
      case 2:
        return 'W 是唯一的新参数：把 Zv 映射到词嵌入空间，得到视觉 token Hv，维数与词嵌入相同（p4 式(1)）。';
      default:
        return stage === 's1'
          ? 'Stage 1 里 LLM 冻结，只训投影层：相当于给冻结的 LLM 训练一个兼容的视觉分词器（p5）。'
          : 'Stage 2 里 LLM 也解冻，θ = {W, φ}，在 158K 指令数据上端到端微调；视觉编码器仍然冻结（p5）。';
    }
  };

  return (
    <div>
      <canvas ref={canvasRef} width={W} height={H} />
      <div className="ctrl">
        <label>选中部件</label>
        <div className="chip-row">
          {NODES.map((n, i) => (
            <button key={n} className={`chip ${i === node ? 'active' : ''}`} onClick={() => setNode(i)}>
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className="ctrl">
        <label>阶段</label>
        <div className="chip-row">
          <button className={`chip ${stage === 's1' ? 'active' : ''}`} onClick={() => setStage('s1')}>
            Stage 1 特征对齐
          </button>
          <button className={`chip ${stage === 's2' ? 'active' : ''}`} onClick={() => setStage('s2')}>
            Stage 2 端到端
          </button>
        </div>
      </div>
      <div className="stat-row">
        {detail().map((d) => (
          <div className="stat" key={d.k}>
            <div className="k">{d.k}</div>
            <div className="v">{d.v}</div>
          </div>
        ))}
      </div>
      <div className={`feedback ${node === 2 ? 'good' : ''}`}>{feedback()}</div>
    </div>
  );
};
