import React from 'react';

const patchRows = [
  ['CRC-100K', .966],
  ['PCam', .953],
  ['MHIST', .858],
  ['MSI-CRC', .793],
  ['MSI-STAD', .829],
  ['TIL-DET', .942],
] as const;

const slideRows = [
  { name: 'BRCA', values: [.918, .929, .946] },
  { name: 'NSCLC', values: [.967, .952, .969] },
  { name: 'RCC', values: [.987, .993, .996] },
];

const pct = (value: number) => `${Math.max(0, Math.min(100, (value - .70) / .30 * 100))}%`;

export function Ch4Downstream() {
  return (
    <div className="hibou-results-spread">
      <section className="hibou-results-panel">
        <header>
          <div>
            <strong>六项 patch top-1 准确率</strong>
            <span>线性探针 · 越高越好</span>
          </div>
          <i className="hibou-result-bookmark">观察记录 1</i>
        </header>
        <div className="hibou-dot-chart">
          {patchRows.map(([name, value]) => (
            <div className="hibou-dot-row" key={name}>
              <span>{name}</span>
              <div className="hibou-dot-track">
                <i style={{ left: pct(value) }} />
              </div>
              <b>{value.toFixed(3)}</b>
            </div>
          ))}
        </div>
        <div className="hibou-average-row">
          <span>前三平均 <b>0.926</b></span>
          <span>六项平均 <b>0.890</b></span>
        </div>
      </section>

      <section className="hibou-results-panel">
        <header>
          <div>
            <strong>三项 slide AUC</strong>
            <span>冻结特征 · 注意力池化 · 越高越好</span>
          </div>
          <i className="hibou-result-bookmark is-green">观察记录 2</i>
        </header>
        <div className="hibou-slide-legend">
          <span className="is-giga">GigaPath</span>
          <span className="is-b">Hibou-B</span>
          <span className="is-l">Hibou-L</span>
        </div>
        <div className="hibou-slide-chart">
          {slideRows.map(row => (
            <div className="hibou-slide-row" key={row.name}>
              <strong>{row.name}</strong>
              <div className="hibou-slide-track">
                {row.values.map((value, index) => (
                  <i
                    key={index}
                    className={index === 0 ? 'is-giga' : index === 1 ? 'is-b' : 'is-l'}
                    style={{ left: `${Math.max(0, Math.min(100, (value - .90) / .10 * 100))}%` }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="hibou-slide-values">
          {slideRows.map(row => (
            <div key={row.name}>
              <strong>{row.name}</strong>
              <span>Giga {row.values[0].toFixed(3)}</span>
              <span>B {row.values[1].toFixed(3)}</span>
              <span>L {row.values[2].toFixed(3)}</span>
            </div>
          ))}
        </div>
        <div className="hibou-results-note">协议不同，不把 top-1 与 AUC 合并比较。</div>
      </section>

      <div className="hibou-results-source">训练只用私有语料；评估使用公开数据集。</div>
    </div>
  );
}
