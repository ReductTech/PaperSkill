import React from 'react';
import {
  clearScene,
  drawDoor,
  drawSofa,
  drawArrow,
  drawTape,
  drawCrate,
  drawBolt,
  drawBar,
  drawTarget,
  drawSceneLabel,
  QR,
  useQrCanvas,
} from './qr-kit';

const W = 560;
const H = 140;

function drawChapter(ch: string, ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const p = (t % 3) / 3;
  switch (ch) {
    case 'chap-1': {
      clearScene(ctx, w, h);
      drawDoor(ctx, 60, 26, 110, 96);
      drawSofa(ctx, 140, 80, 110, 54, 0, { outlier: true });
      drawBar(ctx, 250, 40, 250, 10, 1, QR.red);
      drawSceneLabel(ctx, 250, 30, '长边卡门', QR.red, 12);
      break;
    }
    case 'chap-2': {
      clearScene(ctx, w, h);
      drawSofa(ctx, 120, 76, 120, 56, 0, { outlier: true });
      for (let i = 0; i < 12; i++) {
        const v = i === 3 || i === 8 ? 52 : 10 + (i % 4) * 3;
        ctx.fillStyle = i === 3 || i === 8 ? QR.red : QR.blue;
        ctx.fillRect(280 + i * 18, 110 - v, 13, v);
      }
      drawSceneLabel(ctx, 280, 122, '少数通道很高', QR.red, 12);
      break;
    }
    case 'chap-3': {
      clearScene(ctx, w, h);
      drawDoor(ctx, 50, 30, 90, 86);
      drawSofa(ctx, 110, 78, 90, 48, 0, { outlier: true });
      drawDoor(ctx, 300, 30, 90, 86);
      drawSofa(ctx, 340, 76, 90, 48, Math.PI / 2, { outlier: true });
      drawSceneLabel(ctx, 50, 128, '不转：卡', QR.red, 12);
      drawSceneLabel(ctx, 300, 128, '转：过', QR.green, 12);
      break;
    }
    case 'chap-4': {
      clearScene(ctx, w, h);
      drawSofa(ctx, 120, 76, 110, 50, Math.sin(t) * 0.2, { outlier: false });
      drawArrow(ctx, 190, 60, 250, 40, QR.green);
      drawSceneLabel(ctx, 260, 50, 'Q · Qᵀ = I', QR.purple, 13);
      drawSceneLabel(ctx, 260, 78, 'O(d log d)', QR.green, 12);
      break;
    }
    case 'chap-5': {
      clearScene(ctx, w, h);
      drawSofa(ctx, 120, 76, 110, 50, Math.PI / 2, { outlier: true });
      drawBolt(ctx, 100, 56, 8);
      drawBolt(ctx, 150, 56, 8);
      drawDoor(ctx, 260, 30, 90, 86);
      drawArrow(ctx, 200, 76, 250, 76, QR.green);
      drawSceneLabel(ctx, 260, 128, '直接通过', QR.green, 12);
      break;
    }
    case 'chap-6': {
      clearScene(ctx, w, h);
      drawSofa(ctx, 130, 76, 130, 56, 0, { outlier: true });
      drawBolt(ctx, 90, 60, 7);
      drawBolt(ctx, 130, 96, 7);
      drawBolt(ctx, 170, 60, 7);
      drawSceneLabel(ctx, 200, 60, '整体 / 柜格', QR.blue, 12);
      drawSceneLabel(ctx, 200, 82, '抽屉 / 门把手', QR.orange, 12);
      break;
    }
    case 'chap-7': {
      clearScene(ctx, w, h);
      drawCrate(ctx, 70, 42, 70, 68, 0.8);
      drawCrate(ctx, 180, 42, 70, 68, 0.5);
      drawSceneLabel(ctx, 70, 128, 'GPTQ 精细', QR.purple, 12);
      drawSceneLabel(ctx, 180, 128, 'RTN 快装', QR.blue, 12);
      drawBar(ctx, 300, 60, 200, 10, p, QR.green);
      break;
    }
    case 'chap-8': {
      clearScene(ctx, w, h);
      drawDoor(ctx, 50, 30, 80, 80);
      drawCrate(ctx, 160, 40, 60, 66, 0.8);
      drawTape(ctx, 250, 70, 220, 10, 0.7);
      drawSceneLabel(ctx, 40, 128, '仓库 → 门 → 车 → 新家', QR.green, 12);
      break;
    }
    case 'chap-9': {
      clearScene(ctx, w, h);
      for (let i = 0; i < 3; i++) {
        drawDoor(ctx, 50 + i * 150, 34, 70 + i * 20, 70);
        drawSceneLabel(ctx, 50 + i * 150, 122, i === 0 ? '4bit' : i === 1 ? '6bit' : '8bit', QR.ink, 12);
      }
      drawSceneLabel(ctx, 50, 136, '按家具选门宽', QR.ink, 11);
      break;
    }
    case 'chap-10':
    default: {
      clearScene(ctx, w, h);
      drawDoor(ctx, 40, 34, 90, 80);
      drawSofa(ctx, 110, 78, 90, 46, 0, { outlier: true });
      drawCrate(ctx, 320, 40, 60, 66, 0.6);
      drawBar(ctx, 40, 118, 180, 8, p, QR.red);
      drawBar(ctx, 320, 118, 180, 8, Math.min(1, p * 1.3), QR.green);
      if (p > 0.85) drawTarget(ctx, 500, 50, 9);
      drawSceneLabel(ctx, 40, 136, '门宽 / 速度 / 完好度', QR.muted, 11);
      break;
    }
  }
}

export const QrAnalogy: React.FC<{ chapterId: string; moduleId: string }> = ({ chapterId }) => {
  const ref = useQrCanvas((ctx, w, h, t) => drawChapter(chapterId, ctx, w, h, t), W, H);
  return <canvas id={`cv-ana-${chapterId}`} ref={ref} width={W} height={H} />;
};

export default QrAnalogy;
