import type { WidgetProps } from './registry';
import { PlugAndPlayScene } from './dcaScenes';

export function PlugAndPlayWidget(props: WidgetProps) {
  return <PlugAndPlayScene moduleId={props.moduleId} />;
}
