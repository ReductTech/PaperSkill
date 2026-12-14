import React from 'react';
import { Example } from './example';
import { Cycle } from './cycle';
import { Filter } from './filter';
import { HeroNew } from './hero-new';
import { HeroOld } from './hero-old';
import { Ablation } from './ablation';
import { Limits } from './limits';
import { Reward } from './reward';
import { Delta } from './delta';
import { Preference } from './preference';
import { Results } from './results';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['example'] = Example;
widgetRegistry['cycle'] = Cycle;
widgetRegistry['filter'] = Filter;
widgetRegistry['hero-new'] = HeroNew;
widgetRegistry['hero-old'] = HeroOld;
widgetRegistry['ablation'] = Ablation;
widgetRegistry['limits'] = Limits;
widgetRegistry['reward'] = Reward;
widgetRegistry['delta'] = Delta;
widgetRegistry['preference'] = Preference;
widgetRegistry['results'] = Results;
