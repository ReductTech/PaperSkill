import React from 'react';
import { ExampleSlider } from './exampleSlider';
import { FcFrame } from './fc-frame';
import { FcAblation } from './fc-ablation';
import { FcAnchors } from './fc-anchors';
import { FcBoundary } from './fc-boundary';
import { FcCost } from './fc-cost';
import { FcFourStep } from './fc-fourstep';
import { FcLabels } from './fc-labels';
import { FcLoss } from './fc-loss';
import { FcMap } from './fc-map';
import { FcJudgment } from './fc-judgment';
import { FcMetrics } from './fc-metrics';
import { FcNms } from './fc-nms';
import { FcRegress } from './fc-regress';
import { FcShare } from './fc-share';
import { FcStride } from './fc-stride';

import { Ch1Ana } from './ch1-ana';
import { Ch2Ana } from './ch2-ana';
import { Ch3Ana } from './ch3-ana';
import { Ch4Ana } from './ch4-ana';
import { Ch5Ana } from './ch5-ana';
import { Ch6Ana } from './ch6-ana';
import { Ch7Ana } from './ch7-ana';
import { Ch8Ana } from './ch8-ana';
import { Ch9Ana } from './ch9-ana';
import { Ch10Ana } from './ch10-ana';
import { SelfCheck } from './self-check';
import { HeroOld } from './hero-old';
import { HeroNew } from './hero-new';

// 组件登记表：tutorial.ts 里的每个 componentId 都必须在这里登记。
// hero 左右两侧各有一个独立组件（hero-old / hero-new），
// 每章 analogy 各有一个动画组件（chN-ana），正文模块用 fc-* 组件。
export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};

// 正文模块按 1472×622 的设计坐标绘制，统一套上定尺缩放外壳。
function sized(component: React.ComponentType<WidgetProps>, w: number, h: number): React.FC<WidgetProps> {
  const Wrapped: React.FC<WidgetProps> = (props) => (
    <FcFrame w={w} h={h}>
      {React.createElement(component, props)}
    </FcFrame>
  );
  Wrapped.displayName = 'SizedWidget';
  return Wrapped;
}

widgetRegistry['example-slider'] = ExampleSlider;

// 正文互动模块（13 个）
widgetRegistry['fc-cost'] = sized(FcCost, 1472, 622);
widgetRegistry['fc-share'] = sized(FcShare, 1472, 622);
widgetRegistry['fc-stride'] = sized(FcStride, 1472, 780);
widgetRegistry['fc-anchors'] = sized(FcAnchors, 1472, 670);
widgetRegistry['fc-regress'] = sized(FcRegress, 1472, 575);
widgetRegistry['fc-labels'] = sized(FcLabels, 1472, 622);
widgetRegistry['fc-loss'] = sized(FcLoss, 1472, 710);
widgetRegistry['fc-fourstep'] = sized(FcFourStep, 1472, 660);
widgetRegistry['fc-nms'] = sized(FcNms, 1472, 622);
widgetRegistry['fc-metrics'] = sized(FcMetrics, 1472, 622);
widgetRegistry['fc-ablation'] = sized(FcAblation, 1472, 622);
widgetRegistry['fc-boundary'] = sized(FcBoundary, 1472, 700);
widgetRegistry['fc-map'] = sized(FcMap, 1472, 560);
widgetRegistry['fc-judgment'] = sized(FcJudgment, 1472, 560);

// 自测卡（10 章共用，内容按 chapterId + moduleId 取；正常流排版）
widgetRegistry['self-check'] = SelfCheck;

// 章节类比动画（10 个）
widgetRegistry['ch1-ana'] = Ch1Ana;
widgetRegistry['ch2-ana'] = Ch2Ana;
widgetRegistry['ch3-ana'] = Ch3Ana;
widgetRegistry['ch4-ana'] = Ch4Ana;
widgetRegistry['ch5-ana'] = Ch5Ana;
widgetRegistry['ch6-ana'] = Ch6Ana;
widgetRegistry['ch7-ana'] = Ch7Ana;
widgetRegistry['ch8-ana'] = Ch8Ana;
widgetRegistry['ch9-ana'] = Ch9Ana;
widgetRegistry['ch10-ana'] = Ch10Ana;

// 封面左右对比（2 个）
widgetRegistry['hero-old'] = HeroOld;
widgetRegistry['hero-new'] = HeroNew;
