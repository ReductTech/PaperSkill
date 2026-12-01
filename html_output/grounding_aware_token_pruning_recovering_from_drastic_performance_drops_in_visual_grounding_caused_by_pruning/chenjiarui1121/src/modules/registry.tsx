import React from 'react';
import { CoverCompare } from './cover-compare';
import { GapDataNote } from './gap-data';
import { GapKitLegend } from './gap-kit';
import { S1Rec } from './s1-rec';
import { S10Impl } from './s10-impl';
import { S11Models } from './s11-models';
import { S12Methods } from './s12-methods';
import { S13Boundary } from './s13-boundary';
import { S14Summary } from './s14-summary';
import { S2Tokens } from './s2-tokens';
import { S2bIds } from './s2b-ids';
import { S3Prune } from './s3-prune';
import { S4Collapse } from './s4-collapse';
import { S5Renumber } from './s5-renumber';
import { S6Rope } from './s6-rope';
import { S7Probe } from './s7-probe';
import { S8Isolate } from './s8-isolate';
import { S8bMatrix } from './s8b-matrix';
import { S9Gap } from './s9-gap';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cover-compare'] = CoverCompare;
widgetRegistry['gap-data'] = GapDataNote;
widgetRegistry['gap-kit'] = GapKitLegend;
widgetRegistry['s1-rec'] = S1Rec;
widgetRegistry['s10-impl'] = S10Impl;
widgetRegistry['s11-models'] = S11Models;
widgetRegistry['s12-methods'] = S12Methods;
widgetRegistry['s13-boundary'] = S13Boundary;
widgetRegistry['s14-summary'] = S14Summary;
widgetRegistry['s2-tokens'] = S2Tokens;
widgetRegistry['s2b-ids'] = S2bIds;
widgetRegistry['s3-prune'] = S3Prune;
widgetRegistry['s4-collapse'] = S4Collapse;
widgetRegistry['s5-renumber'] = S5Renumber;
widgetRegistry['s6-rope'] = S6Rope;
widgetRegistry['s7-probe'] = S7Probe;
widgetRegistry['s8-isolate'] = S8Isolate;
widgetRegistry['s8b-matrix'] = S8bMatrix;
widgetRegistry['s9-gap'] = S9Gap;
