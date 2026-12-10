import { useEffect, useRef, useState } from 'react';
import { Canvas, C, label, line } from './kit';

const budgets = [128, 4, 1] as const;
const datasets = ['CelebA-HQ-256', 'ImageNet-256'] as const;
const methods = [
  { method: '渐进蒸馏', training: '两阶段', scores: [['(302.9)', '(251.3)', '14.8'], ['(201.9)', '(142.5)', '35.6']] },
  { method: '一致性蒸馏', training: '两阶段', scores: [['59.5', '39.6', '38.2'], ['132.8', '98.01', '136.5']] },
  { method: 'Reflow', training: '两阶段', scores: [['16.1', '18.4', '23.2'], ['16.9', '32.8', '44.8']] },
  { method: '扩散', training: '单阶段', scores: [['23.0', '(123.4)', '(132.2)'], ['39.7', '(464.5)', '(467.2)']] },
  { method: '流匹配', training: '单阶段', scores: [['7.3', '(63.3)', '(280.5)'], ['17.3', '(108.2)', '(324.8)']] },
  { method: '一致性训练', training: '单阶段', scores: [['53.7', '19.0', '33.2'], ['42.8', '43.0', '69.7']] },
  { method: 'Live Reflow', training: '单阶段', scores: [['6.3', '27.2', '43.3'], ['46.3', '95.8', '58.1']] },
  { method: '捷径模型', training: '单阶段', scores: [['6.9', '13.8', '20.5'], ['15.5', '28.3', '40.3']] },
];
const chartColors = [C.purple, C.blue, C.green];

function toNumber(score: string) {
  return Number(score.replace(/[()]/g, ''));
}

export function ShortcutBenchmark() {
  const [dataset, setDataset] = useState<0 | 1>(1);
  const [budget, setBudget] = useState(1);
  const [run, setRun] = useState(0);
  const [progress, setProgress] = useState(0);
  const chartRef = useRef<HTMLDivElement>(null);
  const comparison = budget === 0 ? methods[dataset === 0 ? 6 : 2] : methods[0];
  const chartRows = [comparison, methods[4], methods[7]];
  const scores = chartRows.map(row => toNumber(row.scores[dataset][budget]));
  const maxScore = Math.max(...scores);
  const scale = Math.ceil(maxScore / 10) * 10;

  useEffect(() => {
    if (run === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1);
      return;
    }
    let active = false;
    let previous: number | undefined;
    let elapsed = 0;
    let handle = 0;
    const duration = 1300;

    function tick(now: number) {
      if (!active || document.hidden) return;
      if (previous !== undefined) elapsed += Math.min(50, now - previous);
      previous = now;
      setProgress(Math.min(1, elapsed / duration));
      if (elapsed < duration) handle = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(handle);
      previous = undefined;
      if (active && !document.hidden && elapsed < duration) {
        handle = requestAnimationFrame(tick);
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      sync();
    }, { threshold: 0.05 });
    if (chartRef.current) observer.observe(chartRef.current);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(handle);
      document.removeEventListener('visibilitychange', sync);
      observer.disconnect();
    };
  }, [run]);

  function chooseDataset(index: 0 | 1) {
    setDataset(index);
    setRun(0);
    setProgress(0);
  }

  function chooseBudget(index: number) {
    setBudget(index);
    setRun(0);
    setProgress(0);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    const floor = 210;
    const extent = 155;
    label(ctx, 'FID-50k ↓', 23, 27, C.text, 20);
    for (let tick = 0; tick <= 4; tick += 1) {
      const y = floor - extent * tick / 4;
      line(ctx, 79, y, 1041, y, tick === 0 ? C.dark : C.border, tick === 0 ? 2 : 1);
      label(ctx, String(scale * tick / 4), 33, y + 6, C.muted, 15);
    }
    scores.forEach((value, i) => {
      const x = 192 + 340 * i;
      const y = floor - extent * (value / scale) * progress;
      const score = chartRows[i].scores[dataset][budget];
      ctx.fillStyle = chartColors[i];
      ctx.globalAlpha = score.startsWith('(') ? 0.46 : 1;
      ctx.fillRect(x - 51, y, 102, Math.max(floor - y, 2));
      ctx.globalAlpha = 1;
      if (progress === 1) label(ctx, score, x - 27, y - 8, C.text, 18);
    });
  }

  const result = [
    dataset === 0
      ? '128 步时，Live Reflow 的 6.3 低于捷径模型的 6.9，两者都比流匹配的 7.3 低。'
      : '128 步时，捷径模型的 15.5 低于流匹配的 17.3。',
    '4 步时，捷径模型在本表两个数据集的对应列均取得最低 FID。',
    dataset === 0
      ? '一步时，渐进蒸馏的 14.8 低于捷径模型的 20.5。'
      : '一步时，渐进蒸馏的 35.6 低于捷径模型的 40.3。',
  ][budget];

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
        {datasets.map((item, index) => (
          <button key={item} className={dataset === index ? 'chip selected' : 'chip'}
            aria-pressed={dataset === index} onClick={() => chooseDataset(index as 0 | 1)}>{item}</button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {budgets.map((steps, index) => (
          <button key={steps} className={budget === index ? 'chip selected' : 'chip'}
            aria-pressed={budget === index} onClick={() => chooseBudget(index)}>{steps} 步</button>
        ))}
        <button className="chip" onClick={() => { setProgress(0); setRun(last => last + 1); }}>
          {run > 0 ? '重新对比' : '开始对比'}
        </button>
      </div>
      <div ref={chartRef}>
        <Canvas draw={draw} height={235} label="同一协议、同一步数的三种方法 FID 条形图。柱形从零增长，数值越低越好。" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', textAlign: 'center', gap: 6, paddingTop: 5 }}>
          {chartRows.map((row, i) => (
            <strong key={row.method} style={{ color: chartColors[i] }}>{row.method}</strong>
          ))}
        </div>
      </div>
      <p className="feedback" role="status">
        {progress === 1 ? result : '选中 ' + budgets[budget] + ' 步。图中三种方法取自下表同一列，动画从零开始，播放完保留原表的精确读数。'}
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table className="paper-result-table" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <caption style={{ textAlign: 'left', padding: '8px 0' }}>
            表 1 · {datasets[dataset]} · {dataset === 0 ? '无条件' : '类别条件'} · FID-50k ↓
          </caption>
          <thead><tr>
            <th scope="col">训练方式</th><th scope="col">方法</th>
            {budgets.map((steps, index) => (
              <th scope="col" key={steps} style={{ color: index === budget ? C.blue : undefined, background: index === budget ? C.bg : undefined }}>
                {steps} 步{index === budget ? '（当前）' : ''}
              </th>
            ))}
          </tr></thead>
          <tbody>
            {methods.map(row => (
              <tr key={row.method} style={{ borderTop: '1px solid ' + C.border, fontWeight: row.method === '捷径模型' ? 700 : undefined }}>
                <td style={{ padding: '4px 8px 4px 0' }}>{row.training}</td>
                <th scope="row">{row.method}</th>
                {row.scores[dataset].map((value, i) => (
                  <td key={budgets[i]} style={{ background: i === budget ? C.bg : undefined }}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ margin: '8px 0' }}>括号沿用原表，表示该训练目标未针对这一预算设计。FID 衡量生成样本与真实数据在特征上的分布差距。</p>
    </div>
  );
}
