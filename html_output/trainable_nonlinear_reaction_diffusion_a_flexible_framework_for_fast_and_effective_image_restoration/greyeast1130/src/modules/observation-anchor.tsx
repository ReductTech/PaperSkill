import { useState } from 'react';
import { CanvasView, drawTile, Feedback, palette } from './workbench';

const observation = [24, 32, 19, 71, 90, 72, 38, 24, 29];
const previous = [26, 27, 23, 60, 78, 74, 41, 26, 27];
const afterDiffusion = [26, 28, 27, 53, 74, 72, 40, 28, 28];
const shoulderIndex = 3;
const flatIndex = 1;

function drawProfile(
  context: CanvasRenderingContext2D,
  profile: readonly number[],
  horizontal: (index: number) => number,
  vertical: (value: number) => number,
  color: string,
  width: number,
  dash: number[] = [],
) {
  context.save();
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.setLineDash(dash);
  context.beginPath();
  context.moveTo(horizontal(0), vertical(profile[0]));
  for (let index = 1; index < profile.length; index += 1) {
    context.lineTo(horizontal(index), vertical(profile[index]));
  }
  context.stroke();
  context.restore();
}

export function ObservationAnchor() {
  const [weightStep, setWeightStep] = useState(0);
  const output = afterDiffusion.map((value, index) => value * 10 - weightStep * (previous[index] - observation[index]));
  const shoulder = output[shoulderIndex];
  const flat = output[flatIndex];
  const belowShoulder = shoulder < 590;
  const meetsGoal = !belowShoulder && flat <= 330;
  const feedback = belowShoulder
    ? '牵引偏弱，扩散压低了肩部。继续向右拖，观察平坦区如何变化。'
    : meetsGoal
      ? '肩部回到目标范围，平坦区仍在阈值内。这里的阈值用于演算。'
      : '平坦区已超过阈值。提高观测权重也会保留原观测中的噪声。';

  return (
    <>
      <CanvasView label="陶板示意与教学剖面，比较原始观测、仅扩散和当前更新"
        paint={(context) => {
          const current = output.map((value) => value / 10);
          const plotX = (index: number) => 233 + index * 36.75;
          const plotY = (value: number) => 158 - value * 1.22;
          const tileX = (index: number) => 35 + index * 17;
          const tileY = (value: number) => 134 - value * 0.54;

          drawTile(context, 14, 51, 181, 111, 0.16 + (flat / 1000 - 0.28) * 4, 'ridge');
          drawProfile(context, current, tileX, tileY, palette.orange, 2.2);

          context.strokeStyle = palette.line;
          context.lineWidth = 1;
          for (const guide of [20, 40, 60, 80]) {
            context.beginPath();
            context.moveTo(plotX(0), plotY(guide));
            context.lineTo(plotX(8), plotY(guide));
            context.stroke();
          }
          drawProfile(context, observation, plotX, plotY, palette.blue, 1.6, [4, 4]);
          drawProfile(context, afterDiffusion, plotX, plotY, palette.muted, 1.5);
          drawProfile(context, current, plotX, plotY, palette.orange, 2.8);
          for (const index of [shoulderIndex, flatIndex]) {
            context.beginPath();
            context.arc(plotX(index), plotY(current[index]), 4.6, 0, Math.PI * 2);
            context.fillStyle = palette.field;
            context.fill();
            context.strokeStyle = index === shoulderIndex
              ? belowShoulder ? palette.red : palette.green
              : flat > 330 ? palette.red : palette.green;
            context.lineWidth = 2;
            context.stroke();
          }

          context.fillStyle = palette.ink;
          context.font = '600 13px system-ui';
          context.fillText('陶板示意', 23, 28);
          context.fillText('剖面演算', 233, 28);
        }}
      />
      <div className="workbench-values">
        <span>肩部 <strong>{(shoulder / 1000).toFixed(3)}</strong></span>
        <span>平坦区 <strong>{(flat / 1000).toFixed(3)}</strong></span>
        <span style={{ color: palette.blue }}>虚线 原观测</span>
        <span style={{ color: palette.muted }}>灰线 仅扩散</span>
      </div>
      <label className="ctrl">
        <span>反应权重 λᵗ <strong>{(weightStep / 10).toFixed(1)}</strong></span>
        <input
          type="range" onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }}
          min={0}
          max={16}
          step={1}
          value={weightStep}
          aria-valuetext={(weightStep / 10).toFixed(1)}
          onChange={(event) => setWeightStep(Number(event.currentTarget.value))}
        />
      </label>
      <Feedback tone={meetsGoal ? 'green' : 'red'}>{feedback}</Feedback>
    </>
  );
}
