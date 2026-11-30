import { useState } from 'react';
import { CanvasView, Choices, drawTile, Feedback, palette } from './workbench';

const stageChoices = ['第 1 阶段', '第 2 阶段', '第 3 阶段'] as const;
const feedback = [
  '逐阶段只更新第 1 阶段，用 u₁ 计算损失。联合训练仍取 u₃，梯度经过后两阶段传到第 1 阶段。',
  '逐阶段固定第 1 阶段，只更新第 2 阶段。联合训练可以调整全部参数，第 2 阶段通过第 3 阶段接收梯度。',
  '两个方案此时都用 u₃ 计算损失。逐阶段只调整第 3 阶段，联合训练仍可调整全部阶段。',
];
const stageX = [57, 137, 217];
const panelOffset = 280;
const stageY = 115;

function arrowHead(context: CanvasRenderingContext2D, x: number, y: number, direction: number, color: string) {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(x, y);
  context.lineTo(x - direction * 7, y - 4);
  context.lineTo(x - direction * 7, y + 4);
  context.closePath();
  context.fill();
}

function drawTrainingPanel(context: CanvasRenderingContext2D, selected: number, joint: boolean) {
  const offset = joint ? panelOffset : 0;
  const outputStage = joint ? 2 : selected;
  const stagePosition = (stage: number) => stageX[stage] + offset;
  const targetX = offset + 238;
  const targetY = 53;

  context.strokeStyle = palette.line;
  context.lineWidth = 1;
  context.beginPath();
  context.roundRect(offset + 12, 10, 256, 168, 14);
  context.stroke();
  context.fillStyle = palette.ink;
  context.font = '600 14px system-ui';
  context.fillText(joint ? '联合' : '逐阶段', offset + 27, 34);
  drawTile(context, offset + 205, 32, 48, 27, 0.12, 'ridge');

  for (let index = 0; index < stageX.length - 1; index += 1) {
    const active = joint || index < selected;
    const end = stagePosition(index + 1) - 20;
    context.save();
    context.strokeStyle = active ? palette.muted : palette.line;
    context.setLineDash(active ? [] : [4, 4]);
    context.beginPath();
    context.moveTo(stagePosition(index) + 20, stageY);
    context.lineTo(end, stageY);
    context.stroke();
    arrowHead(context, end - 2, stageY, 1, active ? palette.muted : palette.line);
    context.restore();
  }

  const supervisedX = stagePosition(outputStage);
  const lossY = 72;
  context.strokeStyle = palette.blue;
  context.lineWidth = 1.8;
  context.beginPath();
  context.moveTo(targetX, targetY + 6);
  context.lineTo(targetX, lossY);
  context.lineTo(supervisedX, lossY);
  context.lineTo(supervisedX, stageY - 18);
  context.stroke();
  context.fillStyle = palette.blue;
  context.beginPath();
  context.arc(supervisedX, lossY, 4, 0, Math.PI * 2);
  context.fill();

  if (joint) {
    const selectedX = stagePosition(selected);
    const finalX = stagePosition(2);
    context.strokeStyle = palette.purple;
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(finalX, stageY + 18);
    context.lineTo(finalX, 150);
    if (selected < 2) {
      context.lineTo(selectedX, 150);
    }
    context.stroke();

    if (selected < 2) {
      arrowHead(context, selectedX, 150, -1, palette.purple);
    } else {
      context.fillStyle = palette.purple;
      context.beginPath();
      context.arc(finalX, 150, 3.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  for (let index = 0; index < stageX.length; index += 1) {
    const active = selected === index;
    const x = stagePosition(index);
    const available = joint || active;
    const frozen = index < selected && !joint;
    context.beginPath();
    context.roundRect(x - 19, stageY - 16, 38, 32, 7);
    context.fillStyle = active ? palette.orange : frozen ? palette.line : palette.field;
    context.fill();
    context.strokeStyle = available ? palette.orange : frozen ? palette.muted : palette.line;
    context.lineWidth = available ? 2 : 1;
    context.stroke();
    context.fillStyle = active ? palette.ink : available ? palette.orange : palette.muted;
    context.beginPath();
    context.arc(x, stageY, active ? 4.5 : 3.5, 0, Math.PI * 2);
    context.fill();
  }
}

export function TrainingObjectives() {
  const [selected, setSelected] = useState(1);
  const traversals = 2 - selected;

  return (
    <>
      <CanvasView
        label="逐阶段与联合训练对照，蓝线表示损失读取的阶段输出，紫线标出到所选阶段的回传"
        paint={(context) => {
          drawTrainingPanel(context, selected, false);
          drawTrainingPanel(context, selected, true);
        }}
        onPick={(x, y) => {
          if (Math.abs(y - stageY) > 21) return;
          const localX = x >= panelOffset ? x - panelOffset : x;
          const clicked = stageX.findIndex((position) => Math.abs(localX - position) <= 23);
          if (clicked >= 0) setSelected(clicked);
        }}
      />
      <div className="workbench-values">
        <span>逐阶段 <strong>更新 1 组 · 固定 {selected} 组</strong></span>
        <span>联合 <strong>更新 3 组 · 回传经过 {traversals} 个后续阶段</strong></span>
      </div>
      <Choices label="观察阶段" items={stageChoices} value={selected} onChange={setSelected} />
      <Feedback>{feedback[selected]}</Feedback>
    </>
  );
}
