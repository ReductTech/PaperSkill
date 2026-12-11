import { useState } from 'react';
import { Tree, Farmer } from './orchard-kit';

/** 生活类比页：固定水肥，连续十季，老枝与新梢一起变差。 */
export const S1Fixed = () => {
  const [season, setSeason] = useState(3);
  const retention = Math.max(38, 100 - 4.6 * (season - 1));
  const shoot = Math.max(34, 55 - 0.4 * (season - 1));
  const wither = Math.min(0.95, 0.12 + 0.078 * (season - 1));
  const fruits = Math.max(0, 7 - season);
  const verdict = season <= 3
    ? '前几季还撑得住：固定水量足够应付少量老枝。'
    : season <= 6
      ? `第 ${season} 季：老枝退化到 ${retention.toFixed(1)}%，新梢只长到 ${shoot.toFixed(1)}%，两头都不够。`
      : `第 ${season} 季：老枝只剩 ${retention.toFixed(1)}%，新梢停在 ${shoot.toFixed(1)}%。固定幅度限制在长时程里两头落空。`;

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={`第 ${season} 季的果园，老枝枯黄，新梢细弱`}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />
          <rect x="0" y="470" width="880" height="90" fill="#b8c9a7" />
          <path d="M0,470 C180,452 320,486 520,468 C680,454 780,478 880,466 L880,560 L0,560 Z" fill="#a9bc95" />
          <Tree x={330} y={470} scale={1.45} vigor={0.52} wither={wither} fruits={fruits} thinTwigs={0.15} />
          <Farmer x={660} y={430} scale={1.15} tilt={-4} />
          <g>
            <rect x="520" y="486" width="118" height="42" rx="10" fill="#92400e" opacity="0.1" />
            <text x="579" y="515" textAnchor="middle" fontSize="22" fill="#92400e" fontWeight="700">固定水量</text>
          </g>
          {wither > 0.5 && (
            <g fill="#b4521f" opacity={Math.min(0.9, (wither - 0.4) * 2)}>
              <ellipse cx="200" cy="470" rx="9" ry="4" />
              <ellipse cx="262" cy="486" rx="7" ry="3.4" />
              <ellipse cx="410" cy="492" rx="8" ry="3.6" />
              <ellipse cx="248" cy="452" rx="6" ry="3" />
            </g>
          )}
          <g transform="translate(34,40)">
            <text x="0" y="0" fontSize="26" fontWeight="800" fill="#21324a">第 {season} 季</text>
            <text x="0" y="34" fontSize="22" fill="#68778f">老枝 = 历史任务；新梢 = 当前任务</text>
          </g>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          <div className="row">
            <span>已学季数</span>
            <input type="range" min={1} max={10} step={1} value={season}
              aria-label="已学季数" onChange={(e) => setSeason(Number(e.target.value))} />
            <span className="val">{season}</span>
          </div>
          <div className="meter">
            <div className="meter-label"><span>旧枝存活</span><b className={retention < 70 ? 'txt-red' : 'txt-green'}>{retention.toFixed(1)}%</b></div>
            <div className="meter-track"><div className={`meter-fill ${retention < 70 ? 'is-bad' : 'is-good'}`} style={{ width: `${retention}%` }} /></div>
          </div>
          <div className="meter">
            <div className="meter-label"><span>新梢长势</span><b className="txt-blue">{shoot.toFixed(1)}%</b></div>
            <div className="meter-track"><div className="meter-fill is-guidance" style={{ width: `${shoot}%` }} /></div>
          </div>
        </div>

        <div className={`fb ${season > 6 ? 'bad' : ''}`}>{verdict}</div>

        <div className="txt muted">
          这张图的数值来自一个最小示意模型：更新幅度固定，历史有效秩随任务线性增长。
          它只说明「固定限制会随累积任务变差」，不是论文的实验结果。
        </div>
      </div>
    </div>
  );
};
