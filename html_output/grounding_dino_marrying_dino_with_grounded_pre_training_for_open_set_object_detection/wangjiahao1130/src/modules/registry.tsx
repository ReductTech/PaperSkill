import React from 'react';
import { GdAblation } from './gd-ablation';
import { GdBoundary } from './gd-boundary';
import { GdClosedVsOpen } from './gd-closed-vs-open';
import { GdCoco } from './gd-coco';
import { GdDecoder } from './gd-decoder';
import { GdEnhancer } from './gd-enhancer';
import { GdHeroLife } from './gd-hero-life';
import { GdHeroMethod } from './gd-hero-method';
import { GdIntro } from './gd-intro';
import { GdKit } from './gd-kit';
import { GdLvis } from './gd-lvis';
import { GdOdinw } from './gd-odinw';
import { GdQuerySelect } from './gd-query-select';
import { GdRec } from './gd-rec';
import { GdSubSentence } from './gd-sub-sentence';
import { GdThreePhases } from './gd-three-phases';
import { GdTraining } from './gd-training';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['gd-ablation'] = GdAblation;
widgetRegistry['gd-boundary'] = GdBoundary;
widgetRegistry['gd-closed-vs-open'] = GdClosedVsOpen;
widgetRegistry['gd-coco'] = GdCoco;
widgetRegistry['gd-decoder'] = GdDecoder;
widgetRegistry['gd-enhancer'] = GdEnhancer;
widgetRegistry['gd-hero-life'] = GdHeroLife;
widgetRegistry['gd-hero-method'] = GdHeroMethod;
widgetRegistry['gd-intro'] = GdIntro;
widgetRegistry['gd-kit'] = GdKit;
widgetRegistry['gd-lvis'] = GdLvis;
widgetRegistry['gd-odinw'] = GdOdinw;
widgetRegistry['gd-query-select'] = GdQuerySelect;
widgetRegistry['gd-rec'] = GdRec;
widgetRegistry['gd-sub-sentence'] = GdSubSentence;
widgetRegistry['gd-three-phases'] = GdThreePhases;
widgetRegistry['gd-training'] = GdTraining;
