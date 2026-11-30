import { useState } from 'react';
import { CanvasView, Choices, Feedback, palette } from './workbench';

const pixels = [
  [.24, .26, .61, .79, .80],
  [.25, .31, .60, .77, .78],
  [.22, .30, .65, .78, .82],
  [.27, .29, .64, .79, .80],
  [.25, .27, .63, .80, .78],
] as const;

const pixelOrigin = { x: 50, y: 36, size: 26 };
const controlCards = [
  { label: '左右差分', left: 260, dx: 1, dy: 0 },
  { label: '上下差分', left: 398, dx: 0, dy: 1 },
] as const;
const cardTop = 45;
const cardWidth = 125;
const cardHeight = 83;

export function DirectionalStencil() {
  const [direction, setDirection] = useState(0);
  const { dx, dy } = controlCards[direction];
  const negative = pixels[2 - dy][2 - dx];
  const positive = pixels[2 + dy][2 + dx];
  const response = .5 * (positive - negative);
  const displayedResponse = '+' + response.toFixed(2);

  function paint(ctx: CanvasRenderingContext2D) {
    const { x, y, size } = pixelOrigin;
    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = palette.ink;
    ctx.fillText('图像块', x, 24);
    ctx.fillText('方向权重', 260, 24);

    pixels.forEach((row, rowIndex) => {
      row.forEach((pixel, colIndex) => {
        const gray = Math.round(pixel * 255);
        ctx.fillStyle = 'rgb(' + gray + ',' + gray + ',' + gray + ')';
        ctx.fillRect(x + colIndex * size, y + rowIndex * size, size - 1, size - 1);
      });
    });

    const centerX = x + 2.5 * size;
    const centerY = y + 2.5 * size;
    ctx.beginPath();
    ctx.moveTo(centerX - dx * size, centerY - dy * size);
    ctx.lineTo(centerX + dx * size, centerY + dy * size);
    ctx.strokeStyle = palette.field;
    ctx.lineWidth = 1;
    ctx.stroke();
    [palette.blue, palette.field, palette.orange].forEach((color, index) => {
      const step = index - 1;
      ctx.strokeStyle = color;
      ctx.lineWidth = step === 0 ? 1.5 : 3;
      ctx.strokeRect(x + (2 + step * dx) * size + 2, y + (2 + step * dy) * size + 2, 21, 21);
    });

    controlCards.forEach((card, index) => {
      const selected = direction === index;
      const middleX = card.left + cardWidth / 2;
      const middleY = cardTop + cardHeight / 2;
      ctx.beginPath();
      ctx.roundRect(card.left, cardTop, cardWidth, cardHeight, 8);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = selected ? palette.blue : palette.line;
      ctx.lineWidth = selected ? 2 : 1;
      ctx.stroke();

      ctx.save();
      ctx.translate(middleX, middleY);
      if (card.dy) ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = selected ? palette.blue : palette.dark;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-30, 0);
      ctx.lineTo(35, 0);
      ctx.moveTo(31, -4);
      ctx.lineTo(35, 0);
      ctx.lineTo(31, 4);
      ctx.stroke();
      [-1, 0, 1].forEach((weight, weightIndex) => {
        const left = -8 + (weightIndex - 1) * 20;
        const colors = [palette.blue, '#fff', palette.orange];
        ctx.globalAlpha = selected ? 1 : .55;
        ctx.fillStyle = colors[weightIndex];
        ctx.fillRect(left, -8, 16, 16);
        ctx.strokeStyle = weight === 0 ? palette.dark : colors[weightIndex];
        ctx.strokeRect(left, -8, 16, 16);
      });
      ctx.restore();
    });
  }

  function pick(x: number, y: number) {
    if (y < cardTop || y > cardTop + cardHeight) return;
    const index = controlCards.findIndex(({ left }) => x >= left && x <= left + cardWidth);
    if (index !== -1) setDirection(index);
  }

  return (
    <>
      <div style={{ cursor: 'pointer' }}>
        <CanvasView label="教学图像块和两种方向差分的点击区域" paint={paint} onPick={pick} />
      </div>
      <div className="workbench-values">
        <span>负权重像素 <strong>{negative.toFixed(2)}</strong></span>
        <span>正权重像素 <strong>{positive.toFixed(2)}</strong></span>
        <span>中心响应 <strong>{displayedResponse}</strong></span>
      </div>
      <Choices label="滤波方向" items={controlCards.map(({ label }) => label)} value={direction} onChange={setDirection} />
      <Feedback tone={direction === 0 ? 'green' : 'blue'}>
        {direction === 0
          ? '跨过了竖直边缘，左右响应为 ' + displayedResponse + '。'
          : '沿着边缘取样，上下仍有 ' + displayedResponse + ' 的局部变化。'}
      </Feedback>
    </>
  );
}
