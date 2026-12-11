import { useState } from 'react';
import { Tree } from './orchard-kit';
import { SymbolHint } from '../components/SymbolHint';

/** 技术页：开关零空间投影，观察旧子空间分量如何被去掉。 */
export const S4Null = () => {
  const [projected, setProjected] = useState(false);
  const [angle, setAngle] = useState(38);
  const rad = (angle * Math.PI) / 180;
  const sComp = Math.cos(rad);
  const nComp = Math.sin(rad);
  const residual = projected ? 0.08 * sComp : sComp;
  const damage = projected ? 0.08 * sComp : sComp;
  const wither = Math.min(0.9, damage * 0.85);

  const cx = 300;
  const cy = 320;
  const len = 168;
  const ax = cx + Math.sin(rad) * len;
  const ay = cy - Math.cos(rad) * len;

  return (
    <div className="orchard-page">
      <div className="card scene">
        <svg viewBox="0 0 880 560" className="scene-svg" role="img"
          aria-label={projected ? '投影后更新只剩零空间分量' : '未投影时更新带有旧子空间分量'}>
          <rect x="0" y="0" width="880" height="560" fill="#f5f8f0" />
          <circle cx={cx} cy={cy} r={186} fill="#ffffff" stroke="#d7deea" strokeWidth="2" />
          <line x1={cx} y1={cy + 186} x2={cx} y2={cy - 186} stroke="#d7deea" strokeWidth="2" strokeDasharray="8 8" />
          <line x1={cx - 186} y1={cy} x2={cx + 186} y2={cy} stroke="#d7deea" strokeWidth="2" strokeDasharray="8 8" />

          <g opacity="0.18" fill="#c43f52">
            <path d={`M${cx},${cy} L${cx + 54},${cy - 180} L${cx - 54},${cy - 180} Z`} />
          </g>
          <text x={cx} y={cy - 196} textAnchor="middle" fontSize="22" fill="#c43f52" fontWeight="700">历史子空间 S</text>
          <text x={cx + 196} y={cy + 8} textAnchor="middle" fontSize="22" fill="#27446e" fontWeight="700">零空间</text>

          <line x1={cx} y1={cy} x2={cx} y2={cy - residual * len} stroke="#c43f52" strokeWidth="8" strokeLinecap="round" opacity="0.95" />
          {projected && (
            <line x1={cx} y1={cy} x2={cx} y2={cy - sComp * len} stroke="#c43f52" strokeWidth="3"
              strokeDasharray="8 8" opacity="0.45" />
          )}
          <line x1={cx} y1={cy} x2={cx + nComp * len} y2={cy} stroke="#27446e" strokeWidth="8" strokeLinecap="round" opacity="0.9" />
          <line x1={cx} y1={cy} x2={ax} y2={ay} stroke="#21324a" strokeWidth="3" strokeDasharray="9 7" opacity="0.45" />
          <circle cx={ax} cy={ay} r="9" fill="#21324a" opacity="0.55" />

          <text x={cx + 16} y={cy - residual * len - 12} fontSize="22" fill="#c43f52">
            {projected ? '投影后旧分量' : '旧分量'} {residual.toFixed(2)}
          </text>
          {projected && (
            <text x={cx + 16} y={cy - sComp * len - 14} fontSize="20" fill="#c43f52" opacity="0.7">
              投影前 {sComp.toFixed(2)}
            </text>
          )}
          <text x={cx + nComp * len / 2} y={cy + 38} textAnchor="middle" fontSize="22" fill="#27446e">
            零空间分量 {nComp.toFixed(2)}
          </text>

          <g transform="translate(742,440)">
            <Tree x={0} y={0} scale={0.66} vigor={0.84} wither={wither} fruits={2} />
          </g>
          <text x={742} y={512} textAnchor="middle" fontSize="20" fill="#68778f">旧枝受击程度</text>
        </svg>
      </div>

      <div className="stack side">
        <div className="card pad">
          <button className="toggle" aria-pressed={projected} onClick={() => setProjected(!projected)}>
            零空间投影：{projected ? '开' : '关'}
          </button>
          <div className="row" style={{ marginTop: 16 }}>
            <span>方向角 θ</span>
            <input type="range" min={10} max={80} step={1} value={angle} aria-label="新任务方向角 θ"
              onChange={(e) => setAngle(Number(e.target.value))} />
            <span className="val">{angle}°</span>
          </div>
          <div className="kv"><span>投影前旧分量</span><b className="txt-red">{sComp.toFixed(2)}</b></div>
          <div className="kv"><span>投影后旧分量</span><b className="txt-red">{residual.toFixed(2)}</b></div>
          <div className="kv"><span>零空间分量</span><b className="txt-blue">{nComp.toFixed(2)}</b></div>
        </div>

        <div className="card pad formula-block">
          <div className="formula">
            <SymbolHint meaning="P：零空间投影矩阵，V⊥V⊥ᵀ，把更新的旧方向分量抹掉。">P</SymbolHint>
            Ĝ<sub>A</sub> = G<sub>A</sub>
            <SymbolHint meaning="P 右乘：先投影再更新，理想情况下旧任务前向结果不变。">P</SymbolHint>
          </div>
          <div className="txt muted">方向交给投影，幅度留给下一步的节律。</div>
        </div>

        <div className={`fb ${projected ? 'good' : 'bad'}`}>
          {projected
            ? `投影打开：旧分量从 ${sComp.toFixed(2)} 降到 ${residual.toFixed(2)}（教学模拟：保留 8% 残余泄漏），新枝只往空隙里长。`
            : `投影关闭：${sComp.toFixed(2)} 的更新直接压进历史子空间，旧枝跟着受击。`}
        </div>
      </div>
    </div>
  );
};
