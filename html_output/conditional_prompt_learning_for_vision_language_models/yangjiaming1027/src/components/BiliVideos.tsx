import React, { useState, useCallback } from 'react';
import './BiliVideos.css';
import type { BiliDef } from '../types';
import { useBiliVideos, BiliCard } from '../lib/useBiliVideos';
import { tutorial } from '../data/tutorial';

// Optional Bilibili recommendations. Renders whenever >=1 real BVID is passed.
// Cards are ALWAYS shown from the static `it` data (title + optional baked-in cover),
// so a failed runtime metadata fetch can never hide a video. The runtime fetch only
// enriches with live views/duration and can supply a cover when none is baked in.
// UI copy is Simplified Chinese.
function VideoIllustration({ code }: { code: boolean }) {
  return <svg className="reading-art" viewBox="0 0 240 134" fill="none" aria-hidden="true">
    {code ? <g transform="translate(51 18) rotate(-5 67 48)">
      <rect x="10" y="9" width="136" height="94" rx="7" fill="#b8a6c7" opacity=".55" />
      <rect width="136" height="94" rx="7" fill="#fffcfa" stroke="#9781a5" strokeWidth="1.7" />
      <path d="M0 18H136" stroke="#d6cadc"/>
      {[9, 16, 23].map(x => <circle key={x} cx={x} cy="9" r="2" fill="#af94be"/>)}
      <path d="M23 34l-8 7 8 7m17-14 8 7-8 7m-5-17-7 21" stroke="#806194" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M62 36h44m-44 9h29M15 65h24m9 0h39M15 75h48m8 0h22" stroke="#9ab0b0" strokeWidth="3" strokeLinecap="round"/>
    </g> : <g transform="translate(36 22)">
      <path d="M69 37q21-27 49-14m-5-5 6 5-6 3M104 63q-24 16-48 1" stroke="#71919b" strokeWidth="1.8" strokeDasharray="3 3"/>
      <g transform="rotate(-7 39 44)"><rect x="0" y="8" width="76" height="76" rx="5" fill="#fffdf6" stroke="#92a9aa" strokeWidth="1.6"/><rect x="8" y="16" width="60" height="50" rx="3" fill="#e3edeb"/><circle cx="50" cy="29" r="6" fill="#c99d61"/><path d="m8 59 16-17 11 9 12-17 21 23v9H8Z" fill="#87a7a4"/><path d="M10 75h33" stroke="#afb6b3" strokeWidth="2"/></g>
      <g transform="translate(101 18) rotate(6 36 27)"><rect x="3" y="5" width="66" height="54" rx="5" fill="#c1d2d1"/><rect width="66" height="54" rx="5" fill="#fffdf7" stroke="#8ea7a7" strokeWidth="1.6"/><path d="M11 17h44M11 27h36M11 37h24" stroke="#8899a3" strokeWidth="3" strokeLinecap="round"/></g>
    </g>}
  </svg>;
}

export function BiliVideos({ items }: { items: BiliDef[] }) {
  const bvids = items.map((i) => i.bvid);
  const [data, setData] = useState<Record<string, BiliCard | null>>({});
  // Track per-card cover load failures so we can fall back to the gradient
  // placeholder instead of showing a broken-image icon.
  const [imgError, setImgError] = useState<Record<string, boolean>>({});

  const onLoad = useCallback((bvid: string, d: BiliCard | null) => {
    setData((prev) => ({ ...prev, [bvid]: d }));
  }, []);
  useBiliVideos(bvids, onLoad);

  const real = items.filter((i) => i.bvid && i.bvid.startsWith('BV'));

  return (
    <section className="dl-related-section">
      <h3>论文与延伸阅读</h3>
      <a className="reading-paper" href="https://arxiv.org/abs/2203.05557" target="_blank" rel="noopener noreferrer">
        <span><small>论文原文 · CVPR 2022</small><strong lang="en">{tutorial.meta.titleEn}</strong><span>{tutorial.meta.authors}</span></span>
        <b aria-hidden="true">↗</b>
      </a>
      <div className="dl-video-strip">
        {real.map((it) => {
          const d = data[it.bvid];
          // Prefer a baked-in static cover, then the live fetch; else none.
          const cover = it.cover || d?.cover;
          const showCover = !!cover && !imgError[it.bvid];
          return (
            <a
              key={it.bvid}
              className="dl-video-card"
              href={`https://www.bilibili.com/video/${it.bvid}`}
              target="_blank"
              rel="noopener"
              data-bvid={it.bvid}
            >
              <div className={`dl-video-link-cover ${cover ? 'is-loaded' : 'is-loading'}`}>
                <VideoIllustration code={it.illustration === 'code'} />
                {showCover ? (
                  <img
                    className="dl-video-cover-img"
                    src={cover}
                    alt={it.title}
                    // Bilibili's cover CDN blocks requests that carry a foreign
                    // Referer (hotlink protection -> 403). Sending no Referer lets
                    // the image load on any host.
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={() =>
                      setImgError((prev) => ({ ...prev, [it.bvid]: true }))
                    }
                  />
                ) : null}
                <div className="dl-video-play">▶</div>
                {d?.duration ? <span className="dl-video-duration">{d.duration}</span> : null}
              </div>
              <div className="reading-card-copy">
                <strong>{it.title}</strong>
                <p className="reading-reason">{it.reason}</p>
                {(it.views || d?.views) && <div className="dl-video-meta"><span className="views">{it.views || d?.views}</span></div>}
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
