import React from 'react';
import { HeroOld, HeroNew } from './heroScenes';
import {
  AnaMeasure,
  AnaCut,
  AnaWrite,
  AnaTrim,
  AnaStitch,
  AnaSew,
  AnaGrade,
  AnaHang,
  AnaTie,
} from './analogies';
import { Ch1Metrics } from './ch1Metrics';
import { TradeoffMatrix } from './tradeoffs';
import { ComparisonTable } from './comparisonTable';
import { EvidencePanel } from './evidencePanel';
import { CaseGallery } from './caseGallery';
import { ChapterIndex } from './chapterIndex';
import { Ch2Interface } from './ch2Interface';
import { Ch3Sample, Ch3Mix } from './ch3Data';
import { Ch3MixLanes } from './ch3MixLanes';
import { Ch3SampleNew } from './ch3Sample';
import { Ch4DimAlign, Ch4Arch } from './ch4Projection';
import { Ch4DimNew } from './ch4DimNew';
import { Ch4ArchNew } from './ch4ArchNew';
import { Ch5TrainingNew } from './ch5TrainingNew';
import { Ch6SequenceNew } from './ch6SequenceNew';
import { Ch7BenchNew } from './ch7BenchNew';
import { Ch8RaceNew } from './ch8RaceNew';
import { Ch1MetricsNew } from './ch1MetricsNew';
import { LimitsTable } from './limitsTable';
import { Ch8Evidence } from './ch8Evidence';
import { Ch5Training } from './ch5Training';
import { Ch6Sequence } from './ch6Sequence';
import { Ch7Judge, Ch7Bench } from './ch7Judge';
import { Ch7JudgeSample } from './ch7JudgeSample';
import { Ch8BagPhoto } from './ch8BagPhoto';
import { Ch6SequenceReal } from './ch6SequenceReal';
import { Ch8Race, Ch8Bag } from './ch8Results';
import { Ch9Quiz, Ch9Map } from './ch9Quiz';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

// Widget registry: maps a `componentId` (referenced from src/data/tutorial.ts) to a
// React component. Every paper-specific canvas widget is registered here.
export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};

widgetRegistry['hero-old'] = HeroOld;
widgetRegistry['hero-new'] = HeroNew;

widgetRegistry['ana-1'] = AnaMeasure;
widgetRegistry['ana-2'] = AnaCut;
widgetRegistry['ana-3'] = AnaWrite;
widgetRegistry['ana-4'] = AnaTrim;
widgetRegistry['ana-5'] = AnaStitch;
widgetRegistry['ana-6'] = AnaSew;
widgetRegistry['ana-7'] = AnaGrade;
widgetRegistry['ana-8'] = AnaHang;
widgetRegistry['ana-9'] = AnaTie;
widgetRegistry['ana-10'] = AnaCut;

widgetRegistry['m1-1'] = Ch1MetricsNew;
widgetRegistry['m2-1'] = Ch2Interface;
widgetRegistry['m3-1'] = Ch3SampleNew;
widgetRegistry['m3-2'] = Ch3MixLanes;
widgetRegistry['m4-1'] = Ch4DimNew;
widgetRegistry['m4-2'] = Ch4ArchNew;
widgetRegistry['m5-1'] = Ch5TrainingNew;
widgetRegistry['m6-1'] = Ch6Sequence;
widgetRegistry['m7-1'] = Ch7JudgeSample;
widgetRegistry['m8-2'] = Ch8BagPhoto;
widgetRegistry['m6-1'] = Ch6SequenceNew;
widgetRegistry['m7-2'] = Ch7BenchNew;
widgetRegistry['m8-1'] = Ch8RaceNew;
widgetRegistry['m9-1'] = Ch9Quiz;
widgetRegistry['m9-2'] = Ch9Map;
widgetRegistry['m11-1'] = TradeoffMatrix;
widgetRegistry['m2-2'] = ComparisonTable;
widgetRegistry['m11-2'] = Ch8Evidence;
widgetRegistry['m8-3'] = LimitsTable;
widgetRegistry['m10-1'] = CaseGallery;
widgetRegistry['m1-2'] = ChapterIndex;
