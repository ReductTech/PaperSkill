import React from 'react';
import { CoverTiles } from './cover-tiles';
import { S02Receptive } from './s02-receptive';
import { S03PatchEmbed } from './s03-patch-embed';
import { S04ClassToken } from './s04-class-token';
import { S05PosEmbed } from './s05-pos-embed';
import { S06Encoder } from './s06-encoder';
import { S07AttentionInspect } from './s07-attention-inspect';
import { S08Resolution } from './s08-resolution';
import { S09Hybrid } from './s09-hybrid';
import { S10DataScale } from './s10-data-scale';
import { S11ComputeCurve } from './s11-compute-curve';
import { S12Results } from './s12-results';
import { S13Choose } from './s13-choose';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cover-tiles'] = CoverTiles;
widgetRegistry['s02-receptive'] = S02Receptive;
widgetRegistry['s03-patch-embed'] = S03PatchEmbed;
widgetRegistry['s04-class-token'] = S04ClassToken;
widgetRegistry['s05-pos-embed'] = S05PosEmbed;
widgetRegistry['s06-encoder'] = S06Encoder;
widgetRegistry['s07-attention-inspect'] = S07AttentionInspect;
widgetRegistry['s08-resolution'] = S08Resolution;
widgetRegistry['s09-hybrid'] = S09Hybrid;
widgetRegistry['s10-data-scale'] = S10DataScale;
widgetRegistry['s11-compute-curve'] = S11ComputeCurve;
widgetRegistry['s12-results'] = S12Results;
widgetRegistry['s13-choose'] = S13Choose;
