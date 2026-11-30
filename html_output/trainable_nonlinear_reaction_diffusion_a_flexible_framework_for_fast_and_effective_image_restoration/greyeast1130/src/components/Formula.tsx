import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { FormulaDef } from '../types';

// Formula block: Unicode formula (no KaTeX) with clickable symbols that reveal meaning.
// Symbols inside the formula itself are made clickable (not just the list below).

const escapeHtmlAttr = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Wrap each symbol occurrence in the formula HTML with a clickable span.
 * - Split the HTML into tags vs text so we never touch inside tags/attributes.
 * - Use one combined regex (longest symbols first) so multi-char symbols win over
 *   their single-char substrings, and the replacement is a single non-overlapping pass.
 */
function makeClickableFormula(html: string, symbols: { sym: string }[], explanationId: string): string {
  if (!symbols.length) return html;
  const tokens = html.split(/(<[^>]+>)/g);
  const sorted = [...symbols].sort((a, b) => b.sym.length - a.sym.length);
  const pattern = sorted.map((s) => escapeRegExp(s.sym)).join('|');
  if (!pattern) return html;
  const re = new RegExp(`(${pattern})`, 'g');
  const controls = escapeHtmlAttr(explanationId);
  return tokens
    .map((tok) => {
      if (tok.startsWith('<')) return tok;
      return tok.replace(re, (m) => {
        const safe = escapeHtmlAttr(m);
        return `<button type="button" class="sym fe-formula-sym" data-sym="${safe}" aria-controls="${controls}" aria-expanded="false">${m}</button>`;
      });
    })
    .join('');
}

export function Formula({ formula }: { formula: FormulaDef }) {
  const [active, setActive] = useState<string | null>(null);
  const explanationId = useId();
  const formulaElement = useRef<HTMLDivElement>(null);

  const formulaHtml = useMemo(
    () => makeClickableFormula(formula.unicode, formula.symbols, explanationId),
    [formula.unicode, formula.symbols, explanationId]
  );

  useLayoutEffect(() => {
    formulaElement.current?.querySelectorAll<HTMLButtonElement>('button[data-sym]').forEach(button => {
      const expanded = button.dataset.sym === active;
      button.classList.toggle('active', expanded);
      button.setAttribute('aria-expanded', String(expanded));
    });
  }, [active, formulaHtml]);

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!(event.target instanceof Element)) return;
    const symbol = event.target.closest<HTMLButtonElement>('button[data-sym]')?.dataset.sym;
    if (symbol) setActive(previous => previous === symbol ? null : symbol);
  };

  // Only the symbol actually clicked in the formula reveals its meaning; no
  // duplicate clickable chip list is rendered below the formula.
  const activeSym = formula.symbols.find((s) => s.sym === active) ?? null;

  return (
    <div className="formula-explain">
      <p className="fe-hint">选择公式中的符号查看含义</p>
      <div className="fe-lead" dangerouslySetInnerHTML={{ __html: formula.lead }} />
      <div
        className="fe-formula"
        ref={formulaElement}
        onClick={onClick}
        dangerouslySetInnerHTML={{ __html: formulaHtml }}
      />
      <div id={explanationId} aria-live="polite" aria-atomic="true">
        {activeSym ? (
          <div className="fe-explain" key={activeSym.sym}>
            <span className="fe-explain-sym">{activeSym.sym}</span>
            <span
              className="fe-explain-desc"
              dangerouslySetInnerHTML={{ __html: activeSym.desc }}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
