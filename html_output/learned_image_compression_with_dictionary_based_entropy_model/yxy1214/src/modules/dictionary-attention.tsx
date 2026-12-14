import type { WidgetProps } from './registry';
import { DictionaryAttentionScene } from './dcaScenes';

export function DictionaryAttentionWidget(props: WidgetProps) {
  return <DictionaryAttentionScene moduleId={props.moduleId} />;
}
