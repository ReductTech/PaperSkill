import type { WidgetProps } from './registry';
import { CompressionRoadmapScene } from './dcaScenes';

export function CompressionRoadmapWidget(props: WidgetProps) {
  return <CompressionRoadmapScene moduleId={props.moduleId} />;
}
