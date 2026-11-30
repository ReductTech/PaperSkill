import React from 'react';
import type { Meta, HeroConfig } from '../types';
import { widgetRegistry } from '../modules/registry';
import { DemoNote } from './DemoNote';

// Hero (slide 0): paper metadata + old/new two-column contrast. Each side may
// show a canvas widget (componentId) and/or a paper figure.
export function Hero({
  meta,
  hero,
}: {
  meta: Meta;
  hero: HeroConfig;
}) {
  const examples = [
    { id: 'old', title: '传统方法', side: hero.oldMethod },
    { id: 'new', title: '本文方法', side: hero.newMethod },
  ];

  return (
    <section className="hero">
      <div className="hero-inner">
        <div className="hero-venue">Interactive Tutorial</div>
        <h1>{meta.titleEn}</h1>
        <div className="hero-sub">
          {meta.titleZh} · {meta.venue}
        </div>
        <dl className="hero-terms" aria-label="TNRD 的两个基本概念">
          {hero.terms.map(({ term, definition }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{definition}</dd>
            </div>
          ))}
        </dl>
        <p className="hero-abs" dangerouslySetInnerHTML={{ __html: meta.coreInsight }} />
        <div className="hero-meta">
          {(meta.keywords || []).map((k, i) => (
            <span key={i} className="tag">
              {k}
            </span>
          ))}
        </div>

        <div className="hero-compare">
          {examples.map(({ id, title, side }) => {
            const Widget = side.componentId ? widgetRegistry[side.componentId] : undefined;
            return (
              <div key={id} className={`bg-side ${id}`}>
                <div className="bg-side-head">{title}</div>
                <DemoNote kind="intro" text={side.desc} />
                <div className="bg-side-canvas">
                  {Widget ? <Widget chapterId="hero" moduleId={id} /> : null}
                  {side.figure ? <img src={side.figure} alt={title} className="bg-side-img" /> : null}
                </div>
                <DemoNote kind="conclusion" text={side.conclusion} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
