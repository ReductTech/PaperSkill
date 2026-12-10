import { useState, type PointerEvent } from 'react';
import { Canvas, C, arrow, line, label } from './kit';

const actions = ['潜空间', '时间与条件', 'DiT 主体', '更新与解码'];
const width = 1080;
const height = 280;
const nodes = [
  { x: 52, y: 125, w: 182, h: 112 },
  { x: 425, y: 22, w: 210, h: 73 },
  { x: 425, y: 125, w: 210, h: 112 },
  { x: 824, y: 125, w: 198, h: 112 },
];

function grid(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  for (let j = 0; j < 4; j += 1) {
    for (let i = 0; i < 4; i += 1) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + i * 17, y + j * 17, 15, 15);
    }
  }
}

export function ShortcutArchitecture() {
  const [active, setActive] = useState(0);
  const [conditional, setConditional] = useState(true);

  function selectHotspot(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * width / bounds.width;
    const y = (event.clientY - bounds.top) * height / bounds.height;
    const selected = nodes.findIndex(node => x >= node.x && x <= node.x + node.w
      && y >= node.y && y <= node.y + node.h);
    if (selected >= 0) setActive(selected);
  }

  function draw(ctx: CanvasRenderingContext2D) {
    arrow(ctx, 234, 181, 423, 181, active === 0 || active === 2 ? C.blue : C.dark, 4);
    arrow(ctx, 530, 95, 530, 123, active === 1 || active === 2 ? C.orange : C.dark, 4);
    arrow(ctx, 637, 181, 822, 181, active === 2 || active === 3 ? C.blue : C.dark, 4);

    nodes.forEach((node, i) => {
      ctx.fillStyle = i === active ? (i === 1 ? C.orange : C.blue) : '#ffffff';
      ctx.strokeStyle = i === active ? (i === 1 ? C.support : C.blue) : C.border;
      ctx.lineWidth = i === active ? 4 : 2;
      ctx.beginPath();
      ctx.roundRect(node.x, node.y, node.w, node.h, 12);
      ctx.fill();
      ctx.stroke();
    });

    grid(ctx, 109, 147, active === 0 ? '#ffffff' : C.dark);
    label(ctx, conditional ? 't + d + 类别' : 't + d', 457, 66, C.text, 21);
    label(ctx, 'DiT-B', 488, 162, active === 2 ? '#ffffff' : C.text, 22);
    for (let i = 0; i < 12; i += 1) {
      const x = 448 + 14.8 * i;
      line(ctx, x, 179, x, 211, active === 2 ? '#ffffff' : C.blue, 5);
    }

    const imageColor = active === 3 ? '#ffffff' : C.green;
    ctx.strokeStyle = imageColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(887, 151, 73, 59);
    line(ctx, 893, 201, 913, 176, imageColor, 3);
    line(ctx, 913, 176, 930, 190, imageColor, 3);
    line(ctx, 930, 190, 951, 162, imageColor, 3);
  }

  const feedback = [
    '训练时使用预训练自编码器处理图像，256×256×3 对应 32×32×4 潜变量。推理从同形状的高斯噪声开始。',
    conditional
      ? 'ImageNet-256 使用类别条件。噪声时间 t 和所请求的步长 d 也进入同一个网络，图中将它们合画为条件支路。'
      : 'CelebA-HQ-256 的生成不区分类别。当前潜变量仍然与噪声时间 t、步长 d 一起送入 DiT。',
    'DiT-B 用 2×2 patch 切分 32×32 潜网格，得到 16×16＝256 个 patch。主干隐藏宽度 768，共 12 层、12 个注意力头，MLP 宽度倍数为 4。',
    '模型估计的是用步长归一化的方向。每步将 d·sθ 加到当前潜变量，最终在 t＝1 把潜变量解码成图像。',
  ];

  return (
    <div>
      <Canvas
        draw={draw}
        width={width}
        height={height}
        label="DiT-B 示意图。左侧潜空间输入和上方条件支路汇入中央主干，右侧进行位移更新与图像解码。点击节点或使用下方按钮查阅。"
        onPointerDown={selectHotspot}
        style={{ cursor: 'pointer' }}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {actions.map((item, index) => (
          <button
            className={index === active ? 'chip selected' : 'chip'}
            key={item}
            aria-pressed={index === active}
            onClick={() => setActive(index)}
          >{item}</button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {[true, false].map(value => (
          <button
            className={conditional === value ? 'chip selected' : 'chip'}
            key={String(value)}
            aria-pressed={conditional === value}
            onClick={() => { setConditional(value); setActive(1); }}
          >{value ? 'ImageNet-256 · 类别条件' : 'CelebA-HQ-256 · 无条件'}</button>
        ))}
      </div>
      <p className="feedback" role="status">{feedback[active]}</p>
    </div>
  );
}
