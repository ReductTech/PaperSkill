import React from 'react';
import {
  clearScene,
  drawPot,
  drawBowl,
  drawLadle,
  drawClump,
  drawSalt,
  drawJar,
  drawFlame,
  drawBar,
  drawTarget,
  drawSceneLabel,
  KV,
  useKvCanvas,
} from './kv-kit';

const W = 560;
const H = 140;

function drawChapter(ch: string, ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const p = (t % 3) / 3;
  switch (ch) {
    case 'chap-1': {
      clearScene(ctx, w, h);
      drawPot(ctx, 40, 30, 200, 80, 1);
      drawBowl(ctx, 300, 70, 46, 30, 0.8);
      drawBowl(ctx, 360, 70, 46, 30, 0.3);
      drawJar(ctx, 440, 40, 40, 64, 0.7);
      drawBar(ctx, 40, 118, 420, 8, 1, KV.red);
      break;
    }
    case 'chap-2': {
      clearScene(ctx, w, h);
      drawPot(ctx, 40, 30, 180, 78, 0.8);
      drawClump(ctx, 90, 88, 12);
      drawClump(ctx, 150, 84, 9);
      for (let i = 0; i < 6; i++) drawBowl(ctx, 280 + i * 42, 70, 32, 26, i === 1 ? 0.08 : 0.75);
      break;
    }
    case 'chap-3': {
      clearScene(ctx, w, h);
      drawPot(ctx, 50, 34, 140, 70, 0.8);
      drawLadle(ctx, 120, 60, 12, -0.6);
      drawPot(ctx, 300, 34, 140, 70, 0.8);
      drawClump(ctx, 370, 90, 14);
      drawSceneLabel(ctx, 50, 122, '先搅后调', KV.green, 12);
      drawSceneLabel(ctx, 300, 122, '先调后搅', KV.red, 12);
      break;
    }
    case 'chap-4': {
      clearScene(ctx, w, h);
      drawBowl(ctx, 60, 50, 70, 40, 0.1);
      drawSalt(ctx, 100, 20, 22);
      drawClump(ctx, 95, 78, 10);
      drawSceneLabel(ctx, 60, 122, '盐粒结晶', KV.red, 12);
      drawBar(ctx, 250, 56, 250, 10, p, KV.red);
      break;
    }
    case 'chap-5': {
      clearScene(ctx, w, h);
      drawPot(ctx, 60, 34, 200, 74, 0.8);
      drawLadle(ctx, 160, 66, 16, t * 1.5);
      drawSceneLabel(ctx, 60, 122, '搅匀', KV.green, 12);
      drawBar(ctx, 320, 58, 180, 10, Math.min(1, 0.4 + p * 0.5), KV.green);
      break;
    }
    case 'chap-6': {
      clearScene(ctx, w, h);
      for (let i = 0; i < 5; i++) drawBowl(ctx, 60 + i * 62, 54, 46, 34, 0.5 + (i - 2) * 0.12);
      drawSceneLabel(ctx, 60, 122, '调到同一刻度', KV.green, 12);
      break;
    }
    case 'chap-7': {
      clearScene(ctx, w, h);
      drawPot(ctx, 50, 40, 110, 60, 0.7);
      drawLadle(ctx, 105, 64, 12, -0.3);
      drawJar(ctx, 240, 40, 48, 64, 0.8);
      drawJar(ctx, 320, 40, 48, 64, 0.8);
      drawBar(ctx, 400, 60, 120, 8, p, KV.green);
      drawSceneLabel(ctx, 240, 122, '分装台', KV.green, 12);
      break;
    }
    case 'chap-8': {
      clearScene(ctx, w, h);
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i < 2 ? KV.blue : KV.green;
        ctx.beginPath();
        ctx.arc(80 + i * 120, 66, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      drawSceneLabel(ctx, 40, 120, '熬 → 搅 → 调 → 装 → 上桌', KV.green, 12);
      break;
    }
    case 'chap-9': {
      clearScene(ctx, w, h);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === 0 ? 'rgba(123,75,183,0.15)' : i === 1 ? 'rgba(47,93,138,0.15)' : 'rgba(47,125,79,0.15)';
        ctx.fillRect(50 + i * 150, 34, 120, 64);
        drawSceneLabel(ctx, 66 + i * 150, 74, i === 0 ? 'INT2' : i === 1 ? 'INT3' : 'INT4', KV.ink, 13);
      }
      drawSceneLabel(ctx, 50, 126, '按场景选浓度', KV.ink, 12);
      break;
    }
    case 'chap-10':
    default: {
      clearScene(ctx, w, h);
      drawPot(ctx, 40, 40, 110, 62, 1);
      drawClump(ctx, 90, 88, 12);
      drawJar(ctx, 320, 40, 42, 64, 0.6);
      drawJar(ctx, 370, 40, 42, 64, 0.6);
      drawBar(ctx, 40, 112, 180, 8, p, KV.red);
      drawBar(ctx, 320, 112, 180, 8, Math.min(1, p * 1.3), KV.green);
      if (p > 0.85) drawTarget(ctx, 500, 50, 9);
      drawSceneLabel(ctx, 40, 134, '空间 / 速度 / 味道', KV.muted, 11);
      break;
    }
  }
}

export const KvAnalogy: React.FC<{ chapterId: string; moduleId: string }> = ({ chapterId }) => {
  const ref = useKvCanvas((ctx, w, h, t) => drawChapter(chapterId, ctx, w, h, t), W, H);
  return <canvas id={`cv-ana-${chapterId}`} ref={ref} width={W} height={H} />;
};

export default KvAnalogy;
