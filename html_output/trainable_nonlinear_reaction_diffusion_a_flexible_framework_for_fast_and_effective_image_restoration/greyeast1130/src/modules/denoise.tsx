import { useState } from 'react';
import { clamp } from '../lib/canvasKit';
import { CanvasView, Choices, Feedback, drawTile, palette } from './workbench';

const WIDTH = 96;
const HEIGHT = 56;

function makeSample() {
  let seed = 0x1f748cb3;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed + 1) / 4294967297;
  };
  const clean = new Float64Array(WIDTH * HEIGHT);
  const observed = clean.slice();
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const distance = Math.hypot((x - 60) * 0.94, y - 31);
      const rings = distance > 12 && distance < 19 && y < 47 ? .17 : 0;
      const ribs = x > 62 && x < 84 && y > 37 && y < 48 && x % 4 < 2 ? .19 : 0;
      const shape = x >= 33 ? .52 : .20;
      const index = y * WIDTH + x;
      clean[index] = shape + rings + ribs + .003 * y;
      const noise = .105 * Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random());
      observed[index] = clean[index] + noise;
    }
  }
  return { clean, observed };
}

const sample = makeSample();
type Image = Float64Array;

function meanFilter(image: Image) {
  return image.map((value, index) => {
    const x = index % WIDTH;
    const y = Math.floor(index / WIDTH);
    const left = x > 0 ? image[index - 1] : value;
    const right = x < WIDTH - 1 ? image[index + 1] : value;
    const top = y > 0 ? image[index - WIDTH] : value;
    const bottom = y < HEIGHT - 1 ? image[index + WIDTH] : value;
    return (value + left + right + top + bottom) / 5;
  });
}

function buildSteps(update: (previous: Image, step: number) => Image, count: number) {
  const images: Image[] = [sample.observed];
  for (let t = 0; t < count; t++) images.push(update(images[t], t));
  return images;
}

const smoothed = buildSteps(meanFilter, 4);

const stageParameters = [
  { strength: .22, scale: .26, lambda: .09 },
  { strength: .25, scale: .20, lambda: .055 },
  { strength: .23, scale: .15, lambda: .052 },
  { strength: .20, scale: .13, lambda: .05 },
  { strength: .18, scale: .11, lambda: .044 },
];

interface StageResult {
  image: Image;
  diffusionMagnitude: number;
  reactionMagnitude: number;
}

// Forward differences with zero response on the outer east/south edge.
// The transpose scatters a negative response to the current cell and a positive response to its neighbor.
function reactionDiffusion(image: Image, { strength, scale, lambda }: typeof stageParameters[number]): StageResult {
  const phi = (difference: number) => strength * difference / (1 + (difference / scale) ** 2);
  const diffusion = new Float64Array(image.length);

  for (let index = 0; index < image.length; index++) {
    if (index % WIDTH < WIDTH - 1) {
      const correction = phi(image[index + 1] - image[index]);
      diffusion[index] += correction;
      diffusion[index + 1] -= correction;
    }
    if (index < image.length - WIDTH) {
      const correction = phi(image[index + WIDTH] - image[index]);
      diffusion[index] += correction;
      diffusion[index + WIDTH] -= correction;
    }
  }

  let diffusionTotal = 0;
  let reactionTotal = 0;
  const updated = image.map((pixel, index) => {
    const reaction = lambda * (sample.observed[index] - pixel);
    diffusionTotal += Math.abs(diffusion[index]);
    reactionTotal += Math.abs(reaction);
    return pixel + diffusion[index] + reaction;
  });
  return {
    image: updated,
    diffusionMagnitude: diffusionTotal / image.length,
    reactionMagnitude: reactionTotal / image.length,
  };
}

const stages: StageResult[] = [{ image: sample.observed, diffusionMagnitude: 0, reactionMagnitude: 0 }];
for (const parameters of stageParameters) {
  stages.push(reactionDiffusion(stages[stages.length - 1].image, parameters));
}

