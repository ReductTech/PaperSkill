import React from 'react';
import type { AnalogyCard as AnalogyCardDef } from '../types';
import { widgetRegistry } from '../modules/registry';
import { DemoNote } from './DemoNote';
import { Figure } from './Figure';

// Life-metaphor analogy card (560x140 canvas animation OR an optional paper figure).
export function AnalogyCard({
  analogy,
  chapterId,
}: {
  analogy: AnalogyCardDef;
  chapterId: string;
}) {
  const Widget = analogy.componentId ? widgetRegistry[analogy.componentId] : undefined;
  return (
    <div className="analogy-card">
      <div className="analogy-title">{analogy.title}</div>
      <DemoNote kind="intro" text={analogy.text} />
      <div className="analogy-visual">
        {Widget ? (
          <Widget chapterId={chapterId} moduleId="ana" />
        ) : analogy.figure ? (
          <Figure src={analogy.figure} alt={analogy.title} />
        ) : (
          <canvas width={560} height={140} />
        )}
      </div>
      <DemoNote kind="conclusion" text={analogy.conclusion} />
    </div>
  );
}
