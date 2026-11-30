import React, { useState } from 'react';
import { SymbolHint } from '../components/SymbolHint';
import type { WidgetProps } from './registry';
import { DogShape, IdTag } from './sort-cover';

const dogX = [210, 350, 490, 640, 800, 950];
const dogY = 258;

export function SortDeath() {
  const [frame, setFrame] = useState(0);
  const [tLost, setTLost] = useState<1 | 2>(1);
  const hidden = frame === 3; // behind the bush: no detection this frame
  const missed = frame >= 3 ? 1 : 0;
  const deleted = tLost === 1 && frame >= 3;
  const survived = tLost === 2 && frame >= 3;
  const reborn = deleted && frame >= 4;

  let status: string, statusCls: string;
  if (frame < 3) { status = '轨迹 ID 3 · 跟踪中'; statusCls = ''; }
  else if (deleted && frame === 3) { status = '轨迹 ID 3 · 已删除'; statusCls = 'is-bad'; }
  else if (reborn) { status = '新轨迹 · 试用中（编号将重新发放）'; statusCls = 'is-warn'; }
  else if (survived) { status = '轨迹 ID 3 · 靠预测维持'; statusCls = 'is-warn'; }
  else { status = '轨迹 ID 3 · 跟踪中'; statusCls = ''; }

  const feedbacks: Record<string, string> = {
    run: '小狗 ID 3 沿草地向右跑，每帧都被检测框校正。点「下一帧」让它钻进灌木丛。',
    del3: '这一帧灌木丛后没有检测框：连续丢失 1 帧，达到 T_Lost = 1，轨迹 ID 3 立即删除。',
    del4: '同一只狗钻出来了——但在系统眼里，它只是一个「对不上任何轨迹的新检测框」，只能新建轨迹、重走试用期。',
    del5: '身份就这样断了：论文 §3.4 写明，再次出现的目标「将以新的身份恢复跟踪」。代价换来的是简单与速度。',
    sur3: '（教学演示）若 T_Lost = 2：丢失 1 帧还没到上限，轨迹靠匀速预测撑过灌木丛这一帧。',
    sur4: '（教学演示）狗钻出来后检测恢复，ID 3 保住了。但预测撑得越久误差越大——论文把 T_Lost 定为 1，正是不信任匀速预测能撑过更久。',
    sur5: '（教学演示）放宽 T_Lost 能减少身份更换，却会让「其实已经离开」的轨迹靠预测游荡、积累定位误差。论文的选择是 1。',
  };
  const key = frame < 3 ? 'run' : deleted ? `del${frame}` : `sur${frame}`;
  const feedback = feedbacks[key] ?? feedbacks.run;

  return (
    <div className="sx-col">
      <svg viewBox="0 0 1440 380" className="sx-scene" role="img" aria-label="小狗钻进灌木丛一帧没有检测，轨迹被删除，出来后成为新轨迹">
        <rect x="0" y="0" width="1440" height="380" fill="#f5f8f0" />
        <rect x="0" y="252" width="1440" height="128" fill="#b8c9a7" />
        <path d="M0 306 Q720 282 1440 322" stroke="#92400e" strokeWidth="6" opacity=".3" fill="none" />
        {/* dog (hidden behind bush at frame 3) */}
        {!hidden && (
          <g>
            <rect x={dogX[frame] - 58} y={dogY - 52} width="116" height="102" fill="none"
              stroke={reborn ? '#68778f' : '#228d5c'} strokeWidth="4" strokeDasharray={reborn ? '9 7' : undefined} />
            <g transform={`translate(${dogX[frame]} ${dogY}) scale(.8)`}><DogShape /></g>
            {!reborn && <IdTag x={dogX[frame] - 34} y={dogY - 76} label="3" color="#27446e" />}
            {reborn && (
              <g><rect x={dogX[frame] - 62} y={dogY - 96} width="104" height="34" rx="8" fill="#68778f" />
                <text x={dogX[frame] - 10} y={dogY - 72} textAnchor="middle" fontSize="21" fontWeight="700" fill="#fff">新轨迹</text></g>
            )}
          </g>
        )}
        {/* predicted ghost while hidden */}
        {hidden && !deleted && (
          <g opacity=".55">
            <rect x={dogX[3] - 58} y={dogY - 52} width="116" height="102" fill="none" stroke="#27446e" strokeWidth="3.5" strokeDasharray="10 8" />
            <text x={dogX[3] - 58} y={dogY - 66} fontSize="24" fontWeight="700" fill="#27446e">仅剩预测框</text>
          </g>
        )}
        {hidden && deleted && (
          <g>
            <rect x={dogX[3] - 58} y={dogY - 52} width="116" height="102" fill="none" stroke="#c43f52" strokeWidth="3.5" strokeDasharray="10 8" opacity=".6" />
            <path d={`M${dogX[3] - 40} ${dogY - 34} l76 68 M${dogX[3] + 36} ${dogY - 34} l-76 68`} stroke="#c43f52" strokeWidth="6" strokeLinecap="round" />
            <text x={dogX[3] - 58} y={dogY - 66} fontSize="24" fontWeight="700" fill="#c43f52">轨迹已删除</text>
          </g>
        )}
        {/* bush drawn last so it occludes */}
        <g fill="#76906a"><circle cx="600" cy="252" r="42" /><circle cx="652" cy="238" r="54" /><circle cx="706" cy="254" r="38" /></g>
        <g fill="#5d7a52"><circle cx="632" cy="228" r="18" /><circle cx="676" cy="222" r="14" /></g>
        <text x="596" y="168" fontSize="24" fill="#68778f">灌木丛（遮挡）</text>
      </svg>
      <div className="sx-row sx-row-between">
        <div className="sx-status">
          <span className={`sx-pill ${statusCls}`}>{status}</span>
          <span className="sx-pill">连续丢失：{frame >= 3 ? missed : 0} 帧</span>
          <span className="sx-pill">
            <SymbolHint meaning="T_Lost：轨迹在被删除前能容忍的连续未检测帧数；论文所有实验取 1。">T_Lost</SymbolHint>
            {' = '}
            <button type="button" className={`sx-mini ${tLost === 1 ? 'is-on' : ''}`} onClick={() => setTLost(1)}>1（论文）</button>
            <button type="button" className={`sx-mini ${tLost === 2 ? 'is-on' : ''}`} onClick={() => setTLost(2)}>2（教学演示）</button>
          </span>
        </div>
        <div className="sx-stepper">
          <button type="button" className="sx-btn" onClick={() => setFrame(0)}>重新开始</button>
          <span className="sx-frame-label">第 {frame} / 5 帧</span>
          <button type="button" className="sx-btn" disabled={frame === 5} onClick={() => setFrame(frame + 1)}>下一帧 →</button>
        </div>
      </div>
      <p className={`sx-feedback ${deleted ? 'is-bad' : survived && frame >= 3 ? 'is-blue' : 'is-blue'}`} aria-live="polite">{feedback}</p>
    </div>
  );
}

export default SortDeath;
