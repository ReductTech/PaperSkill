import React from 'react';
import { AlphaTradeoffLab } from './alpha-tradeoff-lab';
import { BackboneTransferLab } from './backbone-transfer-lab';
import { BranchArchitectureLab } from './branch-architecture-lab';
import { CompatibilityFrontierLab } from './compatibility-frontier-lab';
import { CompatibilityLab } from './compatibility-lab';
import { PianoCoverNew } from './cover-new';
import { PianoCoverOld } from './cover-old';
import { DataIncrementalLab } from './data-incremental-lab';
import { DataIncrementalLabV2 } from './data-incremental-lab-v2';
import { DeploymentBalanceLab } from './deployment-balance-lab';
import { EntropyBudgetLab } from './entropy-budget-lab';
import { EntropyLockLab } from './entropy-lock-lab';
import { PaperRoadmapLab } from './paper-roadmap-lab';
import { RateIncrementalLab } from './rate-incremental-lab';
import { ReplayAblationLab } from './replay-ablation-lab';
import { ReplayBudgetLab } from './replay-budget-lab';
import { ReplayLoopLab } from './replay-loop-lab';
import { UpdateScopeLab } from './update-scope-lab';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['alpha-tradeoff-lab'] = AlphaTradeoffLab;
widgetRegistry['backbone-transfer-lab'] = BackboneTransferLab;
widgetRegistry['branch-architecture-lab'] = BranchArchitectureLab;
widgetRegistry['compatibility-frontier-lab'] = CompatibilityFrontierLab;
widgetRegistry['compatibility-lab'] = CompatibilityLab;
widgetRegistry['cover-new'] = PianoCoverNew;
widgetRegistry['cover-old'] = PianoCoverOld;
widgetRegistry['data-incremental-lab'] = DataIncrementalLab;
widgetRegistry['data-incremental-lab-v2'] = DataIncrementalLabV2;
widgetRegistry['deployment-balance-lab'] = DeploymentBalanceLab;
widgetRegistry['entropy-budget-lab'] = EntropyBudgetLab;
widgetRegistry['entropy-lock-lab'] = EntropyLockLab;
widgetRegistry['paper-roadmap-lab'] = PaperRoadmapLab;
widgetRegistry['rate-incremental-lab'] = RateIncrementalLab;
widgetRegistry['replay-ablation-lab'] = ReplayAblationLab;
widgetRegistry['replay-budget-lab'] = ReplayBudgetLab;
widgetRegistry['replay-loop-lab'] = ReplayLoopLab;
widgetRegistry['update-scope-lab'] = UpdateScopeLab;
