import { lerpColor } from '../lib/canvasKit';

/** 果园主题的共用绘图组件：一棵可参数化的果树、一位果农。 */

export interface TreeProps {
  x: number;
  y: number;
  scale?: number;
  /** 0 = 枝叶稀疏，1 = 枝繁叶茂 */
  vigor?: number;
  /** 0 = 健康，1 = 枯黄掉叶 */
  wither?: number;
  fruits?: number;
  /** 是否显示被剪掉的细枝（用于展示秩压缩） */
  thinTwigs?: number;
}

const FRUIT_SPOTS: Array<[number, number]> = [
  [-64, -128], [-18, -168], [40, -150], [62, -112], [-40, -96], [8, -132],
];

export function Tree({ x, y, scale = 1, vigor = 0.85, wither = 0, fruits = 3, thinTwigs = 0 }: TreeProps) {
  const leaf = lerpColor('#228d5c', '#9a7c3f', Math.min(1, wither));
  const leafOpacity = Math.max(0.15, 0.95 - 0.45 * wither);
  const r = 0.74 + 0.26 * vigor;
  const twigs = [
    'M0,-60 C-30,-84 -58,-92 -78,-104',
    'M0,-74 C26,-92 54,-100 76,-118',
    'M0,-90 C-16,-112 -26,-136 -24,-156',
    'M0,-96 C18,-120 26,-142 24,-162',
  ];
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <ellipse cx="0" cy="6" rx="86" ry="12" fill="#92400e" opacity="0.12" />
      {thinTwigs > 0 && (
        <g stroke="#9a7c3f" strokeWidth="3" opacity={0.35 + 0.35 * thinTwigs} fill="none">
          <path d="M-58,-92 C-76,-104 -92,-110 -104,-118" />
          <path d="M52,-98 C70,-110 88,-114 100,-126" />
          <path d="M-20,-140 C-34,-158 -44,-170 -52,-184" />
          <path d="M18,-144 C30,-160 38,-176 42,-190" />
        </g>
      )}
      <g stroke="#6b4a2f" strokeLinecap="round" fill="none">
        <path d="M0,0 L0,-96" strokeWidth="17" />
        {twigs.map((d, i) => (
          <path key={i} d={d} strokeWidth={11 - i} opacity={1 - 0.35 * wither} />
        ))}
      </g>
      <g opacity={leafOpacity}>
        <circle cx="-62" cy="-126" r={46 * r} fill={leaf} />
        <circle cx="58" cy="-134" r={48 * r} fill={leaf} />
        <circle cx="-6" cy="-170" r={54 * r} fill={leaf} />
        <circle cx="-26" cy="-104" r={34 * r} fill={leaf} />
        <circle cx="32" cy="-104" r={32 * r} fill={leaf} />
      </g>
      {FRUIT_SPOTS.slice(0, Math.max(0, Math.min(6, fruits))).map(([fx, fy], i) => (
        <circle key={i} cx={fx} cy={fy} r="8" fill="#f07e47" stroke="#b4521f" strokeWidth="1.5" />
      ))}
    </g>
  );
}

export interface FarmerProps {
  x: number;
  y: number;
  scale?: number;
  /** 0 = 空手，1 = 举着修枝剪 */
  tool?: number;
  tilt?: number;
}

export function Farmer({ x, y, scale = 1, tool = 0, tilt = 0 }: FarmerProps) {
  return (
    <g transform={`translate(${x},${y}) scale(${scale}) rotate(${tilt})`}>
      <ellipse cx="0" cy="64" rx="26" ry="6" fill="#92400e" opacity="0.14" />
      <path d="M-16,60 L-12,10 L12,10 L16,60 Z" fill="#27446e" />
      <circle cx="0" cy="-6" r="13" fill="#e8b98f" />
      <path d="M-20,-14 L20,-14 L14,-24 L-14,-24 Z" fill="#f07e47" />
      <path d="M-12,22 L-30,40" stroke="#e8b98f" strokeWidth="6" strokeLinecap="round" />
      <path d="M12,22 L30,34" stroke="#e8b98f" strokeWidth="6" strokeLinecap="round" />
      {tool > 0.5 && (
        <g transform="translate(30,30) rotate(-24)" stroke="#68778f" strokeWidth="4" fill="none">
          <path d="M0,0 L0,-22" />
          <path d="M-7,-22 L7,-22" stroke="#c43f52" strokeWidth="5" />
        </g>
      )}
    </g>
  );
}

/** 供注册表引用的占位导出；页面组件直接使用 Tree / Farmer。 */
export function OrchardKit() {
  return null;
}
