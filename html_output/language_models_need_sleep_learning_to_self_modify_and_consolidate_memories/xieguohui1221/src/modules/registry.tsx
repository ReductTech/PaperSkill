import React from 'react';
import { CmsFrequencySpectrum } from './cms-frequency-spectrum';
import { ComputeConsolidateUpdate } from './compute-consolidate-update';
import { ConsolidationBlueprint } from './consolidation-blueprint';
import { ContinualLongContextBench } from './continual-long-context-bench';
import { CriticalPerspectiveOpsd } from './critical-perspective-opsd';
import { DreamingRandomExpert } from './dreaming-random-expert';
import { EfficiencyAndCapacityLab } from './efficiency-and-capacity-lab';
import { GradientDreamFilter } from './gradient-dream-filter';
import { KnowledgeAndArcBench } from './knowledge-and-arc-bench';
import { KnowledgeSeedingLab } from './knowledge-seeding-lab';
import { MathReasoningBench } from './math-reasoning-bench';
import { SleepCover } from './sleep-cover';
import { WakeSleepAmnesia } from './wake-sleep-amnesia';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cms-frequency-spectrum'] = CmsFrequencySpectrum;
widgetRegistry['compute-consolidate-update'] = ComputeConsolidateUpdate;
widgetRegistry['consolidation-blueprint'] = ConsolidationBlueprint;
widgetRegistry['continual-long-context-bench'] = ContinualLongContextBench;
widgetRegistry['critical-perspective-opsd'] = CriticalPerspectiveOpsd;
widgetRegistry['dreaming-random-expert'] = DreamingRandomExpert;
widgetRegistry['efficiency-and-capacity-lab'] = EfficiencyAndCapacityLab;
widgetRegistry['gradient-dream-filter'] = GradientDreamFilter;
widgetRegistry['knowledge-and-arc-bench'] = KnowledgeAndArcBench;
widgetRegistry['knowledge-seeding-lab'] = KnowledgeSeedingLab;
widgetRegistry['math-reasoning-bench'] = MathReasoningBench;
widgetRegistry['sleep-cover'] = SleepCover;
widgetRegistry['wake-sleep-amnesia'] = WakeSleepAmnesia;
