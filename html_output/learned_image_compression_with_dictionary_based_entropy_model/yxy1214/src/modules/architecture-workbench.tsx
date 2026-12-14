import type { WidgetProps } from './registry';
import { ArchitectureWorkbenchScene } from './dcaScenes';

export function ArchitectureWorkbenchWidget(props: WidgetProps) {
  return <ArchitectureWorkbenchScene moduleId={props.moduleId} />;
}
