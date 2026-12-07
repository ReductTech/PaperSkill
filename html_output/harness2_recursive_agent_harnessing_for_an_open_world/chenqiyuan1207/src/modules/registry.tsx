import React from 'react';
import { Anatomy } from './anatomy';
import { Baseline } from './baseline';
import { Compose } from './compose';
import { HeroNew } from './hero-new';
import { HeroOld } from './hero-old';
import { Library } from './library';
import { Limits } from './limits';
import { Probe } from './probe';
import { Propose } from './propose';
import { Recursion } from './recursion';
import { Results } from './results';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['anatomy'] = Anatomy;
widgetRegistry['baseline'] = Baseline;
widgetRegistry['compose'] = Compose;
widgetRegistry['hero-new'] = HeroNew;
widgetRegistry['hero-old'] = HeroOld;
widgetRegistry['library'] = Library;
widgetRegistry['limits'] = Limits;
widgetRegistry['probe'] = Probe;
widgetRegistry['propose'] = Propose;
widgetRegistry['recursion'] = Recursion;
widgetRegistry['results'] = Results;
