import React from 'react';
import { PcDesiderata } from './pc-c1-desiderata';
import { PcSingleBook } from './pc-c1-single-book';
import { PcAdaptors } from './pc-c2-adaptors';
import { PcTwoBooks } from './pc-c2-two-books';
import { PcDistill } from './pc-c3-distill';
import { PcFisher } from './pc-c3-fisher';
import { PcGamma } from './pc-c4-gamma';
import { PcOnline } from './pc-c4-online';
import { PcAtari } from './pc-c5-atari';
import { PcOmniglot } from './pc-c5-omniglot';
import { PcChoose } from './pc-c6-choose';
import { PcCover } from './pc-cover';
import { PCKit } from './pc-kit';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['pc-c1-desiderata'] = PcDesiderata;
widgetRegistry['pc-c1-single-book'] = PcSingleBook;
widgetRegistry['pc-c2-adaptors'] = PcAdaptors;
widgetRegistry['pc-c2-two-books'] = PcTwoBooks;
widgetRegistry['pc-c3-distill'] = PcDistill;
widgetRegistry['pc-c3-fisher'] = PcFisher;
widgetRegistry['pc-c4-gamma'] = PcGamma;
widgetRegistry['pc-c4-online'] = PcOnline;
widgetRegistry['pc-c5-atari'] = PcAtari;
widgetRegistry['pc-c5-omniglot'] = PcOmniglot;
widgetRegistry['pc-c6-choose'] = PcChoose;
widgetRegistry['pc-cover'] = PcCover;
widgetRegistry['pc-kit'] = PCKit;
