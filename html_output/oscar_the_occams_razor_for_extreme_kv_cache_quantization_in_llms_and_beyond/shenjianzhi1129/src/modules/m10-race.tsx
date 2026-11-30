import React, { useEffect, useState } from 'react';
import type { WidgetProps } from './registry';
import { clearScene, drawBar, drawSceneLabel, drawTarget, KV, useKvCanvas } from './kv-kit';

const W = 1080;
const H = 280;
type Metric = 'acc' | 'mem' | 'lat';

const DATA: Record<Metric, { name: string; ratio: number; color: string; label: string }[]> = {
  acc: [
    { name: '16bit', ratio: 41.7 / 50, color: KV.blue, label: '41.70' },
    { name: 'OScaR', ratio: 41.75 / 50, color: KV.green, label: '41.75' },
  ],
  mem: [
    { name: 'FP16', ratio: 1, color: KV.red, label: '1.0×' },
    { name: 'OScaR', ratio: 1 / 5.3, color: KV.green, label: '1/5.3' },
  ],
  lat: [
    { name: 'FP16', ratio: 1, color: KV.red, label: '92.9ms' },
    { name: 'OScaR', ratio: 30.9 / 92.9, color: KV.green, label: '30.9ms' },
  ],
};

export const M10Race: React.FC<WidgetProps> = () => {
  const [metric, setMetric] = useState<Metric>('acc');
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

  const ref = useKvCanvas((ctx, w, h) => {
    clearScene(ctx, w, h);
    DATA[metric].forEach((it, i) => {
      const y = 62 + i * 62;
      drawBar(ctx, 220, y, 620, 22, it.ratio * progress, it.color);
      drawSceneLabel(ctx, 40, y + 17, it.name, KV.ink, 14);
      drawSceneLabel(ctx, 856, y + 17, it.label, it.color, 13);
    });
    if (metric === 'acc') drawTarget(ctx, 846, 88, 10);
    drawSceneLabel(ctx, 220, 232, metric === 'acc' ? '精度越高越好' : metric === 'mem' ? '显存越低越好' : '延迟越低越好', KV.muted, 12);
  }, W, H);

  const text =
    progress === 0 && !running
      ? '按下开始，把各方案放到同一把尺子上比较。'
      : metric === 'acc'
      ? 'Llama-3.1-8B LongBench-E：OScaR 41.75，16bit 41.70（越高越好）。'
      : metric === 'mem'
      ? '128K 显存省 5.3×（越低越好）。'
      : '128K 解码：30.9 vs 92.9 ms，3.0×（越低越好）。';

  return (
    <div>
      <canvas id="cv-m10-race" ref={ref} width={W} height={H} />
      <div className="chip-row">
        {(['acc', 'mem', 'lat'] as Metric[]).map((m) => (
          <button key={m} className={`chip ${metric === m ? 'selected' : ''}`} onClick={() => setMetric(m)}>
            {m === 'acc' ? '精度' : m === 'mem' ? '显存' : '延迟'}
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
            <th>16bit</th>
            <th>OScaR</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Llama-3.1-8B · LongBench-E↑</td>
            <td>41.70</td>
            <td>41.75</td>
          </tr>
          <tr>
            <td>Qwen3-8B · LongBench-E↑</td>
            <td>49.56</td>
            <td>48.74</td>
          </tr>
          <tr>
            <td>128K 解码延迟↓</td>
            <td>92.9 ms</td>
            <td>30.9 ms（3.0×）</td>
          </tr>
          <tr>
            <td>batch 48 显存↓</td>
            <td>1.0×</td>
            <td>1/5.3</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default M10Race;
