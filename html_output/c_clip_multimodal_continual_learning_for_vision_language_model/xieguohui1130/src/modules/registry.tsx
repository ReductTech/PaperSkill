import React from 'react';
import { AblationLrScene } from './cclip-ablation-lr';
import { BenchmarkGapScene } from './cclip-benchmark-gap';
import { BenchmarkResultsScene } from './cclip-benchmark-results';
import { CkcProjectorScene } from './cclip-ckc-projector';
import { ClGenealogyScene } from './cclip-cl-genealogy';
import { CoverNewMethod } from './cclip-cover-new';
import { CoverOldMethod } from './cclip-cover-old';
import { CriticalLimitsScene } from './cclip-critical-limits';
import { LoraIntegrationScene } from './cclip-lora-integration';
import { LossConflictScene } from './cclip-loss-conflict';
import { ProblemForgettingScene } from './cclip-problem-forgetting';
import { TakeawayJudgmentScene } from './cclip-takeaway-judgment';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['cclip-ablation-lr'] = AblationLrScene;
widgetRegistry['cclip-benchmark-gap'] = BenchmarkGapScene;
widgetRegistry['cclip-benchmark-results'] = BenchmarkResultsScene;
widgetRegistry['cclip-ckc-projector'] = CkcProjectorScene;
widgetRegistry['cclip-cl-genealogy'] = ClGenealogyScene;
widgetRegistry['cclip-cover-new'] = CoverNewMethod;
widgetRegistry['cclip-cover-old'] = CoverOldMethod;
widgetRegistry['cclip-critical-limits'] = CriticalLimitsScene;
widgetRegistry['cclip-lora-integration'] = LoraIntegrationScene;
widgetRegistry['cclip-loss-conflict'] = LossConflictScene;
widgetRegistry['cclip-problem-forgetting'] = ProblemForgettingScene;
widgetRegistry['cclip-takeaway-judgment'] = TakeawayJudgmentScene;