function label(ctx: CanvasRenderingContext2D, value: string, x: number, y: number) {
  ctx.font = '600 17px "Segoe UI", sans-serif';
  ctx.fillStyle = palette.ink;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

const rasters = new WeakMap<Image, HTMLCanvasElement>();

function rasterize(image: Image): HTMLCanvasElement {
  const cached = rasters.get(image);
  if (cached) return cached;
  const raster = document.createElement('canvas');
  raster.width = WIDTH;
  raster.height = HEIGHT;
  const context = raster.getContext('2d')!;
  const pixels = context.createImageData(WIDTH, HEIGHT);
  image.forEach((value, index) => {
    const shade = Math.round(255 * clamp(value, 0, 1));
    const offset = index * 4;
    pixels.data.set([shade, shade, shade, 255], offset);
  });
  context.putImageData(pixels, 0, 0);
  rasters.set(image, raster);
  return raster;
}

function drawImage(ctx: CanvasRenderingContext2D, image: Image, left: number, top: number, width: number, height: number) {
  ctx.fillStyle = palette.line;
  ctx.fillRect(left - 2, top - 2, width + 4, height + 4);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(rasterize(image), left, top, width, height);
  ctx.restore();
}

function scan(ctx: CanvasRenderingContext2D, image: Image, row: number, x: number, y: number, width: number) {
  ctx.fillStyle = '#ecf1e7';
  ctx.fillRect(x, y, width, 25);
  ctx.strokeStyle = palette.blue;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let col = 0; col < WIDTH; col++) {
    const drawX = x + col * width / (WIDTH - 1);
    const drawY = y + 24 - clamp(image[row * WIDTH + col], 0, 1) * 24;
    if (col === 0) ctx.moveTo(drawX, drawY);
    else ctx.lineTo(drawX, drawY);
  }
  ctx.stroke();
}

function regionMean(image: Image, left: number, right: number) {
  let sum = 0;
  for (let y = 9; y < 46; y++) {
    for (let x = left; x < right; x++) sum += image[y * WIDTH + x];
  }
  return sum / (37 * (right - left));
}

function smallDifferences(image: Image) {
  let sum = 0;
  for (let y = 9; y < 46; y++) {
    for (let x = 6; x < 29; x++) {
      const index = y * WIDTH + x;
      sum += Math.abs(image[index + 1] - image[index]);
    }
  }
  return sum / (37 * 23);
}

export function UniformSmoothing() {
  const [level, setLevel] = useState(0);
  const current = smoothed[level];
  const contrast = regionMean(current, 33, 35) - regionMean(current, 31, 33);
  const variation = smallDifferences(current);
  const message = level === 0
    ? '平坦区的细碎起伏和清晰的台阶同时存在。'
    : level <= 2
      ? '颗粒已经变弱。对比台阶两边的灰度差，看看刻线是否也变浅。'
      : '继续均匀平滑，台阶两边的灰度也被相互拉近。';

  return (
    <div>
      <CanvasView label="均匀平滑同时改变陶板刻痕与灰度图边缘" paint={ctx => {
        label(ctx, '陶板示意', 22, 19);
        label(ctx, '灰度样本', 268, 19);
        drawTile(ctx, 19, 44, 225, 107, 0.84 - 0.17 * level, level >= 2 ? 'smooth' : 'ridge');
        drawImage(ctx, current, 268, 35, 269, 106);
        ctx.fillStyle = palette.orange;
        ctx.fillRect(268, 80, 269, 2);
        scan(ctx, current, 24, 268, 148, 269);
      }} />
      <div className="workbench-values">
        <output>平坦区起伏 {variation.toFixed(3)}</output>
        <output>跨边缘对比度 {contrast.toFixed(3)}</output>
      </div>
      <div className="ctrl">
        <label htmlFor="smoothing-strength">平滑次数 <strong className="val">{level}</strong></label>
        <input id="smoothing-strength" type="range" onKeyDown={event => { if (event.key.startsWith('Arrow')) event.stopPropagation(); }} min={0} max={4} step={1} value={level}
          onChange={event => setLevel(event.currentTarget.valueAsNumber)} />
      </div>
      <Feedback tone={level >= 3 ? 'red' : 'blue'}>{message}</Feedback>
    </div>
  );
}

