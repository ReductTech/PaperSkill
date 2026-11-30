import React, { useEffect, useRef, useState } from 'react';
import { setupCanvas } from '../lib/canvasKit';
import type { WidgetProps } from './registry';

/* §4-2 三部件与冻结状态：图像 → CLIP → W → Vicuna → 输出。
   阶段切换带过渡：锁淡出、橙色光晕扩散、阶段横幅换色；下方信息卡随部件与阶段变化。 */

const W = 1080;
const H = 360;
const C = {
  ink: '#21324a',
  muted: '#68778f',
  line: '#d7deea',
  blue: '#27446e',
  green: '#228d5c',
  red: '#c43f52',
  orange: '#f07e47',
  paper: '#ffffff',
  field: '#f5f8f0',
};

const NODES = [
  { id: 'img', name: '图像 Xv', x: 34, y: 138, w: 118, h: 82 },
  { id: 'clip', name: 'CLIP 编码器', x: 192, y: 126, w: 180, h: 106 },
  { id: 'w', name: '投影 W', x: 412, y: 138, w: 146, h: 82 },
  { id: 'llm', name: 'Vicuna', x: 598, y: 126, w: 190, h: 106 },
  { id: 'out', name: '回答', x: 828, y: 138, w: 150, h: 82 },
];

function card(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.4, r = 9) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.stroke();
}

function label(ctx: CanvasRenderingContext2D, s: string, x: number, y: number, size = 13, color = C.muted, weight = 500) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Noto Sans SC", system-ui, sans-serif`;
  ctx.fillText(s, x, y);
}

function lock(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 6, 5, Math.PI, 2 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillRect(x - 7, y - 6, 14, 11);
  ctx.globalAlpha = 1;
}

