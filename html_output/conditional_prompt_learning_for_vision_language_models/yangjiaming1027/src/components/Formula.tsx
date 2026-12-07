import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { FormulaDef, SymbolDef } from '../types';
import { Latex } from './Latex';
import './Formula.css';

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const displaySymbol = (s: string) => escapeHtml(s).replace(/_([A-Za-z]+)/g, '<sub>$1</sub>');

// A single, longest-first pass avoids nested buttons. Keep this HTML independent
// of the open tooltip so hovering never replaces the focused symbol's DOM node.
function makeInteractiveFormula(html: string, symbols: SymbolDef[]) {
  const matched = new Set<string>();
  const pattern = [...new Set(symbols.map((s) => s.sym).filter(Boolean))]
    .sort((a, b) => b.length - a.length).map(escapeRegExp).join('|');
  if (!pattern) return { html, matched };
  const re = new RegExp('(' + pattern + ')', 'g');
  return {
    html: html.split(/(<[^>]+>)/g).map((token) => token.startsWith('<') ? token : token.replace(re, (sym) => {
      matched.add(sym);
      const safe = escapeHtml(sym);
      return '<span class="sym fe-formula-sym" role="button" tabindex="0" aria-label="解释符号 ' + safe + '" data-sym="' + safe + '">' + displaySymbol(sym) + '</span>';
    })).join(''),
    matched,
  };
}

type OpenSymbol = { element: HTMLElement; symbol: SymbolDef; mode: 'hover' | 'focus' | 'touch' };
type Placement = { left: number; top: number; width: number; maxHeight: number; arrow: number; side: 'top' | 'bottom' };

