import React, { useState } from 'react';
import type { WidgetProps } from './registry';

type Method = 'gan' | 'distill' | 'dmd2' | 'twinflow';

const methods: { id: Method; name: string; aux: number; teacher: number; mem: string; feedback: string; tone: string }[] = [
  { id: 'gan', name: 'GAN', aux: 1, teacher: 0, mem: '论文未给该方案的显存实测', tone: 'is-warning',
    feedback: 'GAN：要请一位评委常驻排练室；评委本身也要训练，训练容易抖。' },
  { id: 'distill', name: '扩散 / 一致性蒸馏', aux: 0, teacher: 1, mem: '论文未给该方案的显存实测', tone: 'is-warning',
    feedback: '蒸馏：要一台名师录像机（冻结教师）；压到 1–2 拍时质量常会明显下降。' },
  { id: 'dmd2', name: 'DMD2 / SANA-Sprint', aux: 2, teacher: 1, mem: '>80 GB 并 OOM（Qwen-20B，bs=1）· 67 GB（1.6B，bs=32）', tone: 'is-warning',
    feedback: 'DMD2 / SANA-Sprint：评委、评分台、录像机全都要；20B 上直接 OOM。' },
  { id: 'twinflow', name: 'TwinFlow', aux: 0, teacher: 0, mem: '78 GB（Qwen-20B，bs=24）· 60 GB（1.6B，bs=32）', tone: 'is-success',
    feedback: 'TwinFlow：0 个额外训练模型、0 个冻结教师——只需要一面镜子。' },
];

function L({ x, y, w, size = 22, fill = '#68778f', children }: {
  x: number; y: number; w: number; size?: number; fill?: string; children: React.ReactNode;
}) {
  return (
    <foreignObject x={x} y={y - size} width={w} height={size * 1.6}>
      <div style={{ font: `600 ${size}px/1.3 system-ui, sans-serif`, color: fill }}>{children}</div>
    </foreignObject>
  );
}

function Chair({ x, y, active }: { x: number; y: number; active: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity={active ? 1 : 0.22}>
      <rect x="-19" y="-4" width="38" height="11" rx="5" fill={active ? '#c43f52' : '#b9c4d2'} />
      <rect x="-17" y="-34" width="34" height="32" rx="6" fill={active ? '#c43f52' : '#b9c4d2'} opacity="0.85" />
      <path d="M-15 7 L-15 24 M15 7 L15 24" stroke={active ? '#8f2b3c' : '#b9c4d2'} strokeWidth="4" />
    </g>
  );
}

export function Ch1Aux(_props: WidgetProps) {
  const [method, setMethod] = useState<Method>('dmd2');
  const current = methods.find((m) => m.id === method)!;
  const showJudge = current.aux >= 1;
  const showScoreDesk = current.aux >= 2;
  const showTeacher = current.teacher >= 1;

  return (
    <div className="ppt-layout tf-aux">
      <div className="tf-scene tf-aux-scene">
        <svg viewBox="0 0 900 300" role="img" aria-label={`排练室平面图：${current.name} 需要 ${current.aux} 个辅助模型、${current.teacher} 个冻结教师`}>
          <rect width="900" height="300" rx="20" fill="#faf7f0" />
          <rect x="22" y="18" width="468" height="264" rx="12" fill="#f3ecdf" stroke="#cbb99a" strokeWidth="3" />
          <rect x="466" y="18" width="26" height="264" fill="#dce8f0" stroke="#9fb6c6" strokeWidth="3" />
          <L x={44} y={48} w={300} size={22}>排练室：一面镜子就够</L>
          <g transform="translate(190 216)" aria-hidden="true">
            <ellipse cy="12" rx="40" ry="8" fill="#21324a" opacity="0.12" />
            <path d="M-8 -44 L-24 -8 M10 -44 L26 -6" stroke="#27446e" strokeWidth="9" strokeLinecap="round" />
            <path d="M0 -88 L0 -44" stroke="#27446e" strokeWidth="13" strokeLinecap="round" />
            <circle cy="-106" r="16" fill="#e7b27f" stroke="#27446e" strokeWidth="3" />
          </g>

          <rect x="524" y="18" width="352" height="118" rx="12" fill={showJudge ? '#fdeee9' : '#f1f3f7'} stroke={showJudge ? '#c43f52' : '#c9d2e0'} strokeWidth="3" />
          <L x={540} y={48} w={320} size={22} fill={showJudge ? '#c43f52' : '#8b97ab'}>评委房（辅助训练模型）</L>
          <Chair x={556} y={104} active={showJudge} />
          <Chair x={606} y={104} active={showScoreDesk} />
          <g opacity={showScoreDesk ? 1 : 0.2}>
            <rect x="650" y="58" width="206" height="46" rx="7" fill="#fff" stroke="#c43f52" strokeWidth="3" />
            <path d="M666 74 H836 M666 90 H806" stroke="#c43f52" strokeWidth="4" strokeLinecap="round" />
            <L x={650} y={122} w={206} size={19} fill="#c43f52">假样本评分台</L>
          </g>

          <rect x="524" y="154" width="352" height="128" rx="12" fill={showTeacher ? '#fdeee9' : '#f1f3f7'} stroke={showTeacher ? '#c43f52' : '#c9d2e0'} strokeWidth="3" />
          <L x={540} y={184} w={320} size={22} fill={showTeacher ? '#c43f52' : '#8b97ab'}>录像房（冻结教师）</L>
          <g opacity={showTeacher ? 1 : 0.2}>
            <rect x="556" y="190" width="176" height="64" rx="8" fill="#21324a" />
            <rect x="570" y="200" width="148" height="44" rx="4" fill="#9fb6c6" />
            <path d="M644 254 L636 274 M660 254 L668 274" stroke="#21324a" strokeWidth="6" />
            <L x={584} y={234} w={120} size={20} fill="#21324a">名师录像</L>
          </g>
        </svg>
      </div>
      <div className="tf-aux-stats" aria-live="polite">
        <span><b>{current.aux}</b> 个辅助训练模型</span>
        <span><b>{current.teacher}</b> 个冻结教师</span>
        <em className={method === 'gan' || method === 'distill' ? 'is-muted' : ''}>{current.mem}</em>
      </div>
      <div className="tf-aux-methods">
        {methods.map((m) => (
          <button
            key={m.id}
            className={`tf-aux-method ${m.id === method ? 'is-active' : ''} ${m.id === 'twinflow' ? 'is-ours' : ''}`}
            onClick={() => setMethod(m.id)}
            aria-pressed={m.id === method}
          >
            <strong>{m.name}</strong>
            <span>{m.aux} 辅助 · {m.teacher} 教师</span>
          </button>
        ))}
      </div>
      <p className={`tf-feedback ${current.tone}`}>{current.feedback}</p>
    </div>
  );
}
