// fc-frame：正文模块的「定尺 + 等比缩放」外壳。
// 正文模块全部按 1472 宽的设计坐标绘制（SVG 视口与像素定位混排），
// 这个外壳量出容器实际宽度，用 transform: scale 整体缩放，高度 = 设计高度 × 缩放比。
//
// 不使用自动测高：运行时测量会被 transform 与「高度=need 的容器」互相干扰，
// 曾把 622 的设计高算成 1056（卡片底部多出 250px 空白）。改回固定高度后，
// 每个模块的设计高度在 registry.tsx 里按真实内容底边设定（改内容就改那个数）。
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

export function FcFrame({ w, h, children }: { w: number; h: number; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  useLayoutEffect(() => {
    const el = outer.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      if (width > 0) setScale(Math.min(1, width / w));
    };
    update();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(update);
      ro.observe(el);
    } else {
      window.addEventListener('resize', update);
    }
    return () => {
      if (ro) ro.disconnect();
      else window.removeEventListener('resize', update);
    };
  }, [w]);

  return (
    <div ref={outer} style={{ position: 'relative', width: '100%', height: Math.round(h * scale) }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: w,
          height: h,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        {children}
      </div>
    </div>
  );
}
