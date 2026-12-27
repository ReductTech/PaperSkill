import React, { useState } from 'react';

/**
 * 页面底部折叠块：默认只露出一条标签，点开后才展开要点。
 * 主线只留演示本身，实验约束、命名陷阱、论文补充图都收在这里。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';

type Props = {
  label?: string;
  items?: string[];
  children?: React.ReactNode;
  width?: number;
  align?: 'left' | 'right';
};

export function FoldNote({ label = '实验约束与陷阱', items, children, width = 940, align = 'right' }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 14,
        [align]: 16,
        zIndex: 30,
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'right' ? 'flex-end' : 'flex-start',
      }}
    >
      {open && (
        <div
          style={{
            width,
            background: '#ffffff',
            border: `2px solid ${LINE}`,
            borderRadius: 16,
            boxShadow: '0 16px 36px rgba(33, 50, 74, 0.18)',
            padding: '16px 24px 18px',
            marginBottom: 10,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: INK }}>{label}</div>
            <div style={{ fontSize: 19, color: MUTED }}>仅作拓展查阅，不影响主线演示</div>
          </div>
          {items && (
            <ul style={{ margin: 0, paddingLeft: 22, fontSize: 21, lineHeight: 1.55, color: INK }}>
              {items.map((t) => (
                <li key={t} style={{ marginBottom: 6 }}>{t}</li>
              ))}
            </ul>
          )}
          {children}
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 21,
          padding: '7px 20px',
          borderRadius: 999,
          cursor: 'pointer',
          border: `2px solid ${open ? INK : LINE}`,
          background: open ? INK : '#ffffff',
          color: open ? '#ffffff' : INK,
          boxShadow: '0 6px 16px rgba(33, 50, 74, 0.12)',
        }}
      >
        <span style={{ fontSize: 19, opacity: 0.85 }}>{open ? '收起' : '折叠'}</span>
        <span style={{ fontWeight: 700 }}>{label}</span>
      </button>
    </div>
  );
}
