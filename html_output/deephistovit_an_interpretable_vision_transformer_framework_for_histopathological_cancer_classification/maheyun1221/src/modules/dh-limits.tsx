import React, { useState } from 'react';
import { Mosaic } from './dh-kit';

export function DhLimits() {
  const [sameData, setSameData] = useState(true);
  const [shift, setShift] = useState(false);
  const [calibration, setCalibration] = useState(false);
  const unsupported = Number(!sameData) + Number(shift) + Number(calibration);
  const level = unsupported === 0 ? 'supported' : unsupported === 1 ? 'caution' : 'blocked';
  return <div className="dh-page dh-limits-page">
    <div className="dh-transport">
      <div className="dh-gallery-room is-home"><span>论文测试场景</span><div><Mosaic rows={3} cols={4} seed={2} /></div><small>公开数据 · 既定染色与扫描条件</small></div>
      <div className={`dh-transport-arrow is-${level}`}><i>运输与重新布展</i><b>→</b></div>
      <div className={`dh-gallery-room is-new ${shift ? 'is-shifted' : ''}`}><span>目标使用场景</span><div><Mosaic rows={3} cols={4} seed={shift ? 11 : 2} /></div><small>{shift ? '新中心 / 新染色 / 新扫描仪' : '相同公开数据条件'}</small></div>
    </div>
    <div className="dh-limit-panel">
      <h3>目标场景包含哪些条件？</h3>
      <label className="dh-limit-check"><input type="checkbox" checked={sameData} onChange={e => setSameData(e.target.checked)} /><span><b>仍是相同公开数据分布</b><small>论文测试集直接覆盖</small></span></label>
      <label className="dh-limit-check"><input type="checkbox" checked={shift} onChange={e => setShift(e.target.checked)} /><span><b>换了中心、染色或扫描仪</b><small>存在域偏移，论文未验证</small></span></label>
      <label className="dh-limit-check"><input type="checkbox" checked={calibration} onChange={e => setCalibration(e.target.checked)} /><span><b>需要置信度校准与风险分层</b><small>作者列为未来工作</small></span></label>
      <div className={`dh-readiness is-${level}`}><div className="dh-readiness-head"><span>论文证据直接支持度</span><b>{level === 'supported' ? '直接支持' : level === 'caution' ? '需额外验证' : '证据不足'}</b></div><div className="dh-readiness-bar"><i style={{ width: `${100 - unsupported * 30}%` }} /></div></div>
      <div className={`dh-feedback ${level === 'supported' ? 'is-ok' : level === 'caution' ? 'is-warn' : 'is-fail'}`}>
        {level === 'supported' && '在论文使用的公开数据与评估协议内，表 1–3 直接支持高分类性能；这不等于临床普适。'}
        {level === 'caution' && '离开原测试条件或提出新要求后，只能把论文结果当作起点；需要外部验证，不能直接承诺同样性能。'}
        {level === 'blocked' && '同时存在多项论文未评估条件：域偏移、校准和不确定性都没有实证支持，不能据此宣称可临床部署。'}
      </div>
      <p>作者特别提醒：LC25000 由有限原始切片扩增而来，样本相似性可能抬高分数；多中心验证、不确定性和校准仍是后续工作。</p>
    </div>
  </div>;
}