export function Formula({ formula }: { formula: FormulaDef }) {
  const [open, setOpen] = useState<OpenSymbol | null>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openRef = useRef<OpenSymbol | null>(null);
  const dismissedRef = useRef<HTMLElement | null>(null);
  const pointerRef = useRef<{ element: HTMLElement; type: string; time: number } | null>(null);
  const tooltipId = useId();
  const legacy = useMemo(() => formula.lines ? null : makeInteractiveFormula(formula.unicode, formula.symbols), [formula]);
  const otherSymbols = legacy ? formula.symbols.filter(s => !legacy.matched.has(s.sym)) : [];
  openRef.current = open;

  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const close = () => {
    cancelClose();
    setOpen(null);
    setPlacement(null);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => {
      const current = openRef.current;
      if (current?.mode === 'touch') return;
      if (current?.mode === 'focus' && document.activeElement === current.element) return;
      setOpen(null);
      setPlacement(null);
    }, 180);
  };
  const findSymbol = (target: EventTarget | null) => {
    const el = target instanceof Element ? target.closest<HTMLElement>('[data-sym]') : null;
    return el && rootRef.current?.contains(el) ? el : null;
  };
  const show = (element: HTMLElement, mode: OpenSymbol['mode']) => {
    const symbol = formula.symbols.find((s) => s.sym === element.dataset.sym);
    if (!symbol) return;
    cancelClose();
    if (openRef.current?.element !== element) setPlacement(null);
    setOpen((previous) => previous?.element === element && previous.mode === mode ? previous : { element, symbol, mode });
  };

  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  useEffect(() => { setOpen(null); setPlacement(null); dismissedRef.current = null; }, [formula]);

  useLayoutEffect(() => {
    if (!open) return;
    const { element } = open;
    element.classList.add('active');
    element.setAttribute('aria-describedby', tooltipId);
    return () => {
      element.classList.remove('active');
      element.removeAttribute('aria-describedby');
    };
  }, [open, tooltipId]);

  useLayoutEffect(() => {
    if (!open) return;
    let frame = 0;
    const reposition = () => {
      const popover = popoverRef.current;
      const content = scrollRef.current;
      if (!popover || !content || !open.element.isConnected) return;
      const viewport = window.visualViewport;
      const viewportLeft = viewport?.offsetLeft ?? 0;
      const viewportTop = viewport?.offsetTop ?? 0;
      const viewportWidth = viewport?.width ?? window.innerWidth;
      const viewportHeight = viewport?.height ?? window.innerHeight;
      let safeTop = viewportTop + 10;
      let safeBottom = viewportTop + viewportHeight - 10;
      const header = document.querySelector('.course-header')?.getBoundingClientRect();
      const navigation = document.querySelector('.slide-nav')?.getBoundingClientRect();
      if (header && header.bottom > safeTop && header.top <= safeTop) safeTop = header.bottom + 10;
      if (navigation && navigation.top < safeBottom && navigation.bottom >= safeBottom) safeBottom = navigation.top - 10;
      const anchor = open.element.getBoundingClientRect();
      if (anchor.bottom < safeTop || anchor.top > safeBottom || anchor.right < viewportLeft || anchor.left > viewportLeft + viewportWidth) {
        setOpen(null);
        setPlacement(null);
        return;
      }
      const width = Math.min(352, Math.max(120, viewportWidth - 24));
      popover.style.width = width + 'px';
      const naturalHeight = content.scrollHeight + 2;
      const below = Math.max(0, safeBottom - anchor.bottom - 10);
      const above = Math.max(0, anchor.top - safeTop - 10);
      const side: Placement['side'] = below >= naturalHeight || (below >= above && above < naturalHeight) ? 'bottom' : 'top';
      const room = side === 'bottom' ? below : above;
      const maxHeight = Math.max(60, Math.min(Math.max(room, 100), safeBottom - safeTop));
      const height = Math.min(naturalHeight, maxHeight);
      const left = Math.max(viewportLeft + 12, Math.min(anchor.left + anchor.width / 2 - width / 2, viewportLeft + viewportWidth - width - 12));
      const desiredTop = side === 'bottom' ? anchor.bottom + 10 : anchor.top - height - 10;
      const top = Math.max(safeTop, Math.min(desiredTop, safeBottom - height));
      const arrow = Math.max(18, Math.min(width - 18, anchor.left + anchor.width / 2 - left));
      const next = { left, top, width, maxHeight, arrow, side };
      setPlacement((previous) => previous && Object.keys(next).every((key) => previous[key as keyof Placement] === next[key as keyof Placement]) ? previous : next);
    };
    const queuePosition = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(reposition);
    };
    reposition();
    const observer = new ResizeObserver(queuePosition);
    if (popoverRef.current) observer.observe(popoverRef.current);
    window.addEventListener('scroll', queuePosition, true);
    window.addEventListener('resize', queuePosition);
    window.visualViewport?.addEventListener('resize', queuePosition);
    window.visualViewport?.addEventListener('scroll', queuePosition);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', queuePosition, true);
      window.removeEventListener('resize', queuePosition);
      window.visualViewport?.removeEventListener('resize', queuePosition);
      window.visualViewport?.removeEventListener('scroll', queuePosition);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      dismissedRef.current = open.element;
      if (closeTimer.current) clearTimeout(closeTimer.current);
      setOpen(null);
      setPlacement(null);
      event.stopPropagation();
    };
    const onOutside = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (open.element.contains(event.target) || popoverRef.current?.contains(event.target)) return;
      setOpen(null);
      setPlacement(null);
    };
    document.addEventListener('keydown', onEscape);
    document.addEventListener('pointerdown', onOutside, true);
    return () => {
      document.removeEventListener('keydown', onEscape);
      document.removeEventListener('pointerdown', onOutside, true);
    };
  }, [open]);

  return (
    <div className="formula-explain fe-paper" ref={rootRef}
      onPointerDown={(event) => {
        const element = findSymbol(event.target);
        if (element) pointerRef.current = { element, type: event.pointerType, time: Date.now() };
      }}
      onPointerOver={(event) => {
        if (event.pointerType === 'touch' || event.pointerType === 'pen') return;
        const element = findSymbol(event.target);
        if (!element || dismissedRef.current === element) return;
        if (openRef.current?.element === element && openRef.current.mode === 'focus') { cancelClose(); return; }
        show(element, 'hover');
      }}
      onPointerOut={(event) => {
        const element = findSymbol(event.target);
        if (!element || (event.relatedTarget instanceof Node && element.contains(event.relatedTarget))) return;
        if (dismissedRef.current === element) dismissedRef.current = null;
        if (event.relatedTarget instanceof Node && popoverRef.current?.contains(event.relatedTarget)) { cancelClose(); return; }
        scheduleClose();
      }}
      onFocus={(event) => {
        const element = findSymbol(event.target);
        if (!element) return;
        const pointer = pointerRef.current;
        const fromPointer = pointer?.element === element && Date.now() - pointer.time < 700;
        if (fromPointer && pointer.type !== 'mouse') return;
        dismissedRef.current = null;
        show(element, fromPointer ? 'hover' : 'focus');
      }}
      onBlur={(event) => {
        const element = findSymbol(event.target);
        if (!element) return;
        if (dismissedRef.current === element) dismissedRef.current = null;
        if (event.relatedTarget instanceof Node && popoverRef.current?.contains(event.relatedTarget)) return;
        if (openRef.current?.mode !== 'touch') scheduleClose();
      }}
      onClick={(event) => {
        const element = findSymbol(event.target);
        if (!element) return;
        const pointer = pointerRef.current;
        const touch = pointer?.element === element && pointer.type !== 'mouse' && Date.now() - pointer.time < 1000;
        dismissedRef.current = null;
        if (touch && openRef.current?.element === element && openRef.current.mode === 'touch') close();
        else show(element, touch ? 'touch' : event.detail === 0 ? 'focus' : 'hover');
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        const element = findSymbol(event.target);
        if (!element) return;
        event.preventDefault();
        dismissedRef.current = null;
        show(element, 'focus');
      }}
    >
      <header className="fe-heading">
        <h3 className="fe-title">公式</h3>
        <p className="fe-hint">悬停或轻点符号查看释义<span className="fe-hint-key">，也可按 Tab 聚焦</span></p>
      </header>
      <div className="fe-lead" dangerouslySetInnerHTML={{ __html: formula.lead }} />
      {formula.lines ? <div className="fe-formula fe-equations">
        {formula.lines.map(line => <div className="fe-equation" key={line.tex}>
          {line.label && <span className="fe-equation-label">{line.label}</span>}
          <div className="fe-expression"><Latex tex={line.tex} symbols={formula.symbols} display /></div>
        </div>)}
      </div> : legacy && <div className="fe-formula" dangerouslySetInnerHTML={{ __html: legacy.html }} />}
      {otherSymbols.length > 0 && <div className="fe-other-symbols" aria-label="公式中的其余符号">
        <span className="fe-other-label">展开式中符号</span>
        {otherSymbols.map((symbol) => <button type="button" className="fe-formula-sym" key={symbol.sym} data-sym={symbol.sym} aria-label={'解释符号 ' + symbol.sym} dangerouslySetInnerHTML={{ __html: displaySymbol(symbol.sym) }} />)}
      </div>}
      {open && createPortal(
        <div ref={popoverRef} id={tooltipId} className="fe-symbol-popover" role="tooltip" data-side={placement?.side ?? 'bottom'}
          style={{ left: placement?.left ?? 0, top: placement?.top ?? 0, width: placement?.width, visibility: placement ? 'visible' : 'hidden', '--fe-arrow-x': (placement?.arrow ?? 24) + 'px' } as React.CSSProperties}
          onPointerEnter={cancelClose} onPointerLeave={scheduleClose}>
          <div className="fe-symbol-popover-scroll" ref={scrollRef} style={{ maxHeight: placement?.maxHeight }}>
            <div className="fe-symbol-popover-heading">
              {formula.lines
                ? <span className="fe-symbol-popover-math"><Latex tex={open.symbol.tex ?? open.symbol.sym} /></span>
                : <span className="fe-symbol-popover-math" dangerouslySetInnerHTML={{ __html: displaySymbol(open.symbol.sym) }} />}
              <span>符号释义</span>
            </div>
            <div className="fe-symbol-popover-desc" dangerouslySetInnerHTML={{ __html: open.symbol.desc }} />
            <div className="fe-symbol-popover-foot">{open.mode === 'touch' ? '再次轻点符号或点空白处收起' : open.mode === 'focus' ? '按 Esc 收起 · Tab 查看下一个符号' : '移开鼠标收起 · 可移入此卡片阅读'}</div>
          </div>
        </div>, document.body
      )}
    </div>
  );
}
