import type { WidgetProps } from './registry';
import { RateSpeedScene } from './dcaScenes';

export function RateSpeedWidget(props: WidgetProps) {
  return <RateSpeedScene moduleId={props.moduleId} />;
}
