import type { ModuleDef } from '../types';
import { widgetRegistry } from '../modules/registry';
import { Figure } from './Figure';

// One framed interactive module. The Canvas/controls/feedback are owned by the widget
// referenced via `componentId` (registered in src/modules/registry.tsx). A missing id
// degrades to a visible notice instead of crashing.
export function Module({ module, chapterId }: { module: ModuleDef; chapterId: string }) {
  const Widget = widgetRegistry[module.componentId];
  const guide = <p className="module-desc" dangerouslySetInnerHTML={{ __html: module.desc }} />;
  return (
    <section className="module" aria-labelledby={'experiment-' + module.id}>
      <div className={module.inlineGuide ? 'module-head module-head-with-guide' : 'module-head'}>
        <span className="num">{module.id}</span>
        <h4 id={'experiment-' + module.id} tabIndex={-1}>{module.title}</h4>
        {module.inlineGuide && guide}
      </div>
      <div className="module-body">
        {!module.inlineGuide && guide}
        <Figure src={module.figure} alt={module.title} />
        {Widget ? (
          <Widget chapterId={chapterId} moduleId={module.id} />
        ) : (
          <div className="feedback bad">
            组件未实现：{module.componentId}（请在 src/modules/registry.tsx 注册）
          </div>
        )}
      </div>
    </section>
  );
}
