import React from 'react';
import { DhAttention } from './dh-attention';
import { DhAudit } from './dh-audit';
import { DhFinetune } from './dh-finetune';
import { DhHead } from './dh-head';
import { DhKit } from './dh-kit';
import { DhLimits } from './dh-limits';
import { DhResults } from './dh-results';
import { DhTasks } from './dh-tasks';
import { DhTokens } from './dh-tokens';
import { DhTta } from './dh-tta';
import { HeroDhNew } from './hero-dh-new';
import { HeroDhOld } from './hero-dh-old';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['dh-attention'] = DhAttention;
widgetRegistry['dh-audit'] = DhAudit;
widgetRegistry['dh-finetune'] = DhFinetune;
widgetRegistry['dh-head'] = DhHead;
widgetRegistry['dh-kit'] = DhKit;
widgetRegistry['dh-limits'] = DhLimits;
widgetRegistry['dh-results'] = DhResults;
widgetRegistry['dh-tasks'] = DhTasks;
widgetRegistry['dh-tokens'] = DhTokens;
widgetRegistry['dh-tta'] = DhTta;
widgetRegistry['hero-dh-new'] = HeroDhNew;
widgetRegistry['hero-dh-old'] = HeroDhOld;
