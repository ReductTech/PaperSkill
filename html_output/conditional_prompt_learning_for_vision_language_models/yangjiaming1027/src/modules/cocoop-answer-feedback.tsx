import { useEffect, useRef, type ReactNode } from 'react';
import { useMotionEnabled } from './cocoop-motion';

/** Keep the consequence of a choice next to the control that caused it. */
export function AnswerFeedback({ title, children, tone = 'neutral', revision }: {
  title: string; children: ReactNode; tone?: 'good' | 'warn' | 'neutral'; revision?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotionEnabled();
  useEffect(() => {
    if (!motion || !ref.current) return;
    const animation = ref.current.animate([
      { opacity: .55, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 300, easing: 'cubic-bezier(.2,.75,.3,1)' });
    return () => animation.cancel();
  }, [revision, title, tone, motion]);
  return <div ref={ref} className="co-answer" data-tone={tone} role="status" aria-live="polite" aria-atomic="true">
    <span className="co-answer-icon" aria-hidden="true">{tone === 'good' ? '✓' : tone === 'warn' ? '!' : '→'}</span>
    <div className="co-answer-content"><strong className="co-answer-title">{title}</strong><div className="co-answer-detail">{children}</div></div>
  </div>;
}
