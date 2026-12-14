import type { WidgetProps } from './registry';
import { SliceAutoregressionScene } from './dcaScenes';

export function SliceAutoregressionWidget(props: WidgetProps) {
  return <SliceAutoregressionScene moduleId={props.moduleId} />;
}
