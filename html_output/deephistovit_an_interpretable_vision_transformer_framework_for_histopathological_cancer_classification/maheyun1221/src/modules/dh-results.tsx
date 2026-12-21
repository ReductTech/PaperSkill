import React, { useState } from 'react';

const result = {
  lung: { name: '肺 · 三分类', total: 3000, correct: 3000, note: 'Benign / ACC / SCC：每类 1000 张，精确率、召回率、F1 均为 1.0000。' },
  colon: { name: '结肠 · 二分类', total: 2000, correct: 2000, note: 'Benign / ACC：每类 1000 张，精确率、召回率、F1 均为 1.0000。' },
  all: { name: 'ALL · 四分类', total: 652, correct: 651, note: '仅 1 张良性被预测为 Early；其余 196 张 Early 全部召回。' },
} as const;
type ResultKey = keyof typeof result;

export function DhResults() {
  const [key, setKey] = useState<ResultKey>('all');
  const r = result[key];
  const wrong = r.total - r.correct;
  return <div className="dh-page dh-results-page">
    <div className="dh-result-tabs" role="tablist">
      {(Object.keys(result) as ResultKey[]).map(id => <button key={id} role="tab" aria-selected={key === id} className={key === id ? 'is-active' : ''} onClick={() => setKey(id)}>{result[id].name}</button>)}
    </div>
    <div className="dh-result-main">
      <div className="dh-result-count">
        <div className="dh-result-title"><span>独立测试集逐样本核对</span><b>{r.name}</b></div>
        <div className="dh-count-numbers"><strong>{r.correct.toLocaleString()}</strong><span>/ {r.total.toLocaleString()} 正确</span>{wrong > 0 && <em>{wrong} 错误</em>}</div>
        <div className="dh-count-bar" aria-label={`${r.correct}正确，${wrong}错误`}><i style={{ width: `${r.correct / r.total * 100}%` }} /><em style={{ width: `${Math.max(2, wrong / r.total * 100)}%` }} /></div>
        <p>{r.note}</p>
        {key === 'all' && <div className="dh-all-metrics">
          <div><span>准确率</span><b>99.85%</b></div><div><span>宏精确率</span><b>99.87%</b></div><div><span>宏召回率</span><b>99.75%</b></div><div><span>宏 F1</span><b>99.81%</b></div><div><span>ROC-AUC（正文）</span><b>99.99%</b></div>
        </div>}
        {key === 'all' && <div className="dh-class-detail"><span>Benign 召回 99.01%（100/101）</span><span>Early 精确率 99.49%（196/197）</span><span>Pre / Pro：各项 100%</span></div>}
      </div>
      <div className="dh-evidence-stamp">
        <div className="dh-stamp-seal">表 1–3</div>
        <strong>高正确率 ≠ 零不确定性</strong>
        <p>摘要声称报告 95% 置信区间，但本版本表格没有给出任何区间数值，因此这里不添加误差条。</p>
        <p className="dh-conflict">摘要 ALL 精确率 99.84%、召回率 99.86%，与表 3 的宏平均/加权平均不一致；页面以可逐项复算的表 3 为准。</p>
      </div>
    </div>
  </div>;
}
