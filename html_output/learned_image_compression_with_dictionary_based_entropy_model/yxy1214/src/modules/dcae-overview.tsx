import type { WidgetProps } from './registry';
import { DcaOverviewScene } from './dcaScenes';

export function DcaOverviewWidget(props: WidgetProps) {
  return <DcaOverviewScene moduleId={props.moduleId} />;
}
