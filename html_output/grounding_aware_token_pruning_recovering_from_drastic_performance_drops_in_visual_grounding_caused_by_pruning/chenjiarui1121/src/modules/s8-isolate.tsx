import React, { useMemo, useState } from 'react';
import type { WidgetProps } from './registry';
import { BoxRect, C, GridLines, Mosaic, N, TARGETS, TARGET_CELLS, fmt, misplaced, rng, scores, type Tok } from './gap-kit';

// No token is removed. Order: a share of tokens is re-ordered by score (permuted misalignment).
// Value: every ID is shifted cyclically by s (shifted misalignment, Fig. 2a b). Amounts are illustrative.
const PICK = (() => { const r = rng(5); return Array.from({ length: N }, (_, i) => i).map(i => ({ i, k: r() })).sort((a, b) => a.k - b.k).map(o => o.i); })();
const S = scores('cls');

function perturb(share: number, s: number): Tok[] {
  const feed = Array.from({ length: N }, (_, i) => i);
  const chosen = PICK.slice(0, Math.round(share * N)).sort((a, b) => a - b);
  const byScore = chosen.slice().sort((a, b) => S[b] - S[a]);
  chosen.forEach((pos, j) => { feed[pos] = byScore[j]; });
  return feed.map((orig, pos) => ({ orig, id: (((pos - s) % N) + N) % N }));
}

// Both options are the two conclusions stated in the Figure 2 caption.
type Pick = 'minimal' | 'significant';
const PICKS: { k: Pick; zh: string }[] = [{ k: 'minimal', zh: '影响很小' }, { k: 'significant', zh: '显著下降' }];
const TRUTH: Record<'ref' | 'qa', Pick> = { ref: 'significant', qa: 'minimal' };
const VERDICT: Record<'ref' | 'qa', string> = {
  ref: 'RefCOCO val：显著下降，顺序错位的柱更低。',
  qa: 'GQA：影响很小。',
};

export function S8Isolate(_: WidgetProps) {
  const [guess, setGuess] = useState<{ ref: Pick | null; qa: Pick | null }>({ ref: null, qa: null });
  const [shown, setShown] = useState(false);
  const [share, setShare] = useState(0);
  const [shift, setShift] = useState(0);
  const toks = useMemo(() => perturb(share, shift), [share, shift]);
  const mis = misplaced(toks);
  const wrong = mis.count;
  const none = share === 0 && shift === 0;
  const fb = none ? '两种扰动都为 0：144 个位置编号与原编号一一对应。拖动任一滑块。'
    : share > 0 && shift > 0 ? `两种错位叠加：${wrong} 个编号与原编号不符（论文只分别测了两种错位，没有测叠加）。`
    : share > 0 ? `只打乱顺序：一个 token 都没删，${wrong} 个 token 的编号与原编号不符，平均偏离 ${fmt(mis.meanCells, 1)} 格。`
    : `只平移数值：每个编号整体前移 ${shift}，按逐行规则相当于整幅图沿行序滚动 ${shift} 格。`;
  return <div className="gap-page gap-s8">
    <div className="gap-s8-left">
      <Mosaic toks={toks} size={430} highlight={new Set(TARGET_CELLS.cap)} label="144 个图块按扰动后的编号重新摆放">
        <GridLines color="rgba(255,255,255,.35)" width={0.5} />
        <BoxRect box={TARGETS.cap.box} color={C.orange} width={2.5} dashed />
      </Mosaic>
    </div>
    <div className="gap-s8-mid">
      <label className="gap-slider is-stack">
        <span className="gap-text">① 顺序错位：按得分重排 <b className="gap-blue">{Math.round(share * 100)}%</b></span>
        <input type="range" disabled={!shown} min={0} max={1} step={0.05} value={share} onChange={e => setShare(Number(e.target.value))} aria-valuetext={`打乱 ${Math.round(share * 100)}%`} />
      </label>
      <label className="gap-slider is-stack">
        <span className="gap-text">② 平移错位：编号前移 <b className="gap-blue">{shift}</b> 号</span>
        <input type="range" disabled={!shown} min={0} max={N - 1} step={1} value={shift} onChange={e => setShift(Number(e.target.value))} aria-valuetext={`平移 ${shift}`} />
      </label>
      <p className="gap-text">保留 token：<b className="gap-green">144 / 144</b></p>
      <p className="gap-text">编号与原编号不符：<b className={`gap-em ${wrong ? 'gap-red' : 'gap-green'}`}>{wrong}</b></p>
      <p className={`gap-feedback ${none ? 'is-info' : 'is-bad'}`} aria-live="polite">{shown ? fb : '先在右侧选择你的预测，再来亲手扰乱编号。'}</p>
    </div>
    {!shown ? <div className="gap-s8-fig gap-guess">
      <p className="gap-h">先预测：不移除任何 token，只制造顺序错位或平移错位（LLaVA）</p>
      {([['ref', '定位 RefCOCO val'], ['qa', '问答 GQA']] as const).map(([t, zh]) => <div key={t} className="gap-choice" role="group" aria-label={`${zh} 的预测`}>
        <span className="gap-text">{zh}</span>
        {PICKS.map(o => <button key={o.k} className={`gap-chip ${guess[t] === o.k ? 'is-guess' : ''}`} aria-pressed={guess[t] === o.k}
          onClick={() => setGuess(g => ({ ...g, [t]: o.k }))}>{o.zh}</button>)}
      </div>)}
      <button className="gap-btn gap-btn-main" disabled={!guess.ref || !guess.qa} onClick={() => setShown(true)}>提交预测，查看论文结果</button>
    </div> : <figure className="gap-s8-fig">
      <div className="gap-legend is-fig"><span className="gap-text"><i style={{ background: '#4a4a4a' }} />不剪枝</span><span className="gap-text"><i style={{ background: '#4b5f80' }} />+ 顺序错位</span><span className="gap-text"><i style={{ background: '#56aee0' }} />+ 平移错位</span></div>
      <img src="./images/figure-2b-crop.png" alt="不剪枝时制造顺序错位或平移错位，RefCOCO val 明显下降，GQA 几乎不变" width={500} height={329} />
      <figcaption className="gap-verdict">
        <span className="gap-text gap-muted">LLaVA，一个 token 都不删</span>
        {(['ref', 'qa'] as const).map(t => { const ok = guess[t] === TRUTH[t];
          return <span key={t} className={`gap-text ${ok ? 'gap-green' : 'gap-red'}`}>{ok ? '✓ 预测一致。' : '✗ 与实验不符。'}{VERDICT[t]}</span>; })}
      </figcaption>
    </figure>}
  </div>;
}
