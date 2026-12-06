import React from 'react';
import { clearScene, drawDoor, drawSofa, drawArrow, drawCrate, drawBar, drawSceneLabel, drawTarget, QR, useQrCanvas } from './qr-kit';

const W = 440;
const H = 200;

function drawOld(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  clearScene(ctx, w, h);
  drawDoor(ctx, 40, 30, 120, 140);
  drawSofa(ctx, 120, 110, 120, 64, 0, { outlier: true });
  drawBar(ctx, 40, 20, 360, 10, 1, QR.red);
  drawSceneLabel(ctx, 40, 14, '卡在窄门', QR.red, 12);
  drawSceneLabel(ctx, 40, 190, '原始离群值 / 4bit 卡住', QR.muted, 12);
}

function drawNew(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  clearScene(ctx, w, h);
  drawDoor(ctx, 40, 30, 120, 140);
  drawSofa(ctx, 100, 100, 120, 64, Math.PI / 2, { outlier: true });
  drawArrow(ctx, 210, 70, 270, 70, QR.green);
  drawCrate(ctx, 300, 60, 80, 100, 0.7);
  drawBar(ctx, 40, 20, 360, 10, 0.4, QR.green);
  drawSceneLabel(ctx, 40, 14, '转 90° · 通过', QR.green, 12);
  drawTarget(ctx, 408, 50, 9);
  drawSceneLabel(ctx, 40, 190, '旋转 + 融合进权重', QR.muted, 12);
}

export const QrHeroOld: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const ref = useQrCanvas(drawOld, W, H);
  return <canvas id="cv-hero-old" ref={ref} width={W} height={H} />;
};

export const QrHeroNew: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const ref = useQrCanvas(drawNew, W, H);
  return <canvas id="cv-hero-new" ref={ref} width={W} height={H} />;
};

export default QrHeroOld;
