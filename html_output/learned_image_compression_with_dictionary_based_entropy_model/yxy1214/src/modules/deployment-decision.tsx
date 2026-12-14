import type { WidgetProps } from './registry';
import { DeploymentDecisionScene } from './dcaScenes';

export function DeploymentDecisionWidget(props: WidgetProps) {
  return <DeploymentDecisionScene moduleId={props.moduleId} />;
}
