import type { WidgetProps } from './registry';
import { MultiscaleTextureScene } from './dcaScenes';

export function MultiscaleTextureWidget(props: WidgetProps) {
  return <MultiscaleTextureScene moduleId={props.moduleId} />;
}
