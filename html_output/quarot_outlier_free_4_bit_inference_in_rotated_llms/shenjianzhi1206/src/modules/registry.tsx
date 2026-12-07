import React from 'react';
import { ExampleSlider } from './exampleSlider';
import { M1Door } from './m1-door';
import { M10Race } from './m10-race';
import { M2Outlier } from './m2-outlier';
import { M3Rotate } from './m3-rotate';
import { M4Math } from './m4-math';
import { M5Fuse } from './m5-fuse';
import { M6Flow } from './m6-flow';
import { M6Sites } from './m6-sites';
import { M7Quant } from './m7-quant';
import { M8Pipeline } from './m8-pipeline';
import { M9Compare } from './m9-compare';
import { M9Config } from './m9-config';
import { QrAnalogy } from './qr-analogy';
import { QrHeroNew } from './qr-hero-new';
import { QrHeroOld } from './qr-hero-old';
import { QrKit } from './qr-kit';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['example-slider'] = ExampleSlider;
widgetRegistry['m1-door'] = M1Door;
widgetRegistry['m10-race'] = M10Race;
widgetRegistry['m2-outlier'] = M2Outlier;
widgetRegistry['m3-rotate'] = M3Rotate;
widgetRegistry['m4-math'] = M4Math;
widgetRegistry['m5-fuse'] = M5Fuse;
widgetRegistry['m6-flow'] = M6Flow;
widgetRegistry['m6-sites'] = M6Sites;
widgetRegistry['m7-quant'] = M7Quant;
widgetRegistry['m8-pipeline'] = M8Pipeline;
widgetRegistry['m9-compare'] = M9Compare;
widgetRegistry['m9-config'] = M9Config;
widgetRegistry['qr-analogy'] = QrAnalogy;
widgetRegistry['qr-hero-new'] = QrHeroNew;
widgetRegistry['qr-hero-old'] = QrHeroOld;
widgetRegistry['qr-kit'] = QrKit;