export const Ch4ArchNew: React.FC<WidgetProps> = () => {
  const [node, setNode] = useState(1);
  const [stage, setStage] = useState<'s1' | 's2'>('s1');
  const nodeRef = useRef(node);
  nodeRef.current = node;
  const stageRef = useRef(stage);
  stageRef.current = stage;
  const transRef = useRef(performance.now() - 1000);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    transRef.current = performance.now();
  }, [stage]);

  const trainable = (id: string, st: 's1' | 's2'): boolean => {
    if (id === 'w') return true;
    if (id === 'llm') return st === 's2';
    return false;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D;
    try {
      ctx = setupCanvas(canvas, W, H);
      canvas.classList.add('is-ready');
    } catch {
      return;
    }
    let raf = 0;
    const draw = (now: number) => {
      const st = stageRef.current;
      const sel = nodeRef.current;
      const t = (now % 2400) / 2400;
      const k = Math.min(1, (now - transRef.current) / 700);
      ctx.clearRect(0, 0, W, H);

      /* 阶段横幅 */
      const stageColor = st === 's1' ? C.blue : C.orange;
      card(ctx, 30, 18, 400, 68, st === 's1' ? 'rgba(39,68,110,0.07)' : 'rgba(240,126,71,0.08)', stageColor, 2, 10);
      label(ctx, st === 's1' ? '阶段一' : '阶段二', 46, 46, 16, stageColor, 800);
      label(ctx, st === 's1' ? '特征对齐 · 595K 图文对 · 只训 W' : '端到端微调 · 158K 指令 · 训 W 与 φ', 46, 70, 12, C.muted);

      /* 前向箭头与流动点 */
      for (let i = 0; i < NODES.length - 1; i += 1) {
        const a = NODES[i];
        const b = NODES[i + 1];
        const y = a.y + a.h / 2;
        ctx.strokeStyle = 'rgba(39,68,110,0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(a.x + a.w, y);
        ctx.lineTo(b.x, y);
        ctx.stroke();
        const px = a.x + a.w + (b.x - a.x - a.w) * t;
        ctx.beginPath();
        ctx.arc(px, y, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = C.blue;
        ctx.fill();
      }

      /* Vicuna 解冻过渡：锁淡出、光环扩散 */
      if (k < 1) {
        const v = NODES[3];
        const cx = v.x + v.w / 2;
        const cy = v.y + v.h / 2;
        const r = 40 + k * 120;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = st === 's2' ? `rgba(240,126,71,${0.7 - k * 0.6})` : `rgba(39,68,110,${0.7 - k * 0.6})`;
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      NODES.forEach((n, i) => {
        const on = trainable(n.id, st);
        const active = i === sel;
        const fill = n.id === 'img' || n.id === 'out'
          ? C.paper
          : on
            ? 'rgba(240,126,71,0.08)'
            : 'rgba(39,68,110,0.04)';
        card(ctx, n.x, n.y, n.w, n.h, fill, active ? C.blue : on ? C.orange : C.line, active ? 2.6 : on ? 2 : 1.4);
        if (active) {
          ctx.strokeStyle = 'rgba(39,68,110,0.16)';
          ctx.lineWidth = 6;
          ctx.strokeRect(n.x - 4, n.y - 4, n.w + 8, n.h + 8);
        }
        label(ctx, n.name, n.x + 14, n.y + 26, 13, C.ink, 700);

        if (n.id === 'img') {
          ctx.fillStyle = 'rgba(39,68,110,0.12)';
          ctx.fillRect(n.x + 14, n.y + 38, n.w - 28, 30);
        } else if (n.id === 'clip') {
          for (let r = 0; r < 3; r += 1) {
            for (let c = 0; c < 5; c += 1) {
              ctx.fillStyle = 'rgba(39,68,110,0.14)';
              ctx.fillRect(n.x + 16 + c * 28, n.y + 42 + r * 22, 22, 16);
            }
          }
        } else if (n.id === 'w') {
          for (let r = 0; r < 2; r += 1) {
            for (let c = 0; c < 3; c += 1) {
              ctx.strokeStyle = 'rgba(240,126,71,0.45)';
              ctx.lineWidth = 1;
              ctx.strokeRect(n.x + 16 + c * 36, n.y + 40 + r * 24, 30, 18);
            }
          }
        } else if (n.id === 'llm') {
          for (let q = 0; q < 8; q += 1) {
            ctx.fillStyle = on ? 'rgba(240,126,71,0.26)' : 'rgba(104,119,143,0.18)';
            ctx.fillRect(n.x + 16 + q * 20, n.y + 46, 14, 26);
          }
        } else {
          ctx.fillStyle = 'rgba(34,141,92,0.18)';
          ctx.fillRect(n.x + 14, n.y + 38, n.w - 28, 30);
        }

        if (n.id !== 'img' && n.id !== 'out') {
          const badgeX = n.x + n.w - 18;
          const badgeY = n.y + 18;
          if (on) {
            const pulse = (now / 900) % 1;
            ctx.beginPath();
            ctx.arc(badgeX, badgeY, 4 + pulse * 6, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(240,126,71,${0.8 - pulse * 0.7})`;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(badgeX, badgeY, 3.6, 0, Math.PI * 2);
            ctx.fillStyle = C.orange;
            ctx.fill();
          } else {
            const fade = n.id === 'llm' ? 1 - k : 1;
            lock(ctx, badgeX, badgeY + 4, C.muted, fade);
          }
          label(ctx, on ? '可训练' : '冻结', n.x + 14, n.y + n.h - 10, 11, on ? C.orange : C.muted, 700);
        }
      });

      label(ctx, '实线箭头为前向计算；锁形表示该部分不接收梯度', 34, 330, 11, C.muted);

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const info = (): { name: string; badge: string; tone: string; desc: string; rows: Array<[string, string]> } => {
    switch (node) {
      case 0:
        return {
          name: '图像 Xv',
          badge: '输入',
          tone: C.blue,
          desc: '像素张量进入编码器，语言模型不会直接看到它。',
          rows: [['形态', '图像张量'], ['去向', '送入 CLIP 编码器'], ['出处', 'p4 §4.1']],
        };
      case 1:
        return {
          name: 'CLIP 编码器',
          badge: '冻结',
          tone: C.muted,
          desc: '把图像切成图块并编码为网格特征，两阶段都不更新参数。',
          rows: [['模型', 'CLIP ViT-L/14'], ['输出', '网格特征 Zv'], ['训练', '两阶段均冻结'], ['出处', 'p4 L246–L251']],
        };
      case 2:
        return {
          name: '投影 W',
          badge: '可训练',
          tone: C.orange,
          desc: '唯一的接口层：把每个图块特征映射到词嵌入维度，token 数不变。',
          rows: [['类型', '线性层'], ['输出', '视觉 token Hv'], ['训练', '两阶段都训练'], ['出处', 'p4 式(1)；p5']],
        };
      case 3:
        return {
          name: 'Vicuna fφ',
          badge: stage === 's1' ? '冻结' : '可训练',
          tone: stage === 's1' ? C.muted : C.orange,
          desc: stage === 's1'
            ? '阶段一保持冻结，只承担前向计算；梯度需穿过它才能到达 W。'
            : '阶段二解冻，与投影层一起在 158K 指令数据上更新。',
          rows: [
            ['模型', 'Vicuna 13B'],
            ['数据', stage === 's1' ? '595K 图文对' : '158K 指令数据'],
            ['可训练', stage === 's1' ? '否' : '是，θ = {W, φ}'],
            ['出处', 'p5 L296–L318'],
          ],
        };
      default:
        return {
          name: '回答词元',
          badge: '输出',
          tone: C.green,
          desc: '损失只计算助手回答部分，问题、图像与分隔符不参与梯度。',
          rows: [['形式', '词元序列'], ['损失', '只算回答'], ['出处', '式(3)']],
        };
    }
  };

  const d = info();

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', display: 'block' }} />
      <div className="ctrl">
        <label>选中部件</label>
        <div className="chip-row">
          {['图像', 'CLIP', 'W', 'Vicuna', '输出'].map((n, i) => (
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
      <div
        style={{
          marginTop: 10,
          border: `1px solid ${C.line}`,
          borderLeft: `4px solid ${d.tone}`,
          borderRadius: 10,
          padding: '12px 16px',
          background: C.paper,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 16, fontWeight: 700, color: C.ink }}>{d.name}</span>
          <span
            style={{
              fontSize: 11,
              padding: '2px 8px',
              borderRadius: 999,
              color: d.tone,
              border: `1px solid ${d.tone}`,
              background: `${d.tone}14`,
              fontWeight: 600,
            }}
          >
            {d.badge}
          </span>
        </div>
        <div style={{ marginTop: 6, fontSize: 13, lineHeight: 1.65, color: C.ink }}>{d.desc}</div>
        <div style={{ display: 'flex', gap: 24, marginTop: 10, flexWrap: 'wrap' }}>
          {d.rows.map(([key, value]) => (
            <div key={key} style={{ minWidth: 120 }}>
              <div style={{ fontSize: 11, color: C.muted }}>{key}</div>
              <div style={{ fontSize: 13, color: C.ink, fontWeight: 600, marginTop: 2 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
