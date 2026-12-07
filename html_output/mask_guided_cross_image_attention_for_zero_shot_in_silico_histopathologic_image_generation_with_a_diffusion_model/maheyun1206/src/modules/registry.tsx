import React from 'react';
import { CiAblation } from './ci-ablation';
import { CiAdain } from './ci-adain';
import { CiAlternate } from './ci-alternate';
import { CiBoundary } from './ci-boundary';
import { CiClasses } from './ci-classes';
import { CiData } from './ci-data';
import { CiExpert } from './ci-expert';
import { CiGap } from './ci-gap';
import { CiGuidance } from './ci-guidance';
import { CiIo } from './ci-io';
import { CiQkv } from './ci-qkv';
import { CiResults } from './ci-results';
import { HeroCiBaseline } from './hero-ci-baseline';
import { HeroCiMasked } from './hero-ci-masked';
import { StencilPrintKit } from './stencil-print-kit';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['ci-ablation'] = CiAblation;
widgetRegistry['ci-adain'] = CiAdain;
widgetRegistry['ci-alternate'] = CiAlternate;
widgetRegistry['ci-boundary'] = CiBoundary;
widgetRegistry['ci-classes'] = CiClasses;
widgetRegistry['ci-data'] = CiData;
widgetRegistry['ci-expert'] = CiExpert;
widgetRegistry['ci-gap'] = CiGap;
widgetRegistry['ci-guidance'] = CiGuidance;
widgetRegistry['ci-io'] = CiIo;
widgetRegistry['ci-qkv'] = CiQkv;
widgetRegistry['ci-results'] = CiResults;
widgetRegistry['hero-ci-baseline'] = HeroCiBaseline;
widgetRegistry['hero-ci-masked'] = HeroCiMasked;
widgetRegistry['stencil-print-kit'] = StencilPrintKit;
