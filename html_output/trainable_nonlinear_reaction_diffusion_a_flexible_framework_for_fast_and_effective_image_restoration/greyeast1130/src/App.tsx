import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { ChapterDef } from './types';
import { tutorial } from './data/tutorial';
import { Hero } from './components/Hero';
import { ChapterBridge } from './components/ChapterBridge';
import { AnalogyCard } from './components/AnalogyCard';
import { Module } from './components/Module';
import { Formula } from './components/Formula';
import { InsightBar } from './components/InsightBar';
import { Takeaway } from './components/Takeaway';
import { BiliVideos } from './components/BiliVideos';
import './styles/navigation.css';

const chapters = tutorial.chapters;
const bili = tutorial.bilibili || [];
const discussion = tutorial.discussion;
const chapterCount = chapters.length + (discussion ? 1 : 0);

type Slide =
  | { kind: 'cover' | 'videos'; id: string; num: string; title: string }
  | { kind: 'chapter'; id: string; num: string; title: string; chapter: ChapterDef; number: number };

function chapterSlide(chapter: ChapterDef, number: number): Slide {
  return { kind: 'chapter', id: chapter.id, num: `§${number}`, title: chapter.title, chapter, number };
}

const sidebarItems: Slide[] = [
  { kind: 'cover', id: 'cover', num: '封面', title: tutorial.meta.titleZh || tutorial.meta.titleEn },
  ...chapters.map((chapter, index) => chapterSlide(chapter, index + 1)),
  ...(discussion ? [chapterSlide(discussion, chapters.length + 1)] : []),
  ...(bili.length > 0 ? [{ kind: 'videos' as const, id: 'videos', num: '📺', title: '延伸视频' }] : []),
];
const lastSlide = sidebarItems.length - 1;
const mobileQuery = '(max-width: 768px)';
const interactiveSelector = 'a[href], button, input, select, textarea, summary, [contenteditable], [role="button"], [role="slider"], [tabindex]:not([tabindex="-1"])';

function readActiveSlide() {
  // The former reaction-weight chapter now lives with the stage update.
  const destination = window.location.hash === '#chap-5' ? '#chap-4' : window.location.hash;
  return Math.max(0, sidebarItems.findIndex(item => `#${item.id}` === destination));
}

