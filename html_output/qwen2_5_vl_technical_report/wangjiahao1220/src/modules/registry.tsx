import React from 'react';
import { QwKit } from './qw-kit';
import { QwHeroOld } from './qw-hero-old';
import { QwHeroNew } from './qw-hero-new';
import { QwShrink } from './qw-shrink';
import { QwNative } from './qw-native';
import { QwWindow } from './qw-window';
import { QwAbsPix } from './qw-abspix';
import { QwGroundFmt } from './qw-groundfmt';
import { QwVideo } from './qw-video';
import { QwMrope } from './qw-mrope';
import { QwStages } from './qw-stages';
import { QwOcr } from './qw-ocr';
import { QwLimits } from './qw-limits';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {
  'qw-kit': QwKit,
  'qw-hero-old': QwHeroOld,
  'qw-hero-new': QwHeroNew,
  'qw-shrink': QwShrink,
  'qw-native': QwNative,
  'qw-window': QwWindow,
  'qw-abspix': QwAbsPix,
  'qw-groundfmt': QwGroundFmt,
  'qw-video': QwVideo,
  'qw-mrope': QwMrope,
  'qw-stages': QwStages,
  'qw-ocr': QwOcr,
  'qw-limits': QwLimits,
};
