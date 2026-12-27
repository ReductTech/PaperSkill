import React from 'react';
import { GuideAdversarial } from './guide-adversarial';
import { GuideMap } from './guide-map';
import { GuidePurpose } from './guide-purpose';
import { GuideQa } from './guide-qa';
import { GuideRoutes } from './guide-routes';
import { GuideShadowPose } from './guide-shadow-pose';
import { GuideTask } from './guide-task';
import { GuideThink } from './guide-think';
import { RotaBoundary } from './rota-boundary';
import { RotaDirectionSense } from './rota-direction-sense';
import { RotaHeroLife } from './rota-hero-life';
import { RotaHeroMethod } from './rota-hero-method';
import { RotaKit } from './rota-kit';
import { RotaPureRotation } from './rota-pure-rotation';
import { RotaStaticVsLoop } from './rota-static-vs-loop';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['guide-adversarial'] = GuideAdversarial;
widgetRegistry['guide-map'] = GuideMap;
widgetRegistry['guide-purpose'] = GuidePurpose;
widgetRegistry['guide-qa'] = GuideQa;
widgetRegistry['guide-routes'] = GuideRoutes;
widgetRegistry['guide-shadow-pose'] = GuideShadowPose;
widgetRegistry['guide-task'] = GuideTask;
widgetRegistry['guide-think'] = GuideThink;
widgetRegistry['rota-boundary'] = RotaBoundary;
widgetRegistry['rota-direction-sense'] = RotaDirectionSense;
widgetRegistry['rota-hero-life'] = RotaHeroLife;
widgetRegistry['rota-hero-method'] = RotaHeroMethod;
widgetRegistry['rota-kit'] = RotaKit;
widgetRegistry['rota-pure-rotation'] = RotaPureRotation;
widgetRegistry['rota-static-vs-loop'] = RotaStaticVsLoop;
