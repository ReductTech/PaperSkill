import React from 'react';
import { Ch1Fail } from './ch1-fail';
import { Ch1Steps } from './ch1-steps';
import { Ch2Loss } from './ch2-loss';
import { Ch2Weight } from './ch2-weight';
import { Ch3Arch } from './ch3-arch';
import { Ch3Residual } from './ch3-residual';
import { Ch4Band } from './ch4-band';
import { Ch4Gate } from './ch4-gate';
import { Ch5Ablation } from './ch5-ablation';
import { Ch5Speed } from './ch5-speed';
import { Ch6Boundary } from './ch6-boundary';
import { FdCover } from './fd-cover';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['ch1-fail'] = Ch1Fail;
widgetRegistry['ch1-steps'] = Ch1Steps;
widgetRegistry['ch2-loss'] = Ch2Loss;
widgetRegistry['ch2-weight'] = Ch2Weight;
widgetRegistry['ch3-arch'] = Ch3Arch;
widgetRegistry['ch3-residual'] = Ch3Residual;
widgetRegistry['ch4-band'] = Ch4Band;
widgetRegistry['ch4-gate'] = Ch4Gate;
widgetRegistry['ch5-ablation'] = Ch5Ablation;
widgetRegistry['ch5-speed'] = Ch5Speed;
widgetRegistry['ch6-boundary'] = Ch6Boundary;
widgetRegistry['fd-cover'] = FdCover;
