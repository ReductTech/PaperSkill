import React from 'react';
import { Baseline } from './baseline';
import { Collapse } from './collapse';
import { Decoding } from './decode';
import { Deploy } from './deploy';
import { Detour } from './detour';
import { Encoding } from './encode';
import { Crossing } from './fork';
import { Joint } from './joint';
import { Adversary } from './judge';
import { Memory } from './memory';
import { Oracle } from './oracle';
import { Overview } from './overview';
import { Pooling } from './pool';
import { Recap } from './recap';
import { Results } from './results';
import { Sampling } from './sample';
import { Street } from './street';
import { Tradeoff } from './trade';
import { Variety } from './variety';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['baseline'] = Baseline;
widgetRegistry['collapse'] = Collapse;
widgetRegistry['decode'] = Decoding;
widgetRegistry['deploy'] = Deploy;
widgetRegistry['detour'] = Detour;
widgetRegistry['encode'] = Encoding;
widgetRegistry['fork'] = Crossing;
widgetRegistry['joint'] = Joint;
widgetRegistry['judge'] = Adversary;
widgetRegistry['memory'] = Memory;
widgetRegistry['oracle'] = Oracle;
widgetRegistry['overview'] = Overview;
widgetRegistry['pool'] = Pooling;
widgetRegistry['recap'] = Recap;
widgetRegistry['results'] = Results;
widgetRegistry['sample'] = Sampling;
widgetRegistry['street'] = Street;
widgetRegistry['trade'] = Tradeoff;
widgetRegistry['variety'] = Variety;
