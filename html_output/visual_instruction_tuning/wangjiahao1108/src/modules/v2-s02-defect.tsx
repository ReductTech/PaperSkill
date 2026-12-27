import React, { useState } from 'react';

/** 01 · 传统多模态模型的缺陷：同一张照片、同一句提问，三种回答停在不同层面。 */
const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const BLUE = '#27446e';
const GREEN = '#228d5c';
const RED = '#c43f52';
const ORANGE = '#f07e47';

type Row = {
  k: string;
  name: string;
  tag: string;
  ans: string;
  verdict: string;
  color: string;
  detail: string;
};

const ROWS: Row[] = [
  {
    k: 'blip2',
    name: '早期的图文问答模型',
    tag: '只描述',
    ans: '“一个人坐在黄色出租车的后部。”',
    verdict: '停在“有什么”，没有回答“哪里不寻常”',
    color: RED,
    detail: '问题在这里只起检索作用：模型先认出物体，再把它们连成一句描述。语言只是描述画面的通道，不负责按你的问法组织因果。',
  },
  {
    k: 'of',
    name: '同期的通用多模态模型',
    tag: '答偏了',
    ans: '“他在车前盖上晾衣服。”',
    verdict: '像是给了判断，但把关键对象读错了',
    color: ORANGE,
    detail: '它确实在解释，可是把熨衣板读成晾晒、把车顶读成车前盖——只做了局部对应，没有把“在行驶的车上熨衣服”这层因果串起来。',
  },
  {
    k: 'llava',
    name: 'LLaVA（视觉指令微调）',
    tag: '按提问回答',
    ans: '“他在车顶熨衣服。这个地点不安全，方式也不寻常。”',
    verdict: '先定位异常，再给依据，直接回应提问',
    color: GREEN,
    detail: '同一个视觉编码器，同一类语言模型；差别在于训练方式：它被训练成“读着图像回答”，而不是“把图像翻译成描述”。',
  },
];

export const V2Defect: React.FC<{ chapterId: string; moduleId: string }> = () => {
  const [sel, setSel] = useState('blip2');
  const cur = ROWS.find((r) => r.k === sel)!;

  return (
    <div style={{ display: 'flex', gap: 26, height: '100%', boxSizing: 'border-box' }}>
      {/* 左：照片 + 提问 */}
      <div style={{ flex: '0 0 560px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <svg viewBox="0 0 560 400" style={{ width: 560, height: 400, display: 'block' }} role="img"
          aria-label="一辆行驶的厢式车上，一个人站在车顶熨衣服">
          <rect x={0} y={0} width={560} height={400} rx={14} fill="#eef2f8" stroke={LINE} strokeWidth={2} />
          {/* 天空与街景 */}
          <rect x={14} y={14} width={532} height={248} rx={8} fill="#dbe7f1" />
          <rect x={14} y={196} width={532} height={66} rx={4} fill="#c3d2e0" />
          <rect x={40} y={70} width={64} height={126} rx={6} fill="#b9c9d9" />
          <rect x={470} y={54} width={58} height={142} rx={6} fill="#b9c9d9" />
          {/* 车 */}
          <rect x={120} y={162} width={330} height={104} rx={12} fill="#3b4653" />
          <rect x={150} y={186} width={92} height={44} rx={5} fill="#93a7b8" />
          <rect x={262} y={186} width={92} height={44} rx={5} fill="#93a7b8" />
          <rect x={120} y={252} width={330} height={14} rx={6} fill="#2a333d" />
          <circle cx={190} cy={276} r={20} fill="#1c232b" />
          <circle cx={392} cy={276} r={20} fill="#1c232b" />
          {/* 车顶的人 */}
          <rect x={238} y={128} width={44} height={34} rx={8} fill="#27446e" />
          <circle cx={260} cy={112} r={15} fill="#f4d3b8" />
          <rect x={262} y={140} width={26} height={9} rx={4} fill="#f4d3b8" />
          {/* 熨衣板 */}
          <rect x={288} y={142} width={104} height={9} rx={4} fill="#f0e2d0" />
          <path d="M296 151 L292 162 M384 151 L388 162" stroke="#b8a58c" strokeWidth={3} />
          {/* 衬衣 */}
          <rect x={312} y={128} width={32} height={15} rx={3} fill="#fff" stroke={LINE} strokeWidth={1.5} />
          {/* 行驶示意 */}
          <path d="M96 226 H132 M96 240 H120" stroke="#a9b8c7" strokeWidth={4} strokeLinecap="round" />
          {/* 路面 */}
          <rect x={14} y={300} width={532} height={86} rx={8} fill="#98a4b1" />
          <path d="M40 344 H520" stroke="#f2f5f8" strokeWidth={5} strokeDasharray="26 18" />
          <text x={40} y={378} fontSize={16} fill="#eef2f8">车在行驶，人站在车顶熨衣服</text>
        </svg>

        <div style={{
          border: `2px solid ${BLUE}`, borderRadius: 12, padding: '12px 16px',
          background: '#eef3fb', fontSize: 23, color: BLUE, lineHeight: 1.4,
        }}>
          问：这张画面哪里不寻常？
        </div>
        <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.45 }}>
          同一张图、同一句提问。区别不在“看得清不清”，而在“回答时听不听指令”。
        </div>
      </div>

      {/* 右：三种回答 + 分析 */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
        {ROWS.map((r) => {
          const on = r.k === sel;
          return (
            <button key={r.k} onClick={() => setSel(r.k)} aria-pressed={on}
              style={{
                textAlign: 'left', cursor: 'pointer', padding: '10px 14px', borderRadius: 12,
                border: `2px solid ${on ? r.color : LINE}`, background: on ? '#fff' : '#fbfcfe',
                display: 'flex', flexDirection: 'column', gap: 4,
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 18, color: MUTED }}>{r.name}</span>
                <span style={{
                  fontSize: 16, color: r.color, border: `1.6px solid ${r.color}`,
                  borderRadius: 6, padding: '1px 8px',
                }}>{r.tag}</span>
              </div>
              <div style={{ fontSize: 23, color: INK, lineHeight: 1.35 }}>{r.ans}</div>
              <div style={{ fontSize: 18, color: on ? r.color : MUTED }}>{r.verdict}</div>
            </button>
          );
        })}

        <div style={{
          flex: 1, minHeight: 0, borderLeft: `4px solid ${cur.color}`, paddingLeft: 14,
          display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center',
        }}>
          <div style={{ fontSize: 21, color: INK, lineHeight: 1.5 }}>{cur.detail}</div>
          <div style={{ fontSize: 19, color: MUTED, lineHeight: 1.5 }}>
            传统多模态模型的三个共性：任务接口写死、语言只用来描述、不按问法组织回答。
            能力再强，也只是“把图说清楚”，不是“按你说的做”。
          </div>
        </div>
      </div>
    </div>
  );
};
