import type { Meta } from '../types';
import { HeroMotion } from '../modules/cocoop-hero-motion';

export function Hero({ meta }: { meta: Meta }) {
  const [name, subject] = meta.titleZh.split('：');
  return <section className="hero cover-edition" aria-labelledby="cover-title">
    <div className="hero-inner">
      <header className="cover-masthead">
        <div className="cover-imprint"><span>论文研读 · 03</span><span>{meta.venue}</span></div>
        <h1 id="cover-title"><span className="cover-wordmark">{name}</span><span className="cover-subject">{subject}</span></h1>
        <p className="cover-paper-name" lang="en">{meta.titleEn}</p>
        <p className="cover-premise">认一张照片时，模型把它和含有候选名称的文字描述逐一比较。让<strong>名称前的提示随照片调整</strong>，能否更好地识别新类别？</p>
      </header>
      <HeroMotion />
    </div>
  </section>;
}
