import React, { useEffect, useRef } from 'react';
import type { WidgetProps } from './registry';
import { C, drawStage, drawTarget, drawShadow, shapePts, projectShape } from './rota-kit';

const COLS = [
  {
    title: '它能测',
    color: C.hit,
    items: ['只靠旋转时的朝向判断', '每一步该往哪转、转多少', '反复纠错时能不能收敛'],
  },
  {
    title: '它不测',
    color: C.miss,
    items: ['前后挪动、抓取', '连续平滑的动作', '接触、摩擦、重量'],
  },
  {
    title: '它留下什么',
    color: C.aux,
    items: ['表面正确与真正摆正的落差', '没有记忆就只会大步试探', '更明确的训练信号（推论）'],
  },
];

/** s14：这个基准测什么，不测什么。 */
export const RotaBoundary: React.FC<WidgetProps> = () => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 430, h = 430;
    cv.width = w * dpr; cv.height = h * dpr;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const ctx = cv.getContext('2d'); if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    drawStage(ctx, w, h, 72);
    const shape = shapePts('tee');
    drawTarget(ctx, projectShape(shape, 0, 0, 0), 240, 196, 84);
    drawShadow(ctx, projectShape(shape, 0.06, 0.03, 0.02), 240, 196, 84, 'green');
    ctx.fillStyle = C.muted;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('重合 0.92，还差一点点', 108, 368);
  }, []);

  return (
    <div style={{ display: 'flex', gap: 30, width: '100%', height: '100%' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
          {COLS.map((c) => (
            <div key={c.title} style={{ borderTop: '4px solid ' + c.color, paddingTop: 14 }}>
              <div style={{ fontSize: 'var(--ppt-body-heading)', fontWeight: 700, color: c.color, marginBottom: 14 }}>
                {c.title}
              </div>
              {c.items.map((t) => (
                <div key={t} style={{ fontSize: 24, color: C.ink, lineHeight: 1.5, marginBottom: 12, paddingLeft: 14, position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 0, color: c.color }}>·</span>{t}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 26, padding: '16px 20px', borderRadius: 12,
          background: 'rgba(39,68,110,0.08)', display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={{ fontSize: 22, color: C.muted, whiteSpace: 'nowrap' }}>带走一句</span>
          <span style={{ fontSize: 25, color: C.ink, fontWeight: 600, lineHeight: 1.45 }}>
            它测的是「把二维影子翻译成三维动作」，不是「会不会操作物体」。
          </span>
        </div>

        <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between',
          paddingTop: 18, borderTop: '2px solid rgba(104,119,143,0.22)' }}>
          {[
            { v: '100%', u: '人类成功率', s: '20 人 × 4 轮' },
            { v: '17%', u: '最好模型', s: '多数不到 10%' },
            { v: '90%', u: '重合即算成功', s: '不要求完全一样' },
            { v: '0', u: '平移动作', s: '规则里只有旋转' },
          ].map((k) => (
            <div key={k.u} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <span style={{ fontSize: 34, fontWeight: 700, color: C.ink }}>{k.v}</span>
              <span style={{ fontSize: 22, color: C.ink }}>{k.u}</span>
              <span style={{ fontSize: 18, color: C.muted }}>{k.s}</span>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <canvas ref={ref} style={{ display: 'block', borderRadius: 12 }} />
        <div style={{ fontSize: 22, color: C.muted, lineHeight: 1.5, width: 430 }}>
          这道题到这里就结束了。真正的问题是：怎样让模型也学会先退一步。
        </div>
      </div>
    </div>
  );
};
