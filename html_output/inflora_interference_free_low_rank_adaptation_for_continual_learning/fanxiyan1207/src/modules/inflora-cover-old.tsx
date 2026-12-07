import React from 'react';
import type { WidgetProps } from './registry';

// Cover: "旧方法" — 传统持续学习方法（EWC / GDumb / L2P 等）
// Hero 左侧（oldMethod）对应的封面组件
export function InfloraCoverOld(_props: WidgetProps) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a2944 0%, #2c3f63 100%)' }}>
      <svg viewBox="0 0 540 360" style={{ width: '100%', height: '100%' }}>
        {/* 背景格 */}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 80} y1="0" x2={i * 80} y2="360" stroke="#ffffff08" strokeWidth="1"/>
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 72} x2="540" y2={i * 72} stroke="#ffffff08" strokeWidth="1"/>
        ))}

        {/* 旧方法示意：权重矩阵 W + 参数约束（EWC 式） */}
        {/* W 矩阵方块 */}
        <rect x="90" y="80" width="160" height="120" rx="10" fill="#ffffff0d" stroke="#c43f52" strokeWidth="2"/>
        <text x="170" y="135" textAnchor="middle" fill="#f0f4ff" fontSize="40" fontWeight="800" fontFamily="serif">W</text>
        <text x="170" y="168" textAnchor="middle" fill="#c43f5299" fontSize="16">预训练权重</text>

        {/* 约束箭头向下 */}
        <line x1="170" y1="200" x2="170" y2="250" stroke="#c43f52" strokeWidth="2.5" strokeDasharray="6,4"/>
        <polygon points="170,258 164,244 176,244" fill="#c43f52"/>
        <text x="192" y="232" fill="#c43f5299" fontSize="13">参数约束</text>

        {/* 新任务数据块 */}
        <rect x="90" y="262" width="160" height="52" rx="8" fill="#c43f521a" stroke="#c43f52" strokeWidth="1.5" strokeDasharray="5,4"/>
        <text x="170" y="293" textAnchor="middle" fill="#c43f52" fontSize="15" fontWeight="700">Task t 数据</text>

        {/* 右侧问题说明 */}
        <text x="310" y="110" fill="#f0f4ff" fontSize="20" fontWeight="800">旧方法</text>
        <text x="310" y="140" fill="#a8bcd8" fontSize="13">参数约束 / 重放记忆</text>

        {[
          '• EWC：约束重要参数',
          '• GDumb：回放旧样本',
          '• L2P：学习 Prompt',
          '• DualGPM：梯度投影',
        ].map((t, i) => (
          <text key={i} x="310" y={172 + i * 26} fill="#8899bb" fontSize="13">{t}</text>
        ))}

        {/* 遗忘警示 */}
        <rect x="295" y="288" width="190" height="40" rx="8" fill="#c43f521a" stroke="#c43f52" strokeWidth="1.5"/>
        <text x="390" y="314" textAnchor="middle" fill="#c43f52" fontSize="14" fontWeight="700">⚠ 仍有梯度干扰 / 存储开销</text>

        {/* 标签 */}
        <text x="270" y="352" textAnchor="middle" fill="#ffffff44" fontSize="11">InfLoRA · CVPR 2024 · 对比方法</text>
      </svg>
    </div>
  );
}
