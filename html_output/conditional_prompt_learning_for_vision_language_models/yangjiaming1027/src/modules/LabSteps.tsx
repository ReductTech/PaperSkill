import './LabSteps.css';

type LabStep = {
  title: string;
  detail: string;
  action?: string;
};

type LabStepsProps = {
  steps: readonly LabStep[];
  index: number;
  onChange: (next: number) => void;
  label?: string;
};

export function LabSteps({ steps, index, onChange, label = '分步实验' }: LabStepsProps) {
  if (!steps.length) return null;
  const current = steps[index];
  const last = index === steps.length - 1;
  const nextIndex = current && !last ? index + 1 : 0;
  const nextLabel = !current ? '从第一步开始' : last ? '重做实验' : '下一步';
  return (
    <section className="lab-steps" aria-label={label} data-step={current ? index + 1 : 'free'} data-total={steps.length}>
      <div className="lab-steps-reading" role="status" aria-atomic="true">
        <div className="lab-steps-heading">
          {current && <span className="lab-steps-count" aria-label={`第 ${index + 1} 步，共 ${steps.length} 步`}>{index + 1} / {steps.length}</span>}
          <strong>{current?.title ?? '自由探索'}</strong>
        </div>
        <p className="lab-steps-detail">{current?.detail ?? '可以继续调整，也可以从第一步重新对照。'}</p>
      </div>
      <div className="lab-steps-actions">
        <button type="button" className="lab-steps-back" disabled={index <= 0} onClick={() => onChange(index - 1)} aria-label="上一步" title="上一步">
          <span aria-hidden="true">←</span>
        </button>
        <button type="button" className="lab-steps-next" onClick={() => onChange(nextIndex)}>
          <span className="lab-steps-verb">{nextLabel}</span>
          {current?.action && !last && <span className="lab-steps-target">{current.action}</span>}
          <span aria-hidden="true">{last ? '↺' : '→'}</span>
        </button>
      </div>
    </section>
  );
}
