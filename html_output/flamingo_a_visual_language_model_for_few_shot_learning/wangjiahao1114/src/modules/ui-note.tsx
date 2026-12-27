import React from 'react';

/**
 * 全篇统一的四类标注：备注 / 示意 / 论文出入 / 猜想。
 * 正文不贴标签，凡不属于「论文原文结论」的内容一律贴标签，避免混进行文。
 * 颜色沿用本项目既有色板（墨蓝 INK / 灰 MUTED / 木色 WOOD / 橙 ORANGE / 紫）。
 */
export type NoteKind = 'memo' | 'demo' | 'clash' | 'guess';

export const NOTE_STYLE: Record<NoteKind, { label: string; fg: string; bg: string; bd: string }> = {
  memo: { label: '备注', fg: '#68778f', bg: '#f7f9fc', bd: '#c8d2e0' },
  demo: { label: '示意', fg: '#b45309', bg: '#fff7ed', bd: '#eebf92' },
  clash: { label: '论文出入', fg: '#b91c1c', bg: '#fdf3f3', bd: '#eeb4b4' },
  guess: { label: '猜想', fg: '#6d28d9', bg: '#f6f2ff', bd: '#d2c2f6' },
};

/** 小标签：贴在数值、卡片或段落前面，标明这段内容的性质。 */
export const NoteTag: React.FC<{ kind?: NoteKind; text?: string; style?: React.CSSProperties }> = ({
  kind = 'memo',
  text,
  style,
}) => {
  const s = NOTE_STYLE[kind];
  return (
    <span
      style={{
        display: 'inline-block',
        flex: '0 0 auto',
        fontSize: 15,
        lineHeight: 1.35,
        padding: '1px 7px',
        borderRadius: 6,
        border: `1.5px solid ${s.bd}`,
        background: s.bg,
        color: s.fg,
        whiteSpace: 'nowrap',
        letterSpacing: 0.5,
        ...style,
      }}
    >
      {text ?? s.label}
    </span>
  );
};

/** 一行小字标注：标签 + 说明，默认行内排布。 */
export const NoteLine: React.FC<{
  kind?: NoteKind;
  children: React.ReactNode;
  size?: number;
  style?: React.CSSProperties;
}> = ({ kind = 'memo', children, size = 17, style }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: size, color: '#68778f', lineHeight: 1.5, ...style }}>
    <NoteTag kind={kind} style={{ marginTop: 1 }} />
    <span style={{ minWidth: 0 }}>{children}</span>
  </div>
);
