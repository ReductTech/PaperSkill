import type { WidgetProps } from './registry';
import { FormulaWalkthroughScene } from './dcaScenes';

export function FormulaWalkthroughWidget(props: WidgetProps) {
  return <FormulaWalkthroughScene moduleId={props.moduleId} />;
}
