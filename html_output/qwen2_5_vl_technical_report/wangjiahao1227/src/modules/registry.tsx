import React from 'react';
import { MvKit } from './mv-kit';
import { MvHeroPaper, MvHeroDrift } from './mv-hero';
import { MvMrope } from './mv-mrope';
import { MvWindow } from './mv-window';
import { MvRerun } from './mv-rerun';
import { MvExclude } from './mv-exclude';
import { MvFour } from './mv-four';
import { MvScatter } from './mv-scatter';
import { MvEval12 } from './mv-eval12';
import { MvSameBug } from './mv-samebug';
import { MvMech } from './mv-mech';
import { MvHonest } from './mv-honest';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {
  'mv-kit': MvKit,
  'mv-hero-paper': MvHeroPaper,
  'mv-hero-drift': MvHeroDrift,
  'mv-mrope': MvMrope,
  'mv-window': MvWindow,
  'mv-rerun': MvRerun,
  'mv-exclude': MvExclude,
  'mv-four': MvFour,
  'mv-scatter': MvScatter,
  'mv-eval12': MvEval12,
  'mv-samebug': MvSameBug,
  'mv-mech': MvMech,
  'mv-honest': MvHonest,
};
