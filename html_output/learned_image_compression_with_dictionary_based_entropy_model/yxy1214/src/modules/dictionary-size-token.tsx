import type { WidgetProps } from './registry';
import { DictionarySizeTokenScene } from './dcaScenes';

export function DictionarySizeTokenWidget(props: WidgetProps) {
  return <DictionarySizeTokenScene moduleId={props.moduleId} />;
}
