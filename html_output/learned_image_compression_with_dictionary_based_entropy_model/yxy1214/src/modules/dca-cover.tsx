import type { WidgetProps } from './registry';
import { DcaCoverScene } from './dcaScenes';

export function DcaCoverWidget(props: WidgetProps) {
  return <DcaCoverScene moduleId={props.moduleId} />;
}
