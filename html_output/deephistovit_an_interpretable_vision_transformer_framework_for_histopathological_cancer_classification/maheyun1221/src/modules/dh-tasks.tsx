import React, { useState } from 'react';
import { Mosaic } from './dh-kit';

const tasks = {
  lung: { name: '肺组织馆', sub: 'LC25000 · 三分类', classes: ['良性 Benign', '腺癌 ACC', '鳞癌 SCC'], support: [1000, 1000, 1000], total: 3000, note: '三个类别各 1000 张测试图；肺任务是本数据集的独立子任务。' },
  colon: { name: '结肠组织馆', sub: 'LC25000 · 二分类', classes: ['良性 Benign', '腺癌 ACC'], support: [1000, 1000], total: 2000, note: '只区分良性与结肠腺癌；不要与肺的 ACC 混成同一个任务。' },
  all: { name: '血液细胞馆', sub: 'ALL · 四分类', classes: ['良性 Benign', 'Early Pre-B', 'Pre-B', 'Pro-B'], support: [101, 197, 193, 161], total: 652, note: '3,562 张外周血涂片来自 89 名患者；最终测试集含 652 张。' },
} as const;
type TaskKey = keyof typeof tasks;

export function DhTasks() {
  const [key, setKey] = useState<TaskKey>('lung');
  const task = tasks[key];
  return <div className="dh-page dh-tasks-page">
    <div className="dh-gallery-strip" role="tablist" aria-label="选择组织病理任务">
      {(Object.keys(tasks) as TaskKey[]).map(id => <button key={id} role="tab" aria-selected={key === id} className={`dh-wing ${key === id ? 'is-active' : ''}`} onClick={() => setKey(id)}>
        <span>{tasks[id].name}</span><small>{tasks[id].sub}</small>
      </button>)}
    </div>
    <div className="dh-task-main">
      <div className="dh-task-scene">
        <div className="dh-frame-label">馆藏纹样 · 仅作数据组织示意</div>
        <Mosaic rows={4} cols={8} seed={key === 'lung' ? 2 : key === 'colon' ? 5 : 8} highlight={task.classes.map((_, i) => 5 + i * Math.floor(32 / task.classes.length))} />
        <div className="dh-mini-note">输入条件：224×224 RGB；训练随机增强，测试只缩放与中心裁剪。</div>
      </div>
      <div className="dh-task-catalog" aria-live="polite">
        <div className="dh-kicker">{task.sub}</div>
        <h3>{task.name}</h3>
        <div className="dh-class-grid" style={{ gridTemplateColumns: `repeat(${task.classes.length}, 1fr)` }}>
          {task.classes.map((label, i) => <div className="dh-class-tile" key={label}>
            <b>{label}</b><span>{task.support[i].toLocaleString()} 张</span>
          </div>)}
        </div>
        <div className="dh-task-total"><strong>{task.total.toLocaleString()}</strong><span>最终独立测试样本</span></div>
        <p>{task.note}</p>
        <div className="dh-feedback is-info">{task.classes.length} 个类别 · 每个类别都要由同一个 C 维输出层区分</div>
      </div>
    </div>
  </div>;
}
