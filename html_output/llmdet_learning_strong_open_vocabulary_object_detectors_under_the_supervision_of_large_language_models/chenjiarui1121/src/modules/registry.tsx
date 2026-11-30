import React from 'react';
import { CoverCompare, P01Ovd, P02Rare, P03Caption } from './ld-pages1';
import { P04Dataset, P05Clean, P06Arch, P07Region, P08Train } from './ld-pages2';
import { P09Lvis, P10Transfer, P11Ablation, P12Quality, P13Lmm, P14Limits, P15Summary } from './ld-pages3';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cover-compare'] = CoverCompare;
widgetRegistry['p01-ovd'] = P01Ovd;
widgetRegistry['p02-rare'] = P02Rare;
widgetRegistry['p03-caption'] = P03Caption;
widgetRegistry['p04-dataset'] = P04Dataset;
widgetRegistry['p05-clean'] = P05Clean;
widgetRegistry['p06-arch'] = P06Arch;
widgetRegistry['p07-region'] = P07Region;
widgetRegistry['p08-train'] = P08Train;
widgetRegistry['p09-lvis'] = P09Lvis;
widgetRegistry['p10-transfer'] = P10Transfer;
widgetRegistry['p11-ablation'] = P11Ablation;
widgetRegistry['p12-quality'] = P12Quality;
widgetRegistry['p13-lmm'] = P13Lmm;
widgetRegistry['p14-limits'] = P14Limits;
widgetRegistry['p15-summary'] = P15Summary;
