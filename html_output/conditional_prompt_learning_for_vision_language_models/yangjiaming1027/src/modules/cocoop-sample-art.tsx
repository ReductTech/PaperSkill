import { useId } from 'react';

function Bird({ tint }: { tint: string }) {
  return <g>
    <path d="M27 149Q81 143 128 149T213 137M65 146l-18-13m119 12 18-19" fill="none" stroke="#8d7869" strokeWidth="3.4" strokeLinecap="round" />
    <path d="m111 122-3 18-9 7m10-7 6 6m14-21-1 17-8 6m9-7 5 6" fill="none" stroke="#9b7455" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M90 93 40 110l6 8 42-6-37 13 12 3 41-17z" fill="#526c80" />
    <path d="M74 105c11-8 27-20 37-33 9-12 14-27 31-29 14-2 26 7 30 20l-1 13c-5 10-11 15-13 25-3 18-19 33-40 32-21 0-35-12-44-28z" fill={tint} />
    <path d="M145 73c8 3 18 2 25-2-2 12-11 18-13 29-3 17-17 29-34 31-12 1-23-3-32-10 24 0 40-13 44-29 2-9 4-15 10-19z" fill="#ddc5a6" />
    <path d="M147 75q10 7 21-1-6 16-22 18l-9-3z" fill="#f4e4c9" />
    <path d="M76 108c18-7 29-26 46-30 9-2 17 1 18 6-2 19-26 36-56 35z" fill="#62839a" />
    <g fill="none" stroke="#b7cdd4" strokeWidth="1.7" strokeLinecap="round">
      <path d="M84 112q26-5 44-23m-36 25q26-7 39-21m-32 23q21-6 30-16" />
      <path d="M136 65q12-9 26-3" />
    </g>
    <path d="m170 64 19 5-18 6z" fill="#6b594f" />
    <circle cx="157" cy="64" r="3.5" fill="#283946" />
    <circle cx="158" cy="63" r="1.1" fill="#fff" />
  </g>;
}

function Flower({ tint }: { tint: string }) {
  return <g>
    <path d="M119 79c-3 17 9 48-3 78m5-34q-9-12-26-17m25 33q9-13 25-19" fill="none" stroke="#627d69" strokeWidth="3.2" strokeLinecap="round" />
    <path d="M120 123c-19 1-31-8-37-26 22 3 35 12 37 26z" fill="#8da797" />
    <path d="M120 140c15-2 29-14 35-32-23 7-31 17-35 32z" fill="#698b7b" />
    <path d="m87 101 30 20m7 14 27-23" fill="none" stroke="#d7e1cc" strokeWidth="1.2" />
    {Array.from({ length: 8 }, (_, i) => (
      <g key={i} transform={`rotate(${i * 45 - 9} 118 70)`}>
        <path d="M117 73c-4-9-18-22-17-37 0-8 5-16 11-15 3 1 5 4 6 5 2-4 5-8 10-7 7 2 10 12 7 23-3 13-11 26-17 31z" fill={tint} stroke="#a68ab6" strokeWidth=".8" />
        <path d="M117 69q-5-20-8-35m10 34q4-23 10-34" fill="none" stroke="#a282af" strokeWidth="1.1" opacity=".55" />
      </g>
    ))}
    <ellipse cx="118" cy="70" rx="12" ry="11" fill="#be914b" />
    {[[115,64],[121,64],[110,68],[117,69],[124,70],[112,74],[119,75]].map(([x,y]) => (
      <circle key={x} cx={x} cy={y} r="1.9" fill="#f4d68d" />
    ))}
  </g>;
}

function Car({ tint }: { tint: string }) {
  return <g>
    <path d="M30 122c0-8 4-14 10-16l27-8 22-22c6-6 13-8 21-8h30c8 0 13 2 19 6l29 23 18 4c8 2 12 8 12 16v9l-10 5H41l-12-4z" fill={tint} stroke="#776780" strokeWidth="1.5" />
    <path d="m76 98 18-18c5-5 10-7 18-7h7l-1 24zm49-25h14c6 0 10 1 15 5l23 18-53 1z" fill="#d9e6e9" stroke="#80768e" strokeWidth="1.3" />
    <path d="m51 103 123-3 24 1" fill="none" stroke="#eadfea" strokeWidth="2.2" strokeLinecap="round" />
    <path d="m118 101-2 20h40m-27-16h8" fill="none" stroke="#776680" strokeWidth="1.3" strokeLinecap="round" />
    <path d="m205 104 8 5-13 2-2-4z" fill="#ffe4aa" /><path d="m36 108 9-2-2 6-9 2z" fill="#bd7f81" />
    {[68,178].map(x => <g key={x}>
      <circle cx={x} cy="130" r="17" fill="#404558" />
      <circle cx={x} cy="130" r="10" fill="#c4c7d0" />
      <circle cx={x} cy="130" r="5" fill="#737889" />
    </g>)}
  </g>;
}

const names = ['鸟', '花', '汽车'];
const tones = [['#b5d3da', '#5a758f'], ['#ead8f1', '#ae88bd'], ['#d9cede', '#9586a5']];

export function SampleIllustration({ sample }: { sample: number }) {
  const id = useId();
  const [light, dark] = tones[sample] ?? tones[2];
  const tint = `url(#${id})`;
  return (
    <svg className="cc-photo-art" viewBox="0 0 240 180" role="img" aria-label={(names[sample] ?? '汽车') + '的教学插图'}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".65" y2="1">
          <stop stopColor={light} /><stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="154" rx={sample === 2 ? 90 : 63} ry="4" fill="#69617c" opacity=".09" />
      {sample === 0 ? <Bird tint={tint} /> : sample === 1 ? <Flower tint={tint} /> : <Car tint={tint} />}
    </svg>
  );
}
