import React, { useState } from 'react';
import type { WidgetProps } from './registry';
import { DogShape, IdTag } from './sort-cover';

// Dog A (dark coat) runs right and down; dog B (light coat) runs right and up. Lanes cross at frame 2.
const A = [
  { x: 230, y: 185 }, { x: 420, y: 222 }, { x: 615, y: 258 }, { x: 810, y: 296 }, { x: 1000, y: 330 },
];
const B = [
  { x: 230, y: 330 }, { x: 420, y: 296 }, { x: 615, y: 262 }, { x: 810, y: 224 }, { x: 1000, y: 188 },
];

export function SortLimits() {
  const [frame, setFrame] = useState(0);
  const swapped = frame >= 3;
  const a = A[frame], b = B[frame];
  // Tags follow trajectories (positions): before the crossing tag 3 is on A, 5 on B; after, they sit on the other dog.
  const tag3 = swapped ? b : a;
  const tag5 = swapped ? a : b;

  const feedback = [
    '两只狗在草地上相向斜跑：深色狗带着 ID 3，浅色狗带着 ID 5。逐帧看它们交叉时会发生什么。',
    '两条轨迹按各自的速度预测、逐帧校正，编号稳定。',
    '交叉瞬间：两个检测框挤在一起。深色狗的框与轨迹 5 的预测框 IoU = 0.62，反而高于与轨迹 3 的 0.55（教学示意数值）——指派只认 IoU。',
    '指派结果：编号跟着「位置」走了。深色狗现在顶着 ID 5，浅色狗顶着 ID 3——身份互换（ID switch）。',
    'SORT 没有任何外貌信息能发现这次互换。论文在 MOT 测试集上报告了 1001 次 ID switch；作者把引入重识别列为未来工作。',
  ][frame];

  return (
    <div className="sx-wrap">
      <div className="sx-main">
        <svg viewBox="0 0 1180 470" className="sx-scene" role="img" aria-label="两只狗斜向交叉，交叉后项圈编号互换">
          <rect x="0" y="0" width="1180" height="470" fill="#f5f8f0" />
          <rect x="0" y="330" width="1180" height="140" fill="#b8c9a7" />
          <path d="M0 378 Q590 352 1180 392" stroke="#92400e" strokeWidth="6" opacity=".3" fill="none" />
          <g fill="#76906a"><circle cx="560" cy="330" r="34" /><circle cx="606" cy="318" r="44" /><circle cx="652" cy="334" r="30" /></g>
          {/* trajectory paths */}
          <path d="M230 185 L1000 330" stroke="#27446e" strokeWidth="3" strokeDasharray="4 10" opacity=".5" fill="none" />
          <path d="M230 330 L1000 188" stroke="#228d5c" strokeWidth="3" strokeDasharray="4 10" opacity=".5" fill="none" />
          <rect x={a.x - 58} y={a.y - 52} width="116" height="102" fill="none" stroke="#228d5c" strokeWidth="3.5" />
          <rect x={b.x - 58} y={b.y - 52} width="116" height="102" fill="none" stroke="#228d5c" strokeWidth="3.5" />
          <g transform={`translate(${a.x} ${a.y}) scale(.8)`}><DogShape coat="#c98f3d" ear="#a06a24" /></g>
          <g transform={`translate(${b.x} ${b.y}) scale(.8)`}><DogShape coat="#ecd096" ear="#d3af62" /></g>
          <IdTag x={tag3.x - 34} y={tag3.y - 78} label="3" color={swapped ? '#c43f52' : '#27446e'} />
          <IdTag x={tag5.x - 34} y={tag5.y - 78} label="5" color={swapped ? '#c43f52' : '#228d5c'} />
          {frame === 2 && (
            <g>
              <rect x="392" y="18" width="520" height="58" rx="10" fill="#21324a" />
              <text x="652" y="55" textAnchor="middle" fontSize="24" fontWeight="700" fill="#fff">交叉帧：框与框重叠，指派只认 IoU 大小</text>
            </g>
          )}
          {swapped && (
            <g>
              <rect x="392" y="18" width="520" height="58" rx="10" fill="#c43f52" />
              <text x="652" y="55" textAnchor="middle" fontSize="24" fontWeight="700" fill="#fff">ID switch：编号互换了</text>
            </g>
          )}
        </svg>
        <div className="sx-row sx-row-between">
          <p className={`sx-feedback ${swapped ? 'is-bad' : 'is-blue'}`} aria-live="polite">{feedback}</p>
          <div className="sx-stepper">
            <button type="button" className="sx-btn" onClick={() => setFrame(0)}>重新开始</button>
            <span className="sx-frame-label">第 {frame} / 4 帧</span>
            <button type="button" className="sx-btn" disabled={frame === 4} onClick={() => setFrame(frame + 1)}>下一帧 →</button>
          </div>
        </div>
      </div>
      <aside className="sx-side">
        <p className="sx-heading-sm">这套极简机制的边界</p>
        <ul className="sx-limits">
          <li><b>只用几何、不用外貌</b>（§1）：身份只靠位置延续，交叉与遮挡后无人纠错。</li>
          <li><b>匀速模型预测有限</b>（§3.4）：机动一变，预测就偏；所以丢失 1 帧就删轨迹。</li>
          <li><b>上限由检测器决定</b>（表 1）：检测漏检一帧，已有轨迹随之断裂。</li>
        </ul>
        <p className="sx-text">论文给出的改进方向（§5）：为长时遮挡引入目标重识别；让检测与跟踪紧耦合。后来的跟踪器正是沿这两条路展开的。</p>
        <p className="sx-emphasis">简单、快速、够用——但身份的连续性只建立在位置上。</p>
      </aside>
    </div>
  );
}

export default SortLimits;
