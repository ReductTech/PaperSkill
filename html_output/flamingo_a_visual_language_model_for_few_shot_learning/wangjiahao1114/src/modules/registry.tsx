import React from 'react';
import { FgCoverOld } from './fg-cover-old';
import { FgCoverNew } from './fg-cover-new';
import { FgFreeze } from './fg-s02-freeze';
import { FgResampler } from './fg-s03-resampler';
import { FgGate } from './fg-s04-gate';
import { FgMask } from './fg-s05-mask';
import { FgMixture } from './fg-s06-mixture';
import { FgShots } from './fg-s07-shots';
import { FgArch } from './fg-s08-arch';
import { FgAblate } from './fg-s09-ablate';
import { FgLimits } from './fg-s10-limits';
import { FgSummary } from './fg-s11-summary';
import { FgCompare } from './fg-s12-compare';
import { FgThink } from './fg-s13-think';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['fg-cover-old'] = FgCoverOld;
widgetRegistry['fg-cover-new'] = FgCoverNew;
widgetRegistry['fg-s02-freeze'] = FgFreeze;
widgetRegistry['fg-s03-resampler'] = FgResampler;
widgetRegistry['fg-s04-gate'] = FgGate;
widgetRegistry['fg-s05-mask'] = FgMask;
widgetRegistry['fg-s06-mixture'] = FgMixture;
widgetRegistry['fg-s07-shots'] = FgShots;
widgetRegistry['fg-s08-arch'] = FgArch;
widgetRegistry['fg-s09-ablate'] = FgAblate;
widgetRegistry['fg-s10-limits'] = FgLimits;
widgetRegistry['fg-s11-summary'] = FgSummary;
widgetRegistry['fg-s12-compare'] = FgCompare;
widgetRegistry['fg-s13-think'] = FgThink;
