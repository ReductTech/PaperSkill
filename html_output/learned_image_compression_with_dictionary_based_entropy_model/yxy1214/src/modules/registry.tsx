import React from 'react';
import { ArchitectureWorkbenchWidget } from './architecture-workbench';
import { AttentionMapWidget } from './attention-map';
import { CompressionRoadmapWidget } from './compression-roadmap';
import { ContextLimitWidget } from './context-limit';
import { DcaCoverWidget } from './dca-cover';
import { DcaOverviewWidget } from './dcae-overview';
import { DeploymentDecisionWidget } from './deployment-decision';
import { DictionaryAttentionWidget } from './dictionary-attention';
import { DictionaryPriorMapWidget } from './dictionary-prior-map';
import { DictionarySizeTokenWidget } from './dictionary-size-token';
import { DomainBoundaryWidget } from './domain-boundary';
import { FormulaWalkthroughWidget } from './formula-walkthrough';
import { ModuleAblationWidget } from './module-ablation';
import { MultiscaleTextureWidget } from './multiscale-texture';
import { PipelineLabWidget } from './pipeline-lab';
import { PlugAndPlayWidget } from './plug-and-play';
import { RateLengthWidget } from './rate-length';
import { RateSpeedWidget } from './rate-speed';
import { SliceAutoregressionWidget } from './slice-autoregression';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['architecture-workbench'] = ArchitectureWorkbenchWidget;
widgetRegistry['attention-map'] = AttentionMapWidget;
widgetRegistry['compression-roadmap'] = CompressionRoadmapWidget;
widgetRegistry['context-limit'] = ContextLimitWidget;
widgetRegistry['dca-cover'] = DcaCoverWidget;
widgetRegistry['dcae-overview'] = DcaOverviewWidget;
widgetRegistry['deployment-decision'] = DeploymentDecisionWidget;
widgetRegistry['dictionary-attention'] = DictionaryAttentionWidget;
widgetRegistry['dictionary-prior-map'] = DictionaryPriorMapWidget;
widgetRegistry['dictionary-size-token'] = DictionarySizeTokenWidget;
widgetRegistry['domain-boundary'] = DomainBoundaryWidget;
widgetRegistry['formula-walkthrough'] = FormulaWalkthroughWidget;
widgetRegistry['module-ablation'] = ModuleAblationWidget;
widgetRegistry['multiscale-texture'] = MultiscaleTextureWidget;
widgetRegistry['pipeline-lab'] = PipelineLabWidget;
widgetRegistry['plug-and-play'] = PlugAndPlayWidget;
widgetRegistry['rate-length'] = RateLengthWidget;
widgetRegistry['rate-speed'] = RateSpeedWidget;
widgetRegistry['slice-autoregression'] = SliceAutoregressionWidget;
