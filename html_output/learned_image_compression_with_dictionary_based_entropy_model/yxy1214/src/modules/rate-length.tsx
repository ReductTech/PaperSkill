import type { WidgetProps } from './registry';
import { RateLengthScene } from './dcaScenes';

export function RateLengthWidget(props: WidgetProps) {
  return <RateLengthScene moduleId={props.moduleId} />;
}
