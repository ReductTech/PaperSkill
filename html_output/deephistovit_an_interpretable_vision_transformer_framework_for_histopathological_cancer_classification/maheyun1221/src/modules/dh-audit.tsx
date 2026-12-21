import React, { useState } from 'react';

const audits = [
  { seal: '区间', title: '95% 置信区间', status: '缺失数值', tone: 'red', locator: '摘要 pp.3–4；结果表 pp.17–22', fact: '摘要说所有指标报告 95% 置信区间；表 1–6 没有出现任何上下界或标准误。', allowed: '允许：论文声称报告区间，但本版本未给出数值。禁止：自行画误差条或把 100% 解读为零不确定性。' },
  { seal: '激活', title: '最终层激活函数', status: '原文冲突', tone: 'orange', locator: '图 2 图注 p.13；正文 §3.3 p.14', fact: '图注写 sigmoid，正文却写 softmax 并称输出类别概率。仅凭本版本无法判断作者实际用了哪一个。', allowed: '允许：指出两处不一致。禁止：把 sigmoid 或 softmax 写成毫无歧义的实现事实。' },
  { seal: '消融', title: '三组件各自贡献', status: '未单独验证', tone: 'red', locator: '第 4–5 节 pp.15–23', fact: '没有给出分别去掉自定义分类头、取消末两块微调或关闭 TTA 的消融表，也没有重训外部模型。', allowed: '允许：高分来自整套配方。禁止：声称某一组件单独带来固定百分比提升。' },
  { seal: '注意', title: '注意力图解释', status: '仅定性', tone: 'orange', locator: '§4.5 pp.18–20；第 5 节 p.23', fact: '注意力取自最后编码层并叠加到原图，区域看似落在细胞/核结构上；没有定位真值、删除指标或病理医生评分。', allowed: '允许：注意力图提供可检查的定性线索。禁止：把高亮当成因果解释或临床定位已经验证。' },
] as const;

export function DhAudit() {
  const [active, setActive] = useState(0);
  const item = audits[active];
  return <div className="dh-page dh-audit-page">
    <div className="dh-audit-ledger">
      <div className="dh-ledger-title"><span>馆藏鉴定档案</span><b>证据审计</b></div>
      <div className="dh-stamp-list">
        {audits.map((a, i) => <button key={a.title} className={`dh-audit-stamp is-${a.tone} ${active === i ? 'is-active' : ''}`} onClick={() => setActive(i)}>
          <i>{a.seal}</i><span>{a.title}</span><small>{a.status}</small>
        </button>)}
      </div>
      <div className="dh-audit-rule">点击印章，核对“论文写了什么”和“我们能据此说什么”。</div>
    </div>
    <div className={`dh-audit-card is-${item.tone}`} aria-live="polite">
      <div className="dh-audit-card-head"><div className="dh-round-seal">{item.seal}</div><div><small>{item.locator}</small><h3>{item.title}</h3><b>{item.status}</b></div></div>
      <p className="dh-audit-fact">{item.fact}</p>
      <div className="dh-audit-allowed">{item.allowed}</div>
      <div className="dh-feedback is-info">证据审计不是挑错比赛：它决定哪些句子可以写进可信的论文总结。</div>
    </div>
  </div>;
}
