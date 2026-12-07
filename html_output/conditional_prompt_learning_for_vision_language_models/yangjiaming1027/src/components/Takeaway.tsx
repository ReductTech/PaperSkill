import type { Takeaway as TakeawayDef } from '../types';

export function Takeaway({ items }: { items: TakeawayDef[] }) {
  return (
    <dl className="embed-takeaway" aria-label="本章小结">
      {items.map(item => (
        <div className="et-item" key={item.title}>
          <dt className="et-title">{item.title}</dt>
          <dd className="et-desc">{item.desc}</dd>
        </div>
      ))}
    </dl>
  );
}
