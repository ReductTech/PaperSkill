import type { WidgetProps } from './registry';
import { ModuleAblationScene } from './dcaScenes';

export function ModuleAblationWidget(props: WidgetProps) {
  return <ModuleAblationScene moduleId={props.moduleId} />;
}
