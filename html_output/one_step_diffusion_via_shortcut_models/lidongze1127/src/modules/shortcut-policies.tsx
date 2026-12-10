import { useState } from 'react';
import { Canvas, C, label, line } from './kit';

const tasks = ['Push-T', 'Transport'] as const;
const evaluations = [
  { method: 'IBC', steps: 100, scores: [0.90, 0.00] },
  { method: '扩散策略', steps: 100, scores: [0.95, 1.00] },
  { method: 'LSTM-GMM', steps: 1, scores: [0.67, 0.76] },
  { method: 'BET', steps: 1, scores: [0.79, 0.38] },
  { method: '扩散策略', steps: 1, scores: [0.12, 0.00] },
  { method: '捷径策略', steps: 1, scores: [0.87, 0.80] },
];

export function ShortcutPolicies() {
  const [task, setTask] = useState<0 | 1>(0);
  const shown = [evaluations[1], evaluations[4], evaluations[5]];
  const colors = [C.blue, C.red, C.green];

  function draw(ctx: CanvasRenderingContext2D) {
    const left = 64;
    const full = 900;
    for (let tick = 0; tick <= 4; tick += 1) {
      const x = left + tick * full / 4;
      line(ctx, x, 25, x, 215, C.border, 2);
    }
    shown.forEach((row, i) => {
      const y = 41 + i * 62;
      const score = row.scores[task];
      ctx.fillStyle = colors[i];
      ctx.fillRect(left, y, Math.max(score * full, 3), 25);
      label(ctx, score.toFixed(2), left + score * full + 12, y + 20);
    });
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {tasks.map((item, index) => (
          <button key={item} className={index === task ? 'chip selected' : 'chip'}
            aria-pressed={index === task} onClick={() => setTask(index as 0 | 1)}>{item}</button>
        ))}
      </div>
      <Canvas draw={draw} height={240} label={tasks[task] + '任务对比。柱条自上而下为 100 步扩散策略、一步扩散策略、一步捷径策略。'} />
      <p style={{ display: 'flex', flexWrap: 'wrap', columnGap: 16, rowGap: 4, margin: '8px 0' }}>
        <span style={{ color: C.blue }}>■ 上 · 100 步扩散策略</span>
        <span style={{ color: C.red }}>■ 中 · 一步扩散策略</span>
        <span style={{ color: C.green }}>■ 下 · 一步捷径策略</span>
      </p>
      <p className="feedback" role="status">
        {tasks[task]} 的一步捷径策略得分为 {shown[2].scores[task].toFixed(2)}，高于一步扩散策略的 {shown[1].scores[task].toFixed(2)}。
        100 步扩散策略仍取得更高的 {shown[0].scores[task].toFixed(2)}。这里的步数是一次动作预测所用的去噪步数。
      </p>
      <div style={{ overflowX: 'auto' }}>
        <table className="paper-result-table" style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
          <caption style={{ textAlign: 'left', padding: '8px 0' }}>图 7 · {tasks[task]} 任务得分</caption>
          <thead><tr><th scope="col">方法</th><th scope="col">去噪步数</th><th scope="col">任务得分 ↑</th></tr></thead>
          <tbody>
            {evaluations.map((row, index) => (
              <tr key={row.method + row.steps} style={{ borderTop: '1px solid ' + C.border, fontWeight: index === 5 ? 700 : undefined }}>
                <th scope="row" style={{ padding: '5px 8px 5px 0' }}>{row.method}</th>
                <td>{row.steps}</td>
                <td>{row.scores[task].toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
