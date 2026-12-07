import React, { useState, useEffect, useCallback, useRef } from 'react';
import { tutorial } from './data/tutorial';
import { Hero } from './components/Hero';
import { Overview } from './components/Overview';
import { ChapterBridge } from './components/ChapterBridge';
import { AnalogyCard, ExperimentLink } from './components/AnalogyCard';
import { Module } from './components/Module';
import { Formula } from './components/Formula';
import { InsightBar } from './components/InsightBar';
import { Takeaway } from './components/Takeaway';
import { BiliVideos } from './components/BiliVideos';

function chapterFromAddress(lastSlide: number) {
  if (window.location.hash === '#overview') return 0;
  const match = /^#chapter-(\d+)$/.exec(window.location.hash);
  const index = match ? Number(match[1]) : 0;
  return index > 0 && index <= lastSlide ? index : -1;
}

export default function App() {
  const chapters = tutorial.chapters;
  const total = chapters.length;
  const bili = tutorial.bilibili || [];
  const lastSlide = total + (bili.length ? 1 : 0);
  const [active, setActive] = useState(() => chapterFromAddress(lastSlide));
  const contentRef = useRef<HTMLDivElement>(null);
  const navigating = useRef(false);
  const indexRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = indexRef.current;
    if (!nav) return;
    const revealCurrent = () => {
      const button = nav.querySelector<HTMLButtonElement>('[aria-current="page"]');
      if (!button || nav.scrollWidth <= nav.clientWidth) return;
      const navBox = nav.getBoundingClientRect(), buttonBox = button.getBoundingClientRect();
      nav.scrollLeft += buttonBox.left - navBox.left - (nav.clientWidth - buttonBox.width) / 2;
    };
    revealCurrent();
    const observer = new ResizeObserver(revealCurrent);
    observer.observe(nav);
    return () => observer.disconnect();
  }, [active]);
  const show = useCallback((i: number) => {
    navigating.current = true;
    setActive(i);
    contentRef.current?.focus({ preventScroll: true });
    contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const goTo = useCallback((i: number) => {
    const index = Math.max(-1, Math.min(i, lastSlide));
    if (index !== chapterFromAddress(lastSlide)) {
      const address = new URL(window.location.href);
      address.hash = index < 0 ? '' : index === 0 ? 'overview' : 'chapter-' + index;
      window.history.pushState(null, '', address);
    }
    show(index);
  }, [lastSlide, show]);
  useEffect(() => {
    const restore = () => show(chapterFromAddress(lastSlide));
    window.addEventListener('hashchange', restore);
    return () => window.removeEventListener('hashchange', restore);
  }, [lastSlide, show]);
  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = useCallback(() => goTo(active - 1), [active, goTo]);
  const currentChapter = active >= 1 && active <= total ? chapters[active - 1] : null;
  const progress = currentChapter ? `第 ${active} / ${total} 章` : active < 0 ? '封面' : active === 0 ? '论文总览' : '延伸阅读';
  function pageThroughReader(event: React.KeyboardEvent<HTMLDivElement>) {
    const pane = event.currentTarget;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, select, [contenteditable="true"], [role="slider"], [role="tooltip"]')) return;
    if ((event.key !== 'PageDown' && event.key !== 'PageUp') || pane.scrollHeight <= pane.clientHeight) return;
    // Finish a page turn before a subsequent directory click can return to the title.
    // Keep one line in view so the next page has a familiar starting point.
    event.preventDefault();
    const line = parseFloat(getComputedStyle(pane).lineHeight) || 32;
    const distance = Math.max(line, pane.clientHeight - line);
    pane.scrollBy({ top: event.key === 'PageDown' ? distance : -distance, behavior: 'instant' });
  }
  useEffect(() => {
    document.title = active < 0 ? tutorial.meta.titleZh : `CoCoOp · ${currentChapter?.title ?? progress}`;
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (navigating.current) {
      contentRef.current?.focus({ preventScroll: true });
      contentRef.current?.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [active, currentChapter, progress]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Unmodified arrows belong to scrolling and native controls.
      const target = e.target as HTMLElement | null;
      if (!e.altKey || e.ctrlKey || e.metaKey || target?.closest('input, select, textarea, [contenteditable="true"]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev]);
  const items = [
    { idx: 0, title: '论文总览' },
    ...chapters.map((ch, i) => ({ idx: i + 1, title: `第${i + 1}章 · ${ch.title}` })),
    ...(bili.length ? [{ idx: total + 1, title: '补充 · CLIP / CoOp 延伸视频' }] : []),
  ];
  return <div className="slide-layout">
    <header className="course-header">
      <nav ref={indexRef} className="course-number-nav" aria-label="章节目录">
        {items.map(item => <button type="button" key={item.idx} className={`course-number${active === item.idx ? ' active' : ''}`} aria-label={`${item.idx} · ${item.title}`} title={item.title} aria-current={active === item.idx ? 'page' : undefined} onClick={() => goTo(item.idx)}>{item.idx}</button>)}
      </nav>
    </header>
    <main className="slide-main" aria-label={currentChapter ? `第${active}章：${currentChapter.title}` : progress}>
      <div className="slide-content" key={active} ref={contentRef} tabIndex={-1} onKeyDown={pageThroughReader}>
        {active < 0 ? <Hero meta={tutorial.meta} /> : active === 0 ? <Overview /> : currentChapter ? <section className="chap slide-chap" data-chapter={active}>
          <div className={currentChapter.analogy ? 'chapter-spread' : undefined}>
            <header className="chapter-opening">
              <span className="chapter-folio" aria-hidden="true">{String(active).padStart(2, '0')}</span>
              <span className="chapter-topic">{currentChapter.badgeLabel}</span>
              <h2 className="chap-title">{currentChapter.title.split('，').map((part, i, parts) =>
                <span className="chapter-title-phrase" key={i}>{part}{i < parts.length - 1 ? '，' : ''}</span>
              )}</h2>
              <ChapterBridge text={currentChapter.bridge} />
              {currentChapter.modules[0] && <ExperimentLink module={currentChapter.modules[0]} />}
            </header>
            {currentChapter.analogy && <AnalogyCard analogy={currentChapter.analogy} chapterId={currentChapter.id} />}
          </div>
          {currentChapter.modules.map(m => <Module key={m.id} module={m} chapterId={currentChapter.id} />)}
          {currentChapter.insight && <InsightBar text={currentChapter.insight} />}
          {currentChapter.formula && <Formula formula={currentChapter.formula} />}
          <Takeaway items={currentChapter.takeaways} />
        </section> : <BiliVideos items={bili} />}
      </div>
      <nav className="slide-nav" aria-label="章节翻页" data-cover={active < 0}>
        <button className="slide-nav-btn" onClick={prev} disabled={active < 0}>{active === 0 ? '← 封面' : active === 1 ? '← 总览' : '← 上一章'}</button>
        <span className="slide-nav-counter" aria-live="polite">{progress}</span>
        <button className="slide-nav-btn slide-nav-btn-primary" onClick={next} disabled={active === lastSlide}>{active < 0 ? '先看论文总览 →' : active === 0 ? '进入第一章 →' : active === total ? '延伸阅读 →' : '下一章 →'}</button>
      </nav>
    </main>
  </div>;
}