const paperScores = [20.17, 27.26, 28.40, 28.18, 28.63, 29.63];
const comparisons = ['本阶段输入', '带噪观测', '干净参考'] as const;
const imageLabels = ['u₀', 'u₁', 'u₂', 'u₃', 'u₄', 'u₅'];
const stageDetails = [
  {
    title: '初始化带噪图',
    text: '用原始观测 f 初始化 u₀。f 也保留下来，作为后续每次反应修正的共同参照。',
  },
  {
    title: '第一次扩散修正',
    text: '用滤波器读取局部起伏，再由影响函数调整修正幅度。由于 u₀ 等于 f，反应项为零，u₁ 的变化全部来自扩散项。',
  },
  {
    title: '加入对原观测的约束',
    text: '从 u₁ 重新计算扩散项。反应项比较 u₁ 和 f，把发生偏移的像素往观测拉。两项一起决定 u₂。',
  },
  {
    title: '用第三阶段的参数重新计算',
    text: '在 u₂ 上重新读取局部响应，并根据 u₂ 与 f 的差计算反应项。两项合成后得到 u₃。',
  },
  {
    title: '根据新图像继续修正',
    text: '从 u₃ 读出新的滤波响应，用第四阶段的影响函数决定修正幅度。同时仍用原始观测 f 计算反应项，得到 u₄。',
  },
  {
    title: '生成五阶段模型的最终输出',
    text: '从 u₄ 执行最后一次扩散与反应修正，得到 u₅。这个五阶段模型在此停止，并把 u₅ 作为复原结果。',
  },
];

function psnr(image: Image) {
  const mse = image.reduce((sum, value, index) => sum + (value - sample.clean[index]) ** 2, 0) / image.length;
  return (10 * Math.log10(1 / mse)).toFixed(2);
}

export function DenoisingSteps() {
  const [step, setStep] = useState(0);
  const [comparison, selectComparison] = useState(0);
  const stage = stages[step];
  const details = stageDetails[step];
  const outputLabel = imageLabels[step];
  const inputLabel = step > 0 ? imageLabels[step - 1] : 'f';
  const previous = stages[Math.max(step - 1, 0)].image;
  const reference = [previous, sample.observed, sample.clean][comparison];
  const referenceLabel = comparison === 0 ? '输入 ' + inputLabel : comparisons[comparison];
  const paperDelta = step > 0 ? paperScores[step] - paperScores[step - 1] : 0;
  const signedPaperDelta = (paperDelta > 0 ? '+' : '') + paperDelta.toFixed(2);
  return (
    <div>
      <div className="stage-timeline" role="group" aria-label="选择阶段，按钮上的 PSNR 来自原文图 4">
        {paperScores.map((score, index) => (
          <button key={index} type="button" aria-pressed={step === index} onClick={() => setStep(index)}>
            <span>{index === 0 ? '带噪输入' : '阶段 ' + index}</span>
            <strong>{score.toFixed(2)} dB</strong>
          </button>
        ))}
      </div>
      <section className="stage-explanation" aria-label="当前阶段说明" aria-live="polite" aria-atomic="true">
        <h5>{details.title}</h5>
        <p className="stage-flow">
          {step === 0 ? 'f → u₀' : <>{inputLabel} → {outputLabel}<span>观测参照 f</span></>}
        </p>
        <p>{details.text}</p>
        {step > 0 && (
          <>
            <p className="stage-magnitude-caption">教学演算 · 每像素平均绝对修正量</p>
            <dl className="stage-magnitudes">
              <div><dt>扩散修正</dt><dd>{stage.diffusionMagnitude.toFixed(4)}</dd></div>
              <div><dt>反应修正</dt><dd>{stage.reactionMagnitude.toFixed(4)}</dd></div>
            </dl>
          </>
        )}
      </section>
      <CanvasView height={225} label={'左侧' + referenceLabel + '，右侧为教学演算输出 ' + outputLabel} paint={ctx => {
        label(ctx, referenceLabel, 24, 18);
        label(ctx, '输出 ' + outputLabel, 299, 18);
        drawImage(ctx, reference, 24, 35, 236, 138);
        drawImage(ctx, stage.image, 299, 35, 236, 138);
        drawTile(ctx, 213, 181, 134, 41, .77 - step * .11);
      }} />
      <Choices label="左图显示" items={comparisons} value={comparison} onChange={selectComparison} />
      <div className="workbench-values">
        <span>教学演算 {psnr(stage.image)} dB</span>
        {step > 0 && <span>图 4 较上一阶段 {signedPaperDelta} dB</span>}
      </div>
      {step === 3 && <Feedback tone="red">图 4 的单图分数在第三步回落，阶段输出的 PSNR 可以上下波动。</Feedback>}
    </div>
  );
}
