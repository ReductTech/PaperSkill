import React from 'react';
import { clearScene, drawPot, drawClump, drawBowl, drawLadle, drawJar, drawBar, drawSceneLabel, drawTarget, KV, useKvCanvas } from './kv-kit';

const W = 440;
const H = 200;

function drawOld(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  clearScene(ctx, w, h);
  drawPot(ctx, 50, 50, 200, 110, 1);
  drawClump(ctx, 100, 130, 16);
  drawClump(ctx, 180, 120, 12);
  drawBowl(ctx, 280, 120, 36, 24, 0.1);
  drawBowl(ctx, 325, 120, 36, 24, 0.9);
  drawBowl(ctx, 370, 120, 36, 24, 0.5);
  drawBar(ctx, 40, 24, 360, 10, 1, KV.red);
  drawSceneLabel(ctx, 40, 18, '锅溢 · 咸淡不齐', KV.red, 12);
  drawSceneLabel(ctx, 40, 192, 'INT2 直接量化 / 直接缩放', KV.muted, 12);
}

function drawNew(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  clearScene(ctx, w, h);
  drawPot(ctx, 40, 56, 170, 96, 0.6);
  drawLadle(ctx, 125, 80, 16, Math.sin(t * 2) * 0.4 - 0.4);
  for (let i = 0; i < 3; i++) drawJar(ctx, 260 + i * 52, 70, 40, 72, 0.7);
  drawBowl(ctx, 262, 160, 40, 24, 0.5);
  drawBowl(ctx, 312, 160, 40, 24, 0.5);
  drawBowl(ctx, 362, 160, 40, 24, 0.5);
  drawBar(ctx, 40, 24, 360, 10, 0.4, KV.green);
  drawSceneLabel(ctx, 40, 18, '搅匀 + 逐碗调味', KV.green, 12);
  drawTarget(ctx, 410, 120, 9);
  drawSceneLabel(ctx, 40, 192, '浓缩装罐 · INT2', KV.muted, 12);
}

export const KvHeroOld: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const ref = useKvCanvas(drawOld, W, H);
  return <canvas id="cv-hero-old" ref={ref} width={W} height={H} />;
};

export const KvHeroNew: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const ref = useKvCanvas(drawNew, W, H);
  return <canvas id="cv-hero-new" ref={ref} width={W} height={H} />;
};

export default KvHeroOld;
