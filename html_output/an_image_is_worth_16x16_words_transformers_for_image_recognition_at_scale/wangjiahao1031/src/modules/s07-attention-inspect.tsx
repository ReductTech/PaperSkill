import React from 'react';
import { FoldNote } from './ui-fold';

/**
 * 第 3 章补充页：主线只放「位置嵌入相似度」这一张（解释模型如何自己学出二维拓扑）；
 * RGB 滤波器与注意力距离两图属于拓展证据，收进页面底部折叠附录，主线不展示。
 * 图片来自 page 9 Figure 7，图内英文标注保持原样，未做改动。
 */

const INK = '#21324a';
const MUTED = '#68778f';
const LINE = '#d7deea';
const GREEN = '#228d5c';
const ORANGE = '#f07e47';

const POINTS = [
  { title: '行列结构', text: '同一行 / 同一列的位置嵌入更相似，说明模型把二维网格学了进去。' },
  { title: '距离被编码', text: '相邻 patch 的相似度更高，位置关系以向量相似度的形式存在。' },
  { title: '所以手工 2-D 编码没有增益', text: '附录 D.4 里更复杂的 2-D 感知位置编码不带来显著提升。' },
];

export function S07AttentionInspect() {
  return (
    <div style={{ position: 'relative', display: 'flex', gap: 46, height: '100%', boxSizing: 'border-box', paddingBottom: 56 }}>
      <div style={{ flex: '0 0 auto', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <div style={{ fontSize: 24, color: MUTED }}>原图：page 9 Figure 7（中）</div>
        <div style={{
          border: `1px solid ${LINE}`, borderRadius: 14, background: '#ffffff', padding: 12,
        }}>
          <img src="./images/figure-7-mid.png" alt="Position embedding similarity" style={{ height: 420, display: 'block' }} />
        </div>
        <div style={{ fontSize: 20, color: MUTED }}>7×7 patch 两两之间的余弦相似度</div>
      </div>

      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ fontSize: 36, color: INK, fontWeight: 700, lineHeight: 1.3 }}>
          座位号不是随便编的：越挨着，编号越像
        </div>

        {POINTS.map((p, i) => (
          <div key={p.title} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
            <div style={{
              flex: '0 0 auto', width: 34, height: 34, borderRadius: 17,
              background: i === 2 ? ORANGE : GREEN, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 700, marginTop: 3,
            }}>{i + 1}</div>
            <div>
              <div style={{ fontSize: 28, color: INK, fontWeight: 700 }}>{p.title}</div>
              <div style={{ fontSize: 23, color: MUTED, lineHeight: 1.45, marginTop: 2 }}>{p.text}</div>
            </div>
          </div>
        ))}

        <div style={{
          marginTop: 'auto', borderTop: `2px solid ${LINE}`, paddingTop: 14,
          fontSize: 22, color: MUTED, lineHeight: 1.5,
        }}>
          位置嵌入是可学习的表（(N+1)×D），初始时不含任何二维信息，全靠预训练学出来。
        </div>
      </div>

      <FoldNote
        label="附录 · Figure 7 另外两图"
        width={1000}
        items={[
          '左图：第一条线性投影的 28 个主成分，像一组低维基函数，能重建块内细节结构。',
          '右图：ViT-L/16 的注意力距离随深度上升；hybrid 里低层这种局部性更弱，因为卷积已做过邻域。',
        ]}
      >
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', margin: '6px 0 12px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <img src="./images/figure-7-left.png" alt="RGB embedding filters (first 28 principal components)" style={{ height: 188, display: 'block' }} />
            <div style={{ fontSize: 18, color: MUTED }}>page 9 Figure 7（左）</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <img src="./images/figure-7-right.png" alt="ViT-L/16 attention distance" style={{ height: 188, display: 'block' }} />
            <div style={{ fontSize: 18, color: MUTED }}>page 9 Figure 7（右）</div>
          </div>
        </div>
      </FoldNote>
    </div>
  );
}
