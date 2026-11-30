import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { DogShape, IdTag } from './sort-cover';

const puppyX = [0, 180, 320, 470, 620, 770];
const puppyY = [0, 258, 270, 262, 276, 266];

export function SortBirth() {
  const [frame, setFrame] = useState(0);
  const hits = Math.min(frame, 3);
  const confirmed = frame >= 3;
  const rustle = frame === 2;

  const feedback = [
    '公园大门还没动静。点「下一帧」，看新目标出现时发生什么。',
    '一只小狗从大门进来：检测框出现了，但轨迹还只是「试用中」——连续命中 1/3。',
    '小狗连续命中 2/3。与此同时灌木丛有个响动框（红色）闪了一下——那可能只是风吹的误检。',
    '小狗连续命中 3/3：试用期通过，发放项圈编号 ID 7，轨迹正式输出。灌木丛的响动只出现 1 帧，已被丢弃。',
    '确认之后，小狗的轨迹逐帧被检测框校正，编号保持不变。',
    '试用期的作用：让真实目标用「连续出现」证明自己，把一闪而过的误检挡在门外。',
  ][frame];

  return (
    <div className="sx-col">
      <svg viewBox="0 0 1440 380" className="sx-scene" role="img" aria-label="小狗从公园大门进入，前三帧处于试用期，第三帧获得编号">
        <rect x="0" y="0" width="1440" height="380" fill="#f5f8f0" />
        <rect x="0" y="252" width="1440" height="128" fill="#b8c9a7" />
        <path d="M0 306 Q720 282 1440 322" stroke="#92400e" strokeWidth="6" opacity=".3" fill="none" />
        {/* gate */}
        <g stroke="#92400e" strokeWidth="7" strokeLinecap="round">
          <line x1="60" y1="120" x2="60" y2="300" /><line x1="150" y1="120" x2="150" y2="300" />
          <line x1="60" y1="150" x2="150" y2="150" /><line x1="60" y1="230" x2="150" y2="230" />
        </g>
        <text x="46" y="100" fontSize="25" fontWeight="700" fill="#92400e">公园大门</text>
        {/* bush */}
        <g fill="#76906a"><circle cx="1170" cy="252" r="38" /><circle cx="1216" cy="240" r="48" /><circle cx="1264" cy="256" r="34" /></g>
        <text x="1150" y="180" fontSize="24" fill="#68778f">灌木丛</text>
        {/* puppy */}
        {frame >= 1 && (
          <g>
            <rect x={puppyX[frame] - 58} y={puppyY[frame] - 52} width="116" height="102" fill="none"
              stroke={confirmed ? '#228d5c' : '#68778f'} strokeWidth="4" strokeDasharray={confirmed ? undefined : '9 7'} />
            <g transform={`translate(${puppyX[frame]} ${puppyY[frame]}) scale(.8)`}>
              <DogShape coat="#e8c07a" ear="#c99e52" />
            </g>
            {confirmed
              ? <IdTag x={puppyX[frame] - 34} y={puppyY[frame] - 76} label="7" color="#228d5c" />
              : <g><rect x={puppyX[frame] - 62} y={puppyY[frame] - 96} width="104" height="34" rx="8" fill="#68778f" />
                  <text x={puppyX[frame] - 10} y={puppyY[frame] - 72} textAnchor="middle" fontSize="21" fontWeight="700" fill="#fff">试用中 {hits}/3</text></g>}
          </g>
        )}
        {/* false detection rustle */}
        {rustle && (
          <g>
            <rect x="1150" y="196" width="130" height="104" fill="none" stroke="#c43f52" strokeWidth="4" />
            <text x="1152" y="182" fontSize="24" fontWeight="700" fill="#c43f52">响动？（无狗）</text>
          </g>
        )}
        {frame >= 3 && (
          <g>
            <rect x="1136" y="196" width="150" height="44" rx="9" fill="#c43f52" opacity=".92" />
            <text x="1211" y="226" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">误检已丢弃</text>
          </g>
        )}
      </svg>
      <div className="sx-row sx-row-between">
        <div className="sx-status">
          <span className={`sx-pill ${confirmed ? 'is-good' : ''}`}>小狗轨迹：{frame === 0 ? '尚未出现' : confirmed ? '已确认 · ID 7' : `试用中 · 连续命中 ${hits}/3`}</span>
          <span className="sx-pill">灌木丛响动：{frame < 2 ? '未出现' : frame === 2 ? '出现 1 帧' : '未通过试用 · 已丢弃'}</span>
        </div>
        <div className="sx-stepper">
          <button type="button" className="sx-btn" onClick={() => setFrame(0)}>重新开始</button>
          <span className="sx-frame-label">第 {frame} / 5 帧</span>
          <button type="button" className="sx-btn" disabled={frame === 5} onClick={() => setFrame(frame + 1)}>下一帧 →</button>
        </div>
      </div>
      <p className={`sx-feedback ${confirmed ? 'is-good' : 'is-blue'}`} aria-live="polite">{feedback}</p>
    </div>
  );
}

export default SortBirth;
