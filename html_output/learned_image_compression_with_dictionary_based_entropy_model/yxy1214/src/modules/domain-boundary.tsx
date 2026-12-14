import type { WidgetProps } from './registry';
import { DomainBoundaryScene } from './dcaScenes';

export function DomainBoundaryWidget(props: WidgetProps) {
  return <DomainBoundaryScene moduleId={props.moduleId} />;
}
