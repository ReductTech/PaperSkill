import React from 'react';

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const fmt = (value: number, digits = 1) =>
  Number(value.toFixed(digits)).toString();

export function softmax(values: number[]) {
  const peak = Math.max(...values);
  const exps = values.map((value) => Math.exp(value - peak));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

export function FabricSwatch({
  variant = 1,
  className = '',
  label,
}: {
  variant?: number;
  className?: string;
  label?: string;
}) {
  return (
    <div className={`dca-swatch dca-swatch-v${clamp(variant, 1, 6)} ${className}`}>
      <span className="dca-swatch-weave" aria-hidden="true" />
      {label && <b>{label}</b>}
    </div>
  );
}

export function FabricIcon({ tone = 'blue' }: { tone?: 'blue' | 'red' | 'green' }) {
  return (
    <span className={`dca-fabric-icon is-${tone}`} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function MetricPill({
  label,
  value,
  tone = 'neutral',
}: {
  label: string;
  value: string;
  tone?: 'neutral' | 'blue' | 'green' | 'red' | 'orange';
}) {
  return (
    <div className={`dca-metric-pill is-${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function SectionNote({ children }: { children: React.ReactNode }) {
  return <p className="dca-section-note">{children}</p>;
}

export function TinyTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button type="button" className={`dca-tiny-tab ${active ? 'is-active' : ''}`} onClick={onClick}>
      {children}
    </button>
  );
}
