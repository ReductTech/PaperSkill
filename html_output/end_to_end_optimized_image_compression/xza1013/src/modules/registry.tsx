import React from 'react';
import { ExampleSlider } from './exampleSlider';
import { BudgetTradeoff } from './budget-tradeoff';
import { CABACStepper } from './cabac-stepper';
import { Figure5Metrics } from './figure5-metrics';
import { GDNArchitecture } from './gdn-architecture';
import { LossMap } from './loss-map';
import { MarginalEntropy } from './marginal-entropy';
import { QuantizationSteps } from './quantization-steps';
import { RateDistortion } from './rate-distortion';
import { RepresentationMap } from './representation-map';
import { SameRateCompare } from './same-rate-compare';
import { TransformCompare } from './transform-compare';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['example-slider'] = ExampleSlider;
widgetRegistry['budget-tradeoff'] = BudgetTradeoff;
widgetRegistry['cabac-stepper'] = CABACStepper;
widgetRegistry['figure5-metrics'] = Figure5Metrics;
widgetRegistry['gdn-architecture'] = GDNArchitecture;
widgetRegistry['loss-map'] = LossMap;
widgetRegistry['marginal-entropy'] = MarginalEntropy;
widgetRegistry['quantization-steps'] = QuantizationSteps;
widgetRegistry['rate-distortion'] = RateDistortion;
widgetRegistry['representation-map'] = RepresentationMap;
widgetRegistry['same-rate-compare'] = SameRateCompare;
widgetRegistry['transform-compare'] = TransformCompare;
