import React from 'react';
import { HeroOrchard } from './hero-orchard';
import { OrchardKit } from './orchard-kit';
import { S1Fixed } from './s1-fixed';
import { S2Leak } from './s2-leak';
import { S3Rank } from './s3-rank';
import { S4Null } from './s4-null';
import { S5Pacing } from './s5-pacing';
import { S6Loop } from './s6-loop';
import { S7Results } from './s7-results';
import { S8Boundary } from './s8-boundary';
import { S9Decade } from './s9-decade';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['hero-orchard'] = HeroOrchard;
widgetRegistry['orchard-kit'] = OrchardKit;
widgetRegistry['s1-fixed'] = S1Fixed;
widgetRegistry['s2-leak'] = S2Leak;
widgetRegistry['s3-rank'] = S3Rank;
widgetRegistry['s4-null'] = S4Null;
widgetRegistry['s5-pacing'] = S5Pacing;
widgetRegistry['s6-loop'] = S6Loop;
widgetRegistry['s7-results'] = S7Results;
widgetRegistry['s8-boundary'] = S8Boundary;
widgetRegistry['s9-decade'] = S9Decade;