export default function App() {
  const [active, setActive] = useState(readActiveSlide);
  const [mobile, setMobile] = useState(() => window.matchMedia(mobileQuery).matches);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const drawerOpen = mobile && sidebarOpen;
  const sidebarVisible = mobile ? drawerOpen : !sidebarCollapsed;
  const menuToggle = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const main = useRef<HTMLElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const focusAfterNavigation = useRef(false);

  const goTo = useCallback(
    (index: number) => {
      const destination = Math.max(0, Math.min(index, lastSlide));
      const hash = `#${sidebarItems[destination].id}`;
      if (hash !== window.location.hash) {
        if (destination === active) window.history.replaceState(window.history.state, '', hash);
        else window.history.pushState(null, '', hash);
      }
      if (destination !== active || drawerOpen) focusAfterNavigation.current = true;
      setActive(destination);
      setSidebarOpen(false);
    },
    [active, drawerOpen]
  );

  const next = useCallback(() => goTo(active + 1), [active, goTo]);
  const prev = useCallback(() => goTo(active - 1), [active, goTo]);
  const closeDrawer = useCallback(() => {
    setSidebarOpen(false);
    menuToggle.current?.focus();
  }, []);

  function activateSidebarLink(event: MouseEvent<HTMLAnchorElement>, index: number) {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    goTo(index);
  }

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    const updateViewport = (event: MediaQueryListEvent) => {
      setMobile(event.matches);
      setSidebarOpen(false);
    };
    media.addEventListener('change', updateViewport);
    return () => media.removeEventListener('change', updateViewport);
  }, []);

  useEffect(() => {
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    const restoreSlide = () => {
      setActive(readActiveSlide());
      setSidebarOpen(false);
    };
    window.addEventListener('popstate', restoreSlide);
    window.addEventListener('hashchange', restoreSlide);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('popstate', restoreSlide);
      window.removeEventListener('hashchange', restoreSlide);
    };
  }, []);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [active]);

  useLayoutEffect(() => {
    if (sidebar.current) sidebar.current.inert = !sidebarVisible;
    if (main.current) main.current.inert = drawerOpen;
    if (drawerOpen) sidebar.current?.querySelector<HTMLAnchorElement>('[aria-current="page"]')?.focus();
  }, [drawerOpen, sidebarVisible]);

  useLayoutEffect(() => {
    if (drawerOpen || !focusAfterNavigation.current) return;
    focusAfterNavigation.current = false;
    content.current?.focus({ preventScroll: true });
  }, [active, drawerOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (drawerOpen && event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (drawerOpen || event.defaultPrevented || event.isComposing || event.altKey
        || event.ctrlKey || event.metaKey || event.shiftKey
        || (event.target instanceof Element && event.target.closest(interactiveSelector))) return;

      if (event.key === 'ArrowRight' && active < lastSlide) {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft' && active > 0) {
        event.preventDefault();
        prev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, closeDrawer, drawerOpen, next, prev]);

  const slide = sidebarItems[active];

  return (
    <div className={`slide-layout ${drawerOpen ? 'sidebar-open' : ''} ${!mobile && sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <button
        ref={menuToggle}
        type="button"
        className="slide-sidebar-toggle"
        aria-controls="tutorial-directory"
        aria-expanded={drawerOpen}
        onClick={() => drawerOpen ? closeDrawer() : setSidebarOpen(true)}
      >
        <span className="slide-sidebar-toggle-icon" aria-hidden="true">{drawerOpen ? '✕' : '☰'}</span>
        目录
      </button>

      {drawerOpen ? (
        <div className="slide-sidebar-overlay" aria-hidden="true" onClick={closeDrawer} />
      ) : null}

      <aside className="slide-sidebar" id="tutorial-directory" ref={sidebar}>
        <div className="slide-sidebar-header">
          <div className="slide-sidebar-venue">{tutorial.meta.venue}</div>
          <div className="slide-sidebar-title">
            {tutorial.meta.titleZh || tutorial.meta.titleEn}
          </div>
        </div>
        <nav className="slide-sidebar-nav" aria-label="教程目录">
          {sidebarItems.map((item, index) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`slide-sidebar-item ${active === index ? 'active' : ''}`}
              aria-current={active === index ? 'page' : undefined}
              onClick={event => activateSidebarLink(event, index)}
            >
              <span className="slide-sidebar-num">{item.num}</span>
              <span className="slide-sidebar-text">{item.title}</span>
            </a>
          ))}
        </nav>
      </aside>

      <button
        type="button"
        className="slide-sidebar-collapse"
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        title={sidebarCollapsed ? '展开目录' : '折叠目录'}
        aria-label={sidebarCollapsed ? '展开目录' : '折叠目录'}
        aria-controls="tutorial-directory"
        aria-expanded={!sidebarCollapsed}
      >
        <span aria-hidden="true">{sidebarCollapsed ? '☰' : '◀'}</span>
      </button>

      <main className="slide-main" ref={main}>
        <div
          className="slide-content"
          id={slide.id}
          key={active}
          ref={content}
          role="region"
          aria-label={slide.kind === 'chapter' ? `第 ${slide.number} 章，${slide.title}` : slide.title}
          tabIndex={-1}
        >
          {slide.kind === 'cover' ? (
            <Hero meta={tutorial.meta} hero={tutorial.hero} />
          ) : slide.kind === 'chapter' ? (
            <section className="chap slide-chap">
              <h2 className="chap-title">
                <span className="num">{slide.num}.</span>
                {slide.chapter.title}
                <span className={`badge-tag ${slide.chapter.badge}`}>
                  {slide.chapter.badgeLabel}
                </span>
              </h2>
              <ChapterBridge text={slide.chapter.bridge} />
              {slide.chapter.analogy ? (
                <AnalogyCard analogy={slide.chapter.analogy} chapterId={slide.id} />
              ) : null}
              {slide.chapter.modules.map((module) => (
                <Module key={module.id} module={module} chapterId={slide.id} />
              ))}
              {slide.chapter.insight ? <InsightBar text={slide.chapter.insight} /> : null}
              {slide.chapter.formula ? <Formula formula={slide.chapter.formula} /> : null}
              <Takeaway items={slide.chapter.takeaways} />
            </section>
          ) : slide.kind === 'videos' ? (
            <BiliVideos items={bili} />
          ) : null}
        </div>

        <nav className="slide-nav" aria-label="章节翻页">
          <button type="button" className="slide-nav-btn" onClick={prev} disabled={active === 0}>
            ← 上一章
          </button>
          <span className="slide-nav-counter" role="status">
            {slide.kind === 'chapter' ? `${slide.number} / ${chapterCount} 章` : slide.kind === 'cover' ? '封面' : '延伸视频'}
          </span>
          <button
            type="button"
            className="slide-nav-btn slide-nav-btn-primary"
            onClick={next}
            disabled={active === lastSlide}
          >
            下一章 →
          </button>
        </nav>
      </main>
    </div>
  );
}
