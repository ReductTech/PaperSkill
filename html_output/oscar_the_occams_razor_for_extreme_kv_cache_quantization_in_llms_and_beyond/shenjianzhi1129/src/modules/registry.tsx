import React from 'react';
import { ExampleSlider } from './exampleSlider';
import { KvAnalogy } from './kv-analogy';
import { KvHeroNew } from './kv-hero-new';
import { KvHeroOld } from './kv-hero-old';
import { KvKit } from './kv-kit';
import { M1Pot } from './m1-pot';
import { M10Race } from './m10-race';
import { M2Tni } from './m2-tni';
import { M3Order } from './m3-order';
import { M4Artifact } from './m4-artifact';
import { M4Drag } from './m4-drag';
import { M5Rotate } from './m5-rotate';
import { M6Scale } from './m6-scale';
import { M7Kernel } from './m7-kernel';
import { M8Pipeline } from './m8-pipeline';
import { M9Compare } from './m9-compare';
import { M9Config } from './m9-config';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['example-slider'] = ExampleSlider;
widgetRegistry['kv-analogy'] = KvAnalogy;
widgetRegistry['kv-hero-new'] = KvHeroNew;
widgetRegistry['kv-hero-old'] = KvHeroOld;
widgetRegistry['kv-kit'] = KvKit;
widgetRegistry['m1-pot'] = M1Pot;
widgetRegistry['m10-race'] = M10Race;
widgetRegistry['m2-tni'] = M2Tni;
widgetRegistry['m3-order'] = M3Order;
widgetRegistry['m4-artifact'] = M4Artifact;
widgetRegistry['m4-drag'] = M4Drag;
widgetRegistry['m5-rotate'] = M5Rotate;
widgetRegistry['m6-scale'] = M6Scale;
widgetRegistry['m7-kernel'] = M7Kernel;
widgetRegistry['m8-pipeline'] = M8Pipeline;
widgetRegistry['m9-compare'] = M9Compare;
widgetRegistry['m9-config'] = M9Config;
