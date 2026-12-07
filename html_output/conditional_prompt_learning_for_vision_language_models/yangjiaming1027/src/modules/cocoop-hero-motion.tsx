import { useEffect, useRef, useState } from 'react';
import { Stage } from './cocoop-kit';
import { useMotionEnabled } from './cocoop-motion';
import cathedralPhoto from './cover-images/cathedral.webp?inline';
import railwayPhoto from './cover-images/railway.webp?inline';
import './cocoop-hero.css';

const scenes = [
  { name: '大教堂', group: '训练类', image: cathedralPhoto, accent: '#edc5a2' },
  { name: '铁路', group: '新类', image: railwayPhoto, accent: '#b3d8d4' },
] as const;
const secondsPerPrint = 3.25;
const bases = [[.32, .45], [.54, .34], [.38, .65], [.60, .55]];
const imageShifts = [[.21, -.15], [-.21, .20]];

function usePrints() {
  const [prints, setPrints] = useState<(HTMLImageElement | null)[]>([null, null]);
  useEffect(() => {
    let active = true;
    const images = scenes.map(({ image }, index) => {
      const img = new Image();
      img.onload = () => {
        if (active) setPrints(previous => previous.map((item, i) => i === index ? img : item));
      };
      img.src = image;
      return img;
    });
    return () => {
      active = false;
      images.forEach(img => { img.onload = null; });
    };
  }, []);
  return prints;
}

function drawReel(ctx: CanvasRenderingContext2D, w: number, h: number, distance: number, prints: (HTMLImageElement | null)[]) {
  const pitch = Math.min(w * .80, 278);
  const gap = 6;
  const photoW = pitch - gap;
  const photoH = Math.min(photoW / 1.52, h - 34);
  const top = (h - photoH) / 2;
  const center = w / 2;
  const first = Math.floor(distance - center / pitch - .5);
  const last = Math.ceil(distance + center / pitch + .5);
  ctx.fillStyle = '#302b37';
  ctx.fillRect(0, 0, w, h);
  for (let index = first; index <= last; index++) {
    const sample = (index % scenes.length + scenes.length) % scenes.length;
    const x = center + (index - distance) * pitch - photoW / 2;
    const img = prints[sample];
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, top, photoW, photoH, 3);
    ctx.clip();
    ctx.fillStyle = '#594e60';
    ctx.fillRect(x, top, photoW, photoH);
    if (img) {
      const scale = Math.max(photoW / img.naturalWidth, photoH / img.naturalHeight);
      const sw = photoW / scale, sh = photoH / scale;
      ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, x, top, photoW, photoH);
    }
    const shade = ctx.createLinearGradient(0, top + photoH * .4, 0, top + photoH);
    shade.addColorStop(0, '#1a152200'); shade.addColorStop(1, '#19141de0');
    ctx.fillStyle = shade;
    ctx.fillRect(x, top, photoW, photoH);
    const labelX = Math.max(0, x) + 15;
    const visibleWidth = Math.min(w, x + photoW) - Math.max(0, x);
    ctx.globalAlpha = Math.max(0, Math.min(1, (visibleWidth - 83) / 18));
    ctx.fillStyle = scenes[sample].accent;
    ctx.fillRect(labelX, top + photoH - 32, 3, 18);
    ctx.fillStyle = '#fffaf4';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '600 21px "Microsoft YaHei","PingFang SC",sans-serif';
    ctx.fillText(scenes[sample].name, labelX + 10, top + photoH - 15);
    ctx.restore();
    for (let hole = 0; hole < 9; hole++) {
      const hx = x + (hole + .5) * pitch / 9;
      ctx.fillStyle = '#9f96a9';
      ctx.fillRect(hx, top - 8, 6, 2.3);
      ctx.fillRect(hx, top + photoH + 6, 6, 2.3);
    }
  }
  const vignette = ctx.createLinearGradient(0, 0, w, 0);
  vignette.addColorStop(0, '#221b2bcc'); vignette.addColorStop(.18, '#221b2b00');
  vignette.addColorStop(.82, '#221b2b00'); vignette.addColorStop(1, '#221b2bcc');
  ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f8eadc';
  ctx.beginPath(); ctx.moveTo(center - 4, top - 14); ctx.lineTo(center + 4, top - 14); ctx.lineTo(center, top - 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(center - 4, top + photoH + 14); ctx.lineTo(center + 4, top + photoH + 14); ctx.lineTo(center, top + photoH + 8); ctx.fill();
}

