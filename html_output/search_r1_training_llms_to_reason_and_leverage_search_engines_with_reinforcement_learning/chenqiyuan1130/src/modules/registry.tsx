import React from 'react';
import { AlgoEvidence } from './algorithm-evidence';
import { Gap } from './gap';
import { HeroNew } from './hero-new';
import { HeroOld } from './hero-old';
import { Limits } from './limits';
import { Mask } from './mask';
import { MaskEvidence } from './mask-evidence';
import { Opt } from './optimizers';
import { Query } from './query';
import { Results } from './results';
import { Reward } from './reward';
import { Rollout } from './rollout';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['algorithm-evidence'] = AlgoEvidence;
widgetRegistry['gap'] = Gap;
widgetRegistry['hero-new'] = HeroNew;
widgetRegistry['hero-old'] = HeroOld;
widgetRegistry['limits'] = Limits;
widgetRegistry['mask'] = Mask;
widgetRegistry['mask-evidence'] = MaskEvidence;
widgetRegistry['optimizers'] = Opt;
widgetRegistry['query'] = Query;
widgetRegistry['results'] = Results;
widgetRegistry['reward'] = Reward;
widgetRegistry['rollout'] = Rollout;
