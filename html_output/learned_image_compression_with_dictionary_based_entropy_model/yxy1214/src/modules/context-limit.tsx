import type { WidgetProps } from './registry';
import { ContextLimitScene } from './dcaScenes';

export function ContextLimitWidget(props: WidgetProps) {
  return <ContextLimitScene moduleId={props.moduleId} />;
}
