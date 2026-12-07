import React from 'react';
import type { WidgetProps } from './registry';

// Cover: "新方法" — InfLoRA（无干扰低秩自适应）
// Hero 右侧（newMethod）对应的封面组件
export function InfloraCoverNew(_props: WidgetProps) {
  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #0d2b1f 0%, #1a4834 100%)' }}>
      <svg viewBox="0 0 540 360" style={{ width: '100%', height: '100%' }}>
        {/* 背景格 */}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`v${i}`} x1={i * 80} y1="0" x2={i * 80} y2="360" stroke="#ffffff08" strokeWidth="1"/>
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 72} x2="540" y2={i * 72} stroke="#ffffff08" strokeWidth="1"/>
        ))}

        {/* W 冻结矩阵 */}
        <rect x="40" y="90" width="120" height="90" rx="8" fill="#ffffff0d" stroke="#68778f" strokeWidth="1.5" strokeDasharray="5,4"/>
        <text x="100" y="140" textAnchor="middle" fill="#8899bb" fontSize="32" fontWeight="800" fontFamily="serif">W</text>
        <text x="100" y="165" textAnchor="middle" fill="#68778f" fontSize="13">冻结</text>

        {/* + 号 */}
        <text x="178" y="145" textAnchor="middle" fill="#228d5c" fontSize="30" fontWeight="800">+</text>

        {/* A_t B_t 低秩分支 */}
        <rect x="200" y="90" width="120" height="90" rx="8" fill="#228d5c22" stroke="#228d5c" strokeWidth="2.5"/>
        <text x="260" y="130" textAnchor="middle" fill="#6fddaa" fontSize="22" fontWeight="800" fontFamily="serif">A</text>
        <text x="274" y="130" textAnchor="middle" fill="#6fddaa" fontSize="14" fontWeight="800" fontFamily="serif" dominantBaseline="hanging" dy="-10">t</text>
        <text x="260" y="162" textAnchor="middle" fill="#6fddaa" fontSize="13">低秩 LoRA 分支</text>

        {/* 子空间箭头 */}
        <line x1="260" y1="184" x2="260" y2="230" stroke="#228d5c" strokeWidth="2"/>
        <polygon points="260,238 254,224 266,224" fill="#228d5c"/>

        {/* B_t 子空间框 */}
        <rect x="175" y="242" width="170" height="52" rx="8" fill="#228d5c1a" stroke="#228d5c" strokeWidth="2"/>
        <text x="260" y="274" textAnchor="middle" fill="#6fddaa" fontSize="14" fontWeight="700">B_t ⊆ N_t ∩ M_t⊥</text>

        {/* 右侧核心特性 */}
        <text x="385" y="110" fill="#f0f4ff" fontSize="20" fontWeight="800">InfLoRA</text>
        <text x="385" y="135" fill="#6fddaa" fontSize="13">无梯度干扰 · 参数恒定</text>

        {[
          '• B_t ⊆ N_t（新任务方向）',
          '• B_t ⊥ M_t（旧任务正交）',
          '• 参数量 (d_i+d_o)r 恒定',
          '• 无需旧样本回放',
        ].map((t, i) => (
          <text key={i} x="385" y={162 + i * 24} fill="#8ecfb0" fontSize="12.5">{t}</text>
        ))}

        {/* 结果标注 */}
        <rect x="370" y="288" width="142" height="40" rx="8" fill="#228d5c22" stroke="#228d5c" strokeWidth="1.5"/>
        <text x="441" y="314" textAnchor="middle" fill="#6fddaa" fontSize="13" fontWeight="700">✓ SOTA · CVPR 2024</text>

        {/* 标签 */}
        <text x="270" y="352" textAnchor="middle" fill="#ffffff44" fontSize="11">InfLoRA · 交集子空间 · 无干扰低秩自适应</text>
      </svg>
    </div>
  );
}
