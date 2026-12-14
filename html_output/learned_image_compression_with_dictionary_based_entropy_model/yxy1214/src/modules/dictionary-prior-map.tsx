import type { WidgetProps } from './registry';
import { DictionaryPriorMapScene } from './dcaScenes';

export function DictionaryPriorMapWidget(props: WidgetProps) {
  return <DictionaryPriorMapScene moduleId={props.moduleId} />;
}
