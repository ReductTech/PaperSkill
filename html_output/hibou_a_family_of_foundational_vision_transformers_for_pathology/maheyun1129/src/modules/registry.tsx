import React from 'react';
import { Ch1Bottleneck } from './ch1-bottleneck';
import { Ch1Corpus } from './ch1-corpus';
import { Ch2Capacity } from './ch2-capacity';
import { Ch2Tiles } from './ch2-tiles';
import { Ch2Views } from './ch2-views';
import { Ch3Attention } from './ch3-attention';
import { Ch4Downstream } from './ch4-downstream';
import { Ch4Pool } from './ch4-pool';
import { Ch4Probe } from './ch4-probe';
import { Ch5Applicability } from './ch5-applicability';
import { Ch5Boundary } from './ch5-boundary';
import { Ch5Segmentation } from './ch5-segmentation';
import { FieldGuideKit } from './field-guide-kit';
import { HeroNewSelfSupervised } from './hero-new-selfsupervised';
import { HeroOldSupervised } from './hero-old-supervised';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['ch1-bottleneck'] = Ch1Bottleneck;
widgetRegistry['ch1-corpus'] = Ch1Corpus;
widgetRegistry['ch2-capacity'] = Ch2Capacity;
widgetRegistry['ch2-tiles'] = Ch2Tiles;
widgetRegistry['ch2-views'] = Ch2Views;
widgetRegistry['ch3-attention'] = Ch3Attention;
widgetRegistry['ch4-downstream'] = Ch4Downstream;
widgetRegistry['ch4-pool'] = Ch4Pool;
widgetRegistry['ch4-probe'] = Ch4Probe;
widgetRegistry['ch5-applicability'] = Ch5Applicability;
widgetRegistry['ch5-boundary'] = Ch5Boundary;
widgetRegistry['ch5-segmentation'] = Ch5Segmentation;
widgetRegistry['field-guide-kit'] = FieldGuideKit;
widgetRegistry['hero-new-selfsupervised'] = HeroNewSelfSupervised;
widgetRegistry['hero-old-supervised'] = HeroOldSupervised;
