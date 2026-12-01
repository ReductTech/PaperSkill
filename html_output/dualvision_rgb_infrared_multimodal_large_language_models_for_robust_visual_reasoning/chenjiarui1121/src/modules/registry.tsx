import React from 'react';
import { CoverCompare } from './cover-compare';
import { DvKitLegend } from './dv-kit';
import { S1Tokens } from './s1-tokens';
import { S10Training } from './s10-training';
import { S11ModalityQa } from './s11-modality-qa';
import { S12Agentic } from './s12-agentic';
import { S13Dv500 } from './s13-dv500';
import { S14Chain } from './s14-chain';
import { S15Main } from './s15-main';
import { S16Ablation } from './s16-ablation';
import { S17Limits } from './s17-limits';
import { S2Attention } from './s2-attention';
import { S3Imaging } from './s3-imaging';
import { S4Quiz } from './s4-quiz';
import { S5Modality } from './s5-modality';
import { S6Concat } from './s6-concat';
import { S7Neighborhood } from './s7-neighborhood';
import { S8Xattn } from './s8-xattn';
import { S9Multiscale } from './s9-multiscale';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cover-compare'] = CoverCompare;
widgetRegistry['dv-kit'] = DvKitLegend;
widgetRegistry['s1-tokens'] = S1Tokens;
widgetRegistry['s10-training'] = S10Training;
widgetRegistry['s11-modality-qa'] = S11ModalityQa;
widgetRegistry['s12-agentic'] = S12Agentic;
widgetRegistry['s13-dv500'] = S13Dv500;
widgetRegistry['s14-chain'] = S14Chain;
widgetRegistry['s15-main'] = S15Main;
widgetRegistry['s16-ablation'] = S16Ablation;
widgetRegistry['s17-limits'] = S17Limits;
widgetRegistry['s2-attention'] = S2Attention;
widgetRegistry['s3-imaging'] = S3Imaging;
widgetRegistry['s4-quiz'] = S4Quiz;
widgetRegistry['s5-modality'] = S5Modality;
widgetRegistry['s6-concat'] = S6Concat;
widgetRegistry['s7-neighborhood'] = S7Neighborhood;
widgetRegistry['s8-xattn'] = S8Xattn;
widgetRegistry['s9-multiscale'] = S9Multiscale;
