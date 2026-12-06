import React, { useEffect, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBar, drawSceneLabel, drawTarget, QR, useQrCanvas } from './qr-kit';

const W = 1080;
const H = 280;
type Metric = 'ppl' | 'mem' | 'spd';

const DATA: Record<Metric, { name: string; ratio: number; color: string; label: string }[]> = {
  ppl: [
    { name: 'FP16', ratio: 3.32 / 4.2, color: QR.blue, label: '3.32' },
    { name: 'QuaRot', ratio: 3.79 / 4.2, color: QR.green, label: '3.79' },
  ],
  mem: [
    { name: 'FP16', ratio: 1, color: QR.red, label: '1.0×' },
    { name: 'QuaRot', ratio: 1 / 3.89, color: QR.green, label: '1/3.89' },
  ],
  spd: [
    { name: 'FP16', ratio: 0.3, color: QR.red, label: '1.0×' },
    { name: 'QuaRot', ratio: 1, color: QR.green, label: '3.33×' },
  ],
};

export const M10Race: React.FC<WidgetProps> = () => {
  const [metric, setMetric] = useState<Metric>('ppl');
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!running) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / 1600);
      setProgress(p);
      if (p >= 1) setRunning(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const ref = useQrCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    DATA[metric].forEach((it, i) => {
      const y = 62 + i * 62;
      drawBar(ctx, 220, y, 620, 22, it.ratio * progress, it.color);
      drawSceneLabel(ctx, 40, y + 17, it.name, QR.ink, 14);
      drawSceneLabel(ctx, 856, y + 17, it.label, it.color, 13);
    });
    if (metric === 'ppl') drawTarget(ctx, 846, 88, 10);
    drawSceneLabel(ctx, 220, 232, metric === 'ppl' ? 'PPL 越低越好' : metric === 'mem' ? '显存越低越好' : '加速越高越好', QR.muted, 12);
  }, W, H);

  const text =
    progress === 0 && !running
      ? '按下开始，把各方案放到同一把尺子上比较。'
      : metric === 'ppl'
      ? 'Llama-2-70B：3.79 vs 3.32（越低越好）。'
      : metric === 'mem'
      ? '解码显存省 3.89×（越低越好）。'
      : '70B prefill 最高 3.33×（越高越好）。';

  return (
    <div>
      <canvas id="cv-m10-race" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {(['ppl', 'mem', 'spd'] as Metric[]).map((m) => (
          <button key={m} className={`chip ${metric === m ? 'selected' : ''}`} onClick={() => setMetric(m)}>
            {m === 'ppl' ? '精度' : m === 'mem' ? '显存' : '速度'}
          </button>
        ))}
      </div>
      <div className="step-ctrl">
        <button
          className="tiny"
          onClick={() => {
            setProgress(0);
            setRunning(true);
          }}
        >
          开始对比
        </button>
      </div>
      <div className={`feedback ${progress > 0 ? 'good' : ''}`}>{text}</div>
      <table className="paper">
        <thead>
          <tr>
            <th>模型 / 指标</th>
            <th>FP16</th>
            <th>QuaRot 4bit</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Llama-2-70B · PPL↓</td>
            <td>3.32</td>
            <td>3.79</td>
          </tr>
          <tr>
            <td>Llama-2-70B · 零样本↑</td>
            <td>77.07</td>
            <td>75.98</td>
          </tr>
          <tr>
            <td>解码显存↓</td>
            <td>1.0×</td>
            <td>1/3.89</td>
          </tr>
          <tr>
            <td>70B prefill 速度↑</td>
            <td>1.0×</td>
            <td>最高 3.33×</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default M10Race;
