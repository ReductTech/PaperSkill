import React from 'react';
import { SortBirth } from './sort-birth';
import { SortCover } from './sort-cover';
import { SortDeath } from './sort-death';
import { SortDetector } from './sort-detector';
import { SortHungarian } from './sort-hungarian';
import { SortIou } from './sort-iou';
import { SortLimits } from './sort-limits';
import { SortPipeline } from './sort-pipeline';
import { SortPredict } from './sort-predict';
import { SortProblem } from './sort-problem';
import { SortResults } from './sort-results';
import { SortState } from './sort-state';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['sort-birth'] = SortBirth;
widgetRegistry['sort-cover'] = SortCover;
widgetRegistry['sort-death'] = SortDeath;
widgetRegistry['sort-detector'] = SortDetector;
widgetRegistry['sort-hungarian'] = SortHungarian;
widgetRegistry['sort-iou'] = SortIou;
widgetRegistry['sort-limits'] = SortLimits;
widgetRegistry['sort-pipeline'] = SortPipeline;
widgetRegistry['sort-predict'] = SortPredict;
widgetRegistry['sort-problem'] = SortProblem;
widgetRegistry['sort-results'] = SortResults;
widgetRegistry['sort-state'] = SortState;
