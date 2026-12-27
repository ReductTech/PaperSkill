import React from 'react';
import { YoloArch } from './yolo-arch';
import { YoloClosedShelf } from './yolo-closed-shelf';
import { YoloExpResult } from './yolo-exp-result';
import { YoloExpSetup } from './yolo-exp-setup';
import { YoloGap } from './yolo-gap';
import { YoloHeroNew } from './yolo-hero-new';
import { YoloHeroOld } from './yolo-hero-old';
import { YoloIpool } from './yolo-ipool';
import { YoloKit } from './yolo-kit';
import { YoloLimits } from './yolo-limits';
import { YoloMatch } from './yolo-match';
import { YoloPrompt } from './yolo-prompt';
import { YoloReparam } from './yolo-reparam';
import { YoloRoutes } from './yolo-routes';
import { YoloSmallObj } from './yolo-small-obj';
import { YoloTcsp } from './yolo-tcsp';
import { YoloTradeoff } from './yolo-tradeoff';
import { YoloTwoPaths } from './yolo-two-paths';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['yolo-arch'] = YoloArch;
widgetRegistry['yolo-closed-shelf'] = YoloClosedShelf;
widgetRegistry['yolo-exp-result'] = YoloExpResult;
widgetRegistry['yolo-exp-setup'] = YoloExpSetup;
widgetRegistry['yolo-gap'] = YoloGap;
widgetRegistry['yolo-hero-new'] = YoloHeroNew;
widgetRegistry['yolo-hero-old'] = YoloHeroOld;
widgetRegistry['yolo-ipool'] = YoloIpool;
widgetRegistry['yolo-kit'] = YoloKit;
widgetRegistry['yolo-limits'] = YoloLimits;
widgetRegistry['yolo-match'] = YoloMatch;
widgetRegistry['yolo-prompt'] = YoloPrompt;
widgetRegistry['yolo-reparam'] = YoloReparam;
widgetRegistry['yolo-routes'] = YoloRoutes;
widgetRegistry['yolo-small-obj'] = YoloSmallObj;
widgetRegistry['yolo-tcsp'] = YoloTcsp;
widgetRegistry['yolo-tradeoff'] = YoloTradeoff;
widgetRegistry['yolo-two-paths'] = YoloTwoPaths;
