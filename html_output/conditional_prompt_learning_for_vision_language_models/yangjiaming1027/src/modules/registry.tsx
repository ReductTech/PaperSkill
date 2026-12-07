import React from 'react';
import { ExampleSlider } from './exampleSlider';
import { CoCoOpAblation } from './cocoop-ablation';
import { CoCoOpArchitecture } from './cocoop-architecture';
import { CoCoOpCandidates } from './cocoop-candidates';
import { CoCoOpChangeImage } from './cocoop-change-image';
import { CoCoOpCompute } from './cocoop-compute';
import { CoCoOpCosine } from './cocoop-cosine';
import { CoCoOpDiscovery } from './cocoop-discovery';
import { HeroConditional } from './cocoop-hero-conditional';
import { HeroStatic } from './cocoop-hero-static';
import { NotebookScene } from './cocoop-notebook';
import { CoCoOpOffset } from './cocoop-offset';
import { CoCoOpProtocols } from './cocoop-protocols';
import { CoCoOpResults } from './cocoop-results';
import { CoCoOpStatic } from './cocoop-static';
import { CoCoOpTraining } from './cocoop-training';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['example-slider'] = ExampleSlider;
widgetRegistry['cocoop-ablation'] = CoCoOpAblation;
widgetRegistry['cocoop-architecture'] = CoCoOpArchitecture;
widgetRegistry['cocoop-candidates'] = CoCoOpCandidates;
widgetRegistry['cocoop-change-image'] = CoCoOpChangeImage;
widgetRegistry['cocoop-compute'] = CoCoOpCompute;
widgetRegistry['cocoop-cosine'] = CoCoOpCosine;
widgetRegistry['cocoop-discovery'] = CoCoOpDiscovery;
widgetRegistry['cocoop-hero-conditional'] = HeroConditional;
widgetRegistry['cocoop-hero-static'] = HeroStatic;
widgetRegistry['cocoop-kit'] = NotebookScene;
widgetRegistry['cocoop-offset'] = CoCoOpOffset;
widgetRegistry['cocoop-protocols'] = CoCoOpProtocols;
widgetRegistry['cocoop-results'] = CoCoOpResults;
widgetRegistry['cocoop-static'] = CoCoOpStatic;
widgetRegistry['cocoop-training'] = CoCoOpTraining;
