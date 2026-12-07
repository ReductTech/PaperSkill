import { Stage, colors } from './cocoop-kit';

type Row = { name: string; value: number; color: string };
export function EvidenceChart({ rows, label, max = 100, unit = '%', decimals = 2, hidden = false, focus }: {
  rows: Row[]; label: string; max?: number; unit?: string; decimals?: number; hidden?: boolean; focus?: number;
}) {
  return <><Stage label={hidden ? '结果待揭示；三种方法使用相同刻度。' : label}
    height={260} values={rows.map(row => hidden ? 0 : row.value / max)} enterFrom={rows.map(() => 0)} duration={650}
    draw={(c, w, h, frame) => {
      const splitNames = w < 390 && rows.some(row => row.name.includes(' '));
      const left = 40, right = 12, top = 42, bottom = h - (splitNames ? 56 : 42), area = bottom - top;
      const col = (w - left - right) / rows.length;
      c.font = '14px sans-serif';
      [0, .25, .5, .75, 1].forEach(ratio => {
        const y = bottom - ratio * area;
        c.strokeStyle = ratio === 0 ? '#c8d5d2' : '#e9eeea'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(left, y); c.lineTo(w - right, y); c.stroke();
        c.textAlign = 'right'; c.fillStyle = '#55695e';
        c.fillText(max === 40000 ? ratio * 4 + '万' : String(ratio * max), left - 7, y + 3);
      });
      rows.forEach((row, i) => {
        const bw = Math.min(68, col * .56), x = left + col * (i + .5) - bw / 2;
        const value = Math.max(0, Math.min(1, frame.values[i] ?? 0)), barH = area * value;
        if (!hidden) {
          c.save(); c.globalAlpha = focus === undefined || focus === i ? 1 : .6;
          const fill = c.createLinearGradient(0, bottom - Math.max(1, barH), 0, bottom);
          fill.addColorStop(0, row.color); fill.addColorStop(1, row.color + 'b8');
          c.fillStyle = fill; c.beginPath(); c.roundRect(x, bottom - barH, bw, Math.max(.1, barH), [5, 5, 0, 0]); c.fill();
          c.restore();
          c.textAlign = 'center'; c.fillStyle = colors.ink;
          c.font = col < 76 ? '700 17px sans-serif' : '700 22px sans-serif';
          c.fillText((decimals ? row.value.toFixed(decimals) : row.value.toLocaleString()) + unit, x + bw / 2, 28, col - 4);
          if (focus === i) { c.fillStyle = row.color; c.beginPath(); c.arc(x + bw / 2, h - 7, 2.5, 0, Math.PI * 2); c.fill(); }
        } else {
          c.save(); c.strokeStyle = '#cbd7d3'; c.setLineDash([4, 6]); c.strokeRect(x, top + 8, bw, area - 8); c.restore();
          c.fillStyle = colors.muted; c.textAlign = 'center'; c.font = '600 18px sans-serif'; c.fillText('?', x + bw / 2, top + area / 2);
        }
        c.fillStyle = colors.ink; c.textAlign = 'center';
        c.font = w < 350 ? '600 14px sans-serif' : '600 16px sans-serif';
        const names = splitNames ? row.name.split(' ') : [row.name];
        names.forEach((part, line) => c.fillText(part, x + bw / 2, bottom + 21 + line * 18));
      });
    }} /><p className="co-chart-caption">{hidden ? '先预测，再揭示同一刻度下的结果。' : '顶部数字是论文报告值；条形过渡只帮助对照，不表示训练过程。'}</p></>;
}
