import { useId, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { CanvasView, Feedback, drawTile, palette } from './workbench';

const plot = { left: 38, right: 300, top: 26, bottom: 164 };
const responseX = (z: number) => plot.left + (z + 1) / 2 * (plot.right - plot.left);
const influenceY = (value: number) => plot.bottom - (value + .55) / 1.1 * (plot.bottom - plot.top);

export function teachingInfluence(z: number) {
  return .8 * z * (.36 - z * z);
}

export function formatSigned(value: number, digits: number) {
  const magnitude = Math.abs(value).toFixed(digits);
  if (Number(magnitude) === 0) return magnitude;
  return (value < 0 ? '−' : '+') + magnitude;
}

function drawProfile(ctx: CanvasRenderingContext2D, amplitude: number, color: string, initial: boolean) {
  const profileX = [372, 398, 435, 472, 498];
  const shape = [0, .15, 1, .15, 0];
  const height = 40 * Math.min(amplitude / 1.52, 1);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = initial ? 1.4 : 2.6;
  ctx.setLineDash(initial ? [4, 3] : []);
  ctx.beginPath();
  profileX.forEach((x, index) => {
    const y = 128 - height * shape[index];
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  if (!initial) {
    ctx.fillStyle = palette.orange;
    ctx.beginPath();
    ctx.arc(435, 128 - height, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function InfluenceCurve() {
  const [z, setZ] = useState(.30);
  const responseId = useId();
  const dragIsWithinPlot = useRef(false);
  const [dragging, setDragging] = useState(false);
  const influence = teachingInfluence(z);
  const updatedResponse = z - influence;
  const sign = Math.abs(influence) < 1e-9 ? 0 : Math.sign(z * influence);
  const color = sign > 0 ? palette.green : sign < 0 ? palette.blue : palette.dark;

  function paint(ctx: CanvasRenderingContext2D) {
    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = palette.ink;
    ctx.fillText('影响曲线', plot.left, 18);
    ctx.fillText('陶面起伏', 340, 18);

    const x = responseX(z);
    const y = influenceY(influence);
    const zeroY = influenceY(0);

    ctx.beginPath();
    ctx.moveTo(plot.left, zeroY);
    ctx.lineTo(plot.right, zeroY);
    ctx.moveTo(responseX(0), plot.top);
    ctx.lineTo(responseX(0), plot.bottom);
    ctx.strokeStyle = palette.dark;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = palette.dark;
    ctx.globalAlpha = .55;
    ctx.beginPath();
    [-.60, .60].forEach((threshold) => {
      ctx.moveTo(responseX(threshold), plot.top);
      ctx.lineTo(responseX(threshold), plot.bottom);
    });
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    for (let step = 0; step <= 100; step += 1) {
      const response = -1 + step / 50;
      const pointX = responseX(response);
      const pointY = influenceY(teachingInfluence(response));
      if (step === 0) ctx.moveTo(pointX, pointY);
      else ctx.lineTo(pointX, pointY);
    }
    ctx.strokeStyle = palette.blue;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, zeroY);
    ctx.lineTo(x, y);
    ctx.lineTo(responseX(0), y);
    ctx.strokeStyle = palette.orange;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = palette.orange;
    ctx.fill();
    ctx.strokeStyle = palette.field;
    ctx.lineWidth = 2;
    ctx.stroke();

    drawTile(ctx, 340, 34, 190, 120, Math.min(.9, .10 + Math.abs(updatedResponse) * .50), 'ridge');
    drawProfile(ctx, Math.abs(z), palette.blue, true);
    drawProfile(ctx, Math.abs(updatedResponse), color, false);
  }

  function setFromPosition(x: number) {
    const fraction = Math.min(1, Math.max(0, (x - plot.left) / (plot.right - plot.left)));
    setZ(Math.round((2 * fraction - 1) * 100) / 100);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!(event.target instanceof HTMLCanvasElement)) return;
    const area = event.target.getBoundingClientRect();
    const x = (event.clientX - area.left) / area.width * 560;
    const y = (event.clientY - area.top) / area.height * 188;
    dragIsWithinPlot.current = x >= 32 && x <= 308 && y >= 18 && y <= 170;
    setDragging(dragIsWithinPlot.current);
    if (dragIsWithinPlot.current) setFromPosition(x);
  }

  function endDrag() {
    dragIsWithinPlot.current = false;
    setDragging(false);
  }

  function drag(x: number) {
    if (dragIsWithinPlot.current) setFromPosition(x);
  }

  const feedback = sign > 0
    ? '影响值与原响应同号。写回后，局部起伏减弱。'
    : sign < 0
      ? '影响值与原响应反号。写回后，局部起伏增强。'
      : '此处影响值为零。这条扩散路径暂时不改变响应。';

  return (
    <>
      <div
        style={{ cursor: dragging ? 'grabbing' : 'grab' }}
        onPointerDownCapture={startDrag}
        onPointerUpCapture={endDrag}
        onPointerCancelCapture={endDrag}
        onLostPointerCapture={endDrag}
      >
        <CanvasView label="可拖动的影响曲线以及联动的陶板起伏" paint={paint} onDrag={drag} />
      </div>
      <div className="workbench-values">
        <span>滤波响应 z <strong>{formatSigned(z, 2)}</strong></span>
        <span>影响值 φ(z) <strong>{formatSigned(influence, 2)}</strong></span>
        <span>写回后 z′ <strong>{formatSigned(updatedResponse, 2)}</strong></span>
      </div>
      <div className="ctrl">
        <label htmlFor={responseId}>滤波响应 z</label>
        <input id={responseId} type="range" onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }} min={-1} max={1} step={.01} value={z} onChange={(event) => setZ(event.currentTarget.valueAsNumber)} />
      </div>
      <Feedback tone={sign > 0 ? 'green' : 'blue'}>{feedback}</Feedback>
    </>
  );
}
