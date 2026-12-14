import type { WidgetProps } from './registry';
import { PipelineLabScene } from './dcaScenes';

export function PipelineLabWidget(props: WidgetProps) {
  return <PipelineLabScene moduleId={props.moduleId} />;
}
