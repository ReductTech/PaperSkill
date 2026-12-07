import { memo, useLayoutEffect, useMemo, useRef } from 'react';
import katex from 'katex';
import type { SymbolDef } from '../types';
import 'katex/dist/katex.min.css';

interface LatexProps {
  tex: string;
  display?: boolean;
  symbols?: SymbolDef[];
}

// A marked term is typeset with the rest of the equation; fractions, scripts
// and stretchy delimiters therefore keep their natural TeX spacing.
export const Latex = memo(function Latex({ tex, display = false, symbols }: LatexProps) {
  const root = useRef<HTMLSpanElement>(null);
  const markup = useMemo(() => {
    const source = symbols ? tex.replace(/\\sym\{([^{}]+)\}/g, (_, name: string) => {
      const index = symbols.findIndex(symbol => symbol.sym === name);
      if (index < 0) throw new Error('Unknown formula symbol: ' + name);
      return '\\htmlData{term=' + index + '}{' + (symbols[index].tex ?? name) + '}';
    }) : tex;
    return { __html: katex.renderToString(source, {
      displayMode: display,
      output: 'htmlAndMathml',
      strict: code => code === 'htmlExtension' ? 'ignore' : 'warn',
      trust: context => context.command === '\\htmlData' && !!symbols && /^\d+$/.test(context.attributes['data-term']),
    }) };
  }, [tex, display, symbols]);

  useLayoutEffect(() => {
    const visual = root.current?.querySelector<HTMLElement>('.katex-html');
    if (!symbols || !visual) return;
    const terms = visual.querySelectorAll<HTMLElement>('[data-term]');
    if (!terms.length) return;
    // MathML exposes the complete equation; the visual tree additionally
    // exposes just its interactive terms to keyboards and screen readers.
    visual.removeAttribute('aria-hidden');
    for (const node of visual.querySelectorAll('span')) {
      if (!node.closest('[data-term]') && !node.querySelector('[data-term]')) node.setAttribute('aria-hidden', 'true');
    }
    for (const term of terms) {
      const { sym } = symbols[Number(term.dataset.term)];
      term.dataset.sym = sym;
      term.classList.add('fe-formula-sym');
      term.setAttribute('role', 'button');
      term.setAttribute('aria-label', '解释符号 ' + sym);
      term.tabIndex = 0;
    }
  }, [markup, symbols]);
  return <span ref={root} dangerouslySetInnerHTML={markup} />;
});
