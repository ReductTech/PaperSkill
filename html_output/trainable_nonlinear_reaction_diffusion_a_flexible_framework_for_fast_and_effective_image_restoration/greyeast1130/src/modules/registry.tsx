import React from 'react';
import { ExampleSlider } from './exampleSlider';
import { ClayScene } from './clay-scene';
import { DenoisingSteps } from './denoising-steps';
import { DirectionalStencil } from './directional-stencil';
import { EvidenceReview } from './evidence-review';
import { HeroNew } from './hero-new';
import { HeroOld } from './hero-old';
import { ImprovementExperiment } from './improvement-experiment';
import { InfluenceCurve } from './influence-curve';
import { ObservationAnchor } from './observation-anchor';
import { RawProtocol } from './raw-protocol';
import { RelatedWork } from './related-work';
import { ResultRace } from './result-race';
import { StageAblation } from './stage-ablation';
import { StageArchitecture } from './stage-architecture';
import { StageUpdate } from './stage-update';
import { TaskConstraint } from './task-constraint';
import { TrainingObjectives } from './training-objectives';
import { UniformSmoothing } from './uniform-smoothing';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['example-slider'] = ExampleSlider;
widgetRegistry['clay-scene'] = ClayScene;
widgetRegistry['denoising-steps'] = DenoisingSteps;
widgetRegistry['directional-stencil'] = DirectionalStencil;
widgetRegistry['evidence-review'] = EvidenceReview;
widgetRegistry['hero-new'] = HeroNew;
widgetRegistry['hero-old'] = HeroOld;
widgetRegistry['improvement-experiment'] = ImprovementExperiment;
widgetRegistry['influence-curve'] = InfluenceCurve;
widgetRegistry['observation-anchor'] = ObservationAnchor;
widgetRegistry['raw-protocol'] = RawProtocol;
widgetRegistry['related-work'] = RelatedWork;
widgetRegistry['result-race'] = ResultRace;
widgetRegistry['stage-ablation'] = StageAblation;
widgetRegistry['stage-architecture'] = StageArchitecture;
widgetRegistry['stage-update'] = StageUpdate;
widgetRegistry['task-constraint'] = TaskConstraint;
widgetRegistry['training-objectives'] = TrainingObjectives;
widgetRegistry['uniform-smoothing'] = UniformSmoothing;
