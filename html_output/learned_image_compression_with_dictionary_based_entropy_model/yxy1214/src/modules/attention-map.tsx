import type { WidgetProps } from './registry';
import { AttentionMapScene } from './dcaScenes';

export function AttentionMapWidget(props: WidgetProps) {
  return <AttentionMapScene moduleId={props.moduleId} />;
}
