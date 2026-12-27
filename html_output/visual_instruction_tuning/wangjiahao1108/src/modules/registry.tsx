import React from 'react';
import { V2CoverNew } from './v2-cover-new';
import { V2CoverOld } from './v2-cover-old';
import { V2Defect } from './v2-s02-defect';
import { V2Bridge } from './v2-s03-bridge';
import { V2Align } from './v2-s04-align';
import { V2Data } from './v2-s05-data';
import { V2Stage1 } from './v2-s06-stage1';
import { V2Stage2 } from './v2-s07-stage2';
import { V2Loss } from './v2-s08-loss';
import { V2AblateData } from './v2-s09-ablate-data';
import { V2AblateDesign } from './v2-s10-ablate-design';
import { V2Limits } from './v2-s11-limits';
import { V2Summary } from './v2-s12-summary';

export interface WidgetProps {
  chapterId: string;
  moduleId: string;
}

export const widgetRegistry: Record<string, React.FC<WidgetProps>> = {};
widgetRegistry['v2-cover-new'] = V2CoverNew;
widgetRegistry['v2-cover-old'] = V2CoverOld;
widgetRegistry['v2-s02-defect'] = V2Defect;
widgetRegistry['v2-s03-bridge'] = V2Bridge;
widgetRegistry['v2-s04-align'] = V2Align;
widgetRegistry['v2-s05-data'] = V2Data;
widgetRegistry['v2-s06-stage1'] = V2Stage1;
widgetRegistry['v2-s07-stage2'] = V2Stage2;
widgetRegistry['v2-s08-loss'] = V2Loss;
widgetRegistry['v2-s09-ablate-data'] = V2AblateData;
widgetRegistry['v2-s10-ablate-design'] = V2AblateDesign;
widgetRegistry['v2-s11-limits'] = V2Limits;
widgetRegistry['v2-s12-summary'] = V2Summary;
