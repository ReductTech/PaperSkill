import React, { useState } from 'react';

/** 09 · 它做不到什么：三类边界各有各的成因。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const ORANGE = '#f07e47';
const RED = '#c43f52';
const WOOD = '#92400e';

type Key = 'hallu' | 'cls' | 'ctx';

const ITEMS: { k: Key; title: string; tag: string; color: string; body: string; use: string }[] = [
  {
    k: 'hallu', title: '会编，而且编得很顺', tag: '继承自语言模型', color: RED,
    body: '它是在语言模型上接出来的，语言模型的毛病一并继承：偶尔给出没有依据的细节，语气却和真话一样笃定。',
    use: '需要事实性的场景要外部校验；别把它当读数仪器。',
  },
  {
    k: 'cls', title: '纯分类打不过对比模型', tag: '任务类型不同', color: ORANGE,
    body: '对比模型直接为「图文是否匹配」做优化，分类正是它的特例；Flamingo 面向开放生成，在纯分类上落后。',
    use: '候选集固定的分类题，专用模型仍更划算。',
  },
  {
    k: 'ctx', title: '越靠示例，越挑示例', tag: 'in-context 的代价', color: BLUE,
    body: '示例的顺序、写法都会影响结果；示例越多提示越长、推理越贵，超出低数据区后增益迅速变小。',
    use: '固定一套示例模板，别频繁改；示例数按成本收益拐点取。',
  },
];

export const FgLimits: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState<Key>('hallu');
  const cur = ITEMS.find((i) => i.k === sel)!;

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ flex: '0 0 500px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {ITEMS.map((it) => {
          const on = it.k === sel;
          return (
            <button key={it.k} onClick={() => setSel(it.k)} aria-pressed={on}
              style={{
                cursor: 'pointer', textAlign: 'left', padding: '16px 18px', borderRadius: 14,
                border: `2px solid ${on ? it.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', flexDirection: 'column', gap: 8, flex: on ? '0 0 auto' : '0 0 auto',
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 25, color: INK, fontWeight: 700 }}>{it.title}</span>
                <span style={{
                  marginLeft: 'auto', fontSize: 17, color: it.color, border: `1.5px solid ${it.color}`,
                  borderRadius: 7, padding: '1px 8px', whiteSpace: 'nowrap',
                }}>{it.tag}</span>
              </div>
              {on && <div style={{ fontSize: 20, color: MUTED, lineHeight: 1.55 }}>{it.body}</div>}
            </button>
          );
        })}
        <div style={{ marginTop: 'auto', fontSize: 18, color: MUTED, lineHeight: 1.5 }}>
          三条都来自论文 §5 Discussion 的自述，不是外部评测的补充。
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <svg viewBox="0 0 820 360" preserveAspectRatio="xMidYMid meet"
          style={{ width: '100%', flex: 1, minHeight: 0, height: 0, display: 'block' }} role="img"
          aria-label="三类边界的示意：无根据的细节、固定候选分类、示例顺序">
          <rect x={0} y={0} width={820} height={360} rx={14} fill="#fbfcfe" stroke={LINE} strokeWidth={2} />
          {sel === 'hallu' && (
            <g>
              <ellipse cx={196} cy={186} rx={118} ry={56} fill="#fff" stroke={WOOD} strokeWidth={3} />
              <ellipse cx={196} cy={186} rx={96} ry={42} fill="#f4d9c6" />
              <text x={196} y={193} fontSize={20} fill={WOOD} textAnchor="middle">看起来很像</text>
              <path d="M330 186 L400 186" stroke={LINE} strokeWidth={3} strokeDasharray="8 6" />
              <rect x={410} y={112} width={382} height={148} rx={12} fill="#fff" stroke={RED} strokeWidth={3} />
              <text x={434} y={160} fontSize={23} fill={INK}>「这道菜里有松露」</text>
              <text x={434} y={198} fontSize={23} fill={INK}>「还撒了藏红花」</text>
              <text x={434} y={238} fontSize={20} fill={RED}>图里都没有——语气一样笃定</text>
            </g>
          )}
          {sel === 'cls' && (
            <g>
              <rect x={40} y={70} width={330} height={220} rx={14} fill="#fff" stroke={ORANGE} strokeWidth={3} />
              <text x={205} y={112} fontSize={22} fill={ORANGE} textAnchor="middle">固定候选分类</text>
              <text x={205} y={170} fontSize={26} fill={INK} textAnchor="middle">A / B / C 三选一</text>
              <text x={205} y={214} fontSize={20} fill={MUTED} textAnchor="middle">对比模型的主场</text>
              <text x={205} y={252} fontSize={19} fill={MUTED} textAnchor="middle">直接为图文匹配优化</text>

              <rect x={470} y={70} width={310} height={220} rx={14} fill="#fff" stroke={BLUE} strokeWidth={3} />
              <text x={625} y={112} fontSize={22} fill={BLUE} textAnchor="middle">开放生成</text>
              <text x={625} y={170} fontSize={26} fill={INK} textAnchor="middle">写一段话</text>
              <text x={625} y={214} fontSize={20} fill={MUTED} textAnchor="middle">本文的主场</text>
              <text x={625} y={252} fontSize={19} fill={MUTED} textAnchor="middle">候选集不固定</text>

              <text x={420} y={190} fontSize={30} fill={MUTED} textAnchor="middle">≠</text>
            </g>
          )}
          {sel === 'ctx' && (
            <g>
              <text x={40} y={54} fontSize={21} fill={MUTED}>同样 4 组示范，只换顺序</text>
              {[0, 1, 2].map((i) => (
                <g key={i}>
                  <rect x={40 + i * 256} y={80} width={226} height={188} rx={12} fill="#fff"
                    stroke={i === 1 ? ORANGE : LINE} strokeWidth={i === 1 ? 3 : 2} />
                  <text x={58 + i * 256} y={112} fontSize={19} fill={MUTED}>顺序 {i + 1}</text>
                  {[0, 1, 2].map((j) => (
                    <rect key={j} x={58 + i * 256} y={128 + j * 34} width={140 + ((i + j) % 3) * 26} height={16} rx={8}
                      fill={i === 1 ? '#fbd9c6' : '#e7eef6'} />
                  ))}
                  <text x={58 + i * 256} y={248} fontSize={18} fill={i === 1 ? ORANGE : MUTED}>
                    {i === 1 ? '结果偏得较多' : '结果相对稳'}
                  </text>
                </g>
              ))}
              <text x={40} y={306} fontSize={20} fill={INK}>先固定模板，再比较模型。</text>
              <text x={40} y={336} fontSize={20} fill={MUTED}>别让提示的写法变成变量。</text>
            </g>
          )}
        </svg>

        <div style={{
          flex: '0 0 116px', border: `2px solid ${cur.color}`, borderRadius: 14, padding: '14px 18px',
          background: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6,
        }}>
          <div style={{ fontSize: 19, color: MUTED }}>这条边界怎么用</div>
          <div style={{ fontSize: 25, color: INK, lineHeight: 1.4 }}>{cur.use}</div>
        </div>
      </div>
    </div>
  );
};
