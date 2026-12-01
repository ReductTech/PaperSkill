import React from 'react';
import { CoverCompare, G01Ways, G02Digits, G03Grid, G04Formats } from './gk-pages1';
import { G05Greedy, G06Offset, G07Refine, G08Regions } from './gk-pages2';
import { G09Rl, G10Res, G11Rec, G12Resolution, G13Drive, G14Summary } from './gk-pages3';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cover-compare'] = CoverCompare;
widgetRegistry['g01-ways'] = G01Ways;
widgetRegistry['g02-digits'] = G02Digits;
widgetRegistry['g03-grid'] = G03Grid;
widgetRegistry['g04-formats'] = G04Formats;
widgetRegistry['g05-greedy'] = G05Greedy;
widgetRegistry['g06-offset'] = G06Offset;
widgetRegistry['g07-refine'] = G07Refine;
widgetRegistry['g08-regions'] = G08Regions;
widgetRegistry['g09-rl'] = G09Rl;
widgetRegistry['g10-res'] = G10Res;
widgetRegistry['g11-rec'] = G11Rec;
widgetRegistry['g12-resolution'] = G12Resolution;
widgetRegistry['g13-drive'] = G13Drive;
widgetRegistry['g14-summary'] = G14Summary;
