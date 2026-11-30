import React from 'react';
import { Ch1Aux } from './ch1-aux';
import { Ch1Cost } from './ch1-cost';
import { Ch2Adv } from './ch2-adv';
import { Ch2Axis } from './ch2-axis';
import { Ch2Velocity } from './ch2-velocity';
import { Ch3Mix } from './ch3-mix';
import { Ch3Rectify } from './ch3-rectify';
import { Ch3Steps } from './ch3-steps';
import { Ch4Sana } from './ch4-sana';
import { Ch4Scale } from './ch4-scale';
import { Ch4Visual } from './ch4-visual';
import { Ch5Diversity } from './ch5-diversity';
import { Ch5Limits } from './ch5-limits';
import { TfCover } from './tf-cover';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['ch1-aux'] = Ch1Aux;
widgetRegistry['ch1-cost'] = Ch1Cost;
widgetRegistry['ch2-adv'] = Ch2Adv;
widgetRegistry['ch2-axis'] = Ch2Axis;
widgetRegistry['ch2-velocity'] = Ch2Velocity;
widgetRegistry['ch3-mix'] = Ch3Mix;
widgetRegistry['ch3-rectify'] = Ch3Rectify;
widgetRegistry['ch3-steps'] = Ch3Steps;
widgetRegistry['ch4-sana'] = Ch4Sana;
widgetRegistry['ch4-scale'] = Ch4Scale;
widgetRegistry['ch4-visual'] = Ch4Visual;
widgetRegistry['ch5-diversity'] = Ch5Diversity;
widgetRegistry['ch5-limits'] = Ch5Limits;
widgetRegistry['tf-cover'] = TfCover;
