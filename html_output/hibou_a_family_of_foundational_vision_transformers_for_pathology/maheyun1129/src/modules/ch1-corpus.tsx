import React, { useState } from 'react';
import { Figure } from '../components/Figure';

type Family = 'he' | 'nonhe' | 'cyto';

const families: Array<{ id: Family; title: string; count: string; note: string }> = [
  { id: 'he', title: 'H&E 苏木精-伊红', count: '936,441 张', note: 'H&E 是最大组成部分，但另外两类仍扩展了染色多样性。' },
  { id: 'nonhe', title: '非 H&E 染色', count: '202,464 张', note: '非 H&E 数量较小，却覆盖与 H&E 不同的观察条件。' },
  { id: 'cyto', title: '细胞学切片', count: '2,676 张', note: '细胞学切片数量最少，也提示数据并不只来自组织切片。' },
];

export function Ch1Corpus() {
  const [family, setFamily] = useState<Family>('he');
  const selected = families.find(item => item.id === family)!;
  return (
    <div className="hibou-corpus-layout">
      <section className={`hibou-figure-board family-${family}`} aria-label="论文图 1：组织类型与染色分布">
        <Figure src="./images/figure-1.png" alt="论文图 1 展示不同组织类型和 H&E/其他染色的分布" />
        <span className="hibou-figure-tab">{family === 'he' ? 'H&E 染色' : family === 'nonhe' ? '其他染色' : '细胞学补充'}</span>
      </section>
      <section className="hibou-corpus-console">
        <div className="hibou-family-list" role="group" aria-label="选择切片类别">
          {families.map(item => (
            <button
              key={item.id}
              className={family === item.id ? 'is-selected' : ''}
              aria-pressed={family === item.id}
              onClick={() => setFamily(item.id)}
            >
              <span>{item.title}</span>
              <strong>{item.count}</strong>
            </button>
          ))}
        </div>
        <div className="hibou-corpus-total">
          <strong>306,400</strong>
          <span>个病例汇入同一预训练档案</span>
        </div>
        <div className="hibou-feedback is-current" aria-live="polite">{selected.note}</div>
      </section>
    </div>
  );
}