function PromptRibbon({ conditional, sample }: { conditional: boolean; sample: number }) {
  const shift = conditional ? imageShifts[sample] : [0, 0];
  return <div className="film-prompt-ribbon" data-conditional={conditional} data-sample={sample} role="img"
    aria-label={conditional ? '看过' + scenes[sample].name + '照片后调整的四个上下文位置' : '对两张照片都固定的四个上下文位置'}>
    {bases.map((components, i) => <span className="film-token" key={i} aria-hidden="true">
      {components.map((v, axis) => <i key={axis} style={{height:(v + shift[axis]) * 100 + '%'}} />)}
    </span>)}
  </div>;
}

function PromptRoute({ conditional, sample }: { conditional: boolean; sample: number }) {
  return <div className="film-route" data-conditional={conditional}>
    <div className="film-method"><strong>{conditional ? 'CoCoOp' : 'CoOp'}</strong>
      <span>{conditional ? '按图调整提示' : '固定提示'}</span></div>
    <PromptRibbon conditional={conditional} sample={sample} />
    <span className="film-fork" aria-hidden="true"><i/><i/></span>
    <div className="film-names" aria-label="这组提示分别接上两个候选名称"><span>大教堂</span><span>铁路</span></div>
  </div>;
}

export function HeroMotion() {
  const motion = useMotionEnabled();
  const prints = usePrints();
  const [compact, setCompact] = useState(() => window.matchMedia('(max-width: 520px)').matches);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 520px)');
    const update = () => setCompact(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const [sample, setSample] = useState(0);
  const visibleSample = useRef(0);
  return <figure className="hero-auto hero-cinema cover-plate" data-playback={motion ? 'automatic' : 'static'} aria-label="看照片怎样改变识别场景时使用的提示">
    <div className="film-spread">
      <div className="film-input">
        <div className="film-question"><h2>这张照片拍的是哪里？</h2><span>示例候选名称 · 大教堂 / 铁路</span></div>
        <div className="film-reel">
          <Stage height={compact ? 148 : 201} animate={motion}
            label="大教堂与铁路两幅照片连续通过中央读线。读线下的照片是当前输入。"
            draw={(c, w, h, {time}) => {
              const distance = motion ? Math.max(0, time) / secondsPerPrint : 0;
              drawReel(c, w, h, distance, prints);
              const next = Math.round(distance) % scenes.length;
              if (visibleSample.current !== next) { visibleSample.current = next; setSample(next); }
            }} />
        </div>
        <div className="film-input-caption"><span>当前输入 <strong>{scenes[sample].name}</strong> · {scenes[sample].group}</span><small>照片取自论文图 1</small></div>
      </div>
      <div className="film-prompts">
        <h2>给每个候选名字配上提示</h2>
        <p>色块代表模型学到的提示。换图时，观察两行色块中的刻线。</p>
        <div className="film-routes">
          <PromptRoute conditional={false} sample={sample} />
          <PromptRoute conditional sample={sample} />
        </div>
        <div className="film-verdict">模型将照片与两条候选文本分别比较，选出更匹配的名称。</div>
        <div className="film-evidence">
          <span>SUN397 全部新类的准确率 · 论文图 1(b)</span>
          <span><b>CoOp</b> 65.89% <i aria-hidden="true">→</i> <b>CoCoOp</b> <strong>76.86%</strong></span>
        </div>
      </div>
    </div>
  </figure>;
}

export function HeroStatic() { return <PromptRoute conditional={false} sample={0} />; }
export function HeroConditional() { return <PromptRoute conditional sample={0} />; }
