import React from 'react';
import { InfloraProposition } from './inflora-ch1-proposition';
import { InfloraIntersection } from './inflora-ch2-intersection';
import { InfloraProjectionSVD } from './inflora-ch3-projection-svd';
import { InfloraTraining } from './inflora-ch4-training';
import { InfloraResults } from './inflora-ch5-results';
import { InfloraAblation } from './inflora-ch6-ablation';
import { InfloraBoundary } from './inflora-ch7-boundary';
import { InfloraCoverNew } from './inflora-cover-new';
import { InfloraCoverOld } from './inflora-cover-old';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['inflora-ch1-proposition'] = InfloraProposition;
widgetRegistry['inflora-ch2-intersection'] = InfloraIntersection;
widgetRegistry['inflora-ch3-projection-svd'] = InfloraProjectionSVD;
widgetRegistry['inflora-ch4-training'] = InfloraTraining;
widgetRegistry['inflora-ch5-results'] = InfloraResults;
widgetRegistry['inflora-ch6-ablation'] = InfloraAblation;
widgetRegistry['inflora-ch7-boundary'] = InfloraBoundary;
widgetRegistry['inflora-cover-new'] = InfloraCoverNew;
widgetRegistry['inflora-cover-old'] = InfloraCoverOld;
