import type { AnalogyCard as AnalogyCardDef, ModuleDef } from '../types';
import { widgetRegistry } from '../modules/registry';
import { Figure } from './Figure';
import './AnalogyCard.css';

export function ExperimentLink({module}: {module:ModuleDef}) {
  function open() {
    const heading=document.getElementById('experiment-'+module.id);
    if(!heading) return;
    heading.focus({preventScroll:true});
    (heading.closest('.module-head')??heading).scrollIntoView({behavior:'instant',block:'start'});
  }
  return <button type="button" className="analogy-open-lab" onClick={open}>
    {module.actionLabel??'进入实验'}<span aria-hidden="true">↘</span>
  </button>;
}

export function AnalogyCard({analogy,chapterId}: {analogy:AnalogyCardDef;chapterId:string}) {
  const Widget=analogy.componentId?widgetRegistry[analogy.componentId]:undefined;
  return <figure className="analogy-card notebook-figure" aria-labelledby={chapterId+'-analogy-title'}>
    <header className="plate-heading"><h3 className="analogy-title" id={chapterId+'-analogy-title'}>{analogy.title}</h3></header>
    <div className="analogy-visual">
      {Widget?<Widget chapterId={chapterId} moduleId="ana"/>:analogy.figure?<Figure src={analogy.figure} alt={analogy.title}/>:null}
    </div>
    <figcaption className="analogy-body"><div className="analogy-text">{analogy.text}</div></figcaption>
  </figure>;
}
