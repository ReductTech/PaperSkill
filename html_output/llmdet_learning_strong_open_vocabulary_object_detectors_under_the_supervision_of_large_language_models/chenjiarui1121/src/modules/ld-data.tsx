// Numbers copied from the LLMDet paper (arXiv 2501.18954v1). Locators are in EVIDENCE.md and speaker notes.

/** Table 2, LVIS minival, zero-shot fixed AP. */
export const LVIS: Record<'T' | 'B' | 'L', { base: number[]; ours: number[] }> = {
  // [AP, APr, APc, APf]
  T: { base: [41.4, 34.2, 37.4, 46.2], ours: [44.7, 37.3, 39.5, 50.7] },
  B: { base: [44.5, 37.5, 39.9, 49.9], ours: [48.3, 40.8, 43.1, 54.3] },
  L: { base: [36.8, 28.1, 31.8, 42.8], ours: [51.1, 45.1, 46.1, 56.6] },
};

/** Tables 4 and 5 (Swin-T). [MM-GDINO, LLMDet] */
export const TRANSFER: { id: string; name: string; group: string; base: number; ours: number; metric: string }[] = [
  { id: 'cocoo', name: 'COCO-O', group: '跨域风格', base: 34.0, ours: 36.1, metric: 'AP' },
  { id: 'rc-val', name: 'RefCOCO val', group: '指代定位', base: 66.0, ours: 69.5, metric: 'Top-1 准确率' },
  { id: 'rc-a', name: 'RefCOCO testA', group: '指代定位', base: 70.3, ours: 73.0, metric: 'Top-1 准确率' },
  { id: 'rc-b', name: 'RefCOCO testB', group: '指代定位', base: 60.0, ours: 64.0, metric: 'Top-1 准确率' },
  { id: 'rcp-val', name: 'RefCOCO+ val', group: '指代定位', base: 54.3, ours: 55.3, metric: 'Top-1 准确率' },
  { id: 'rcg-val', name: 'RefCOCOg val', group: '指代定位', base: 72.6, ours: 72.1, metric: 'Top-1 准确率' },
  { id: 'rcg-test', name: 'RefCOCOg test', group: '指代定位', base: 72.5, ours: 72.5, metric: 'Top-1 准确率' },
];

/** Table 6, LVIS minival, Swin-T. [AP, APr, APc, APf] */
export const ABL_MAIN: { g: boolean; r: boolean; i: boolean; v: number[] }[] = [
  { g: false, r: false, i: false, v: [41.4, 34.2, 37.4, 46.2] },
  { g: true, r: false, i: false, v: [43.8, 33.4, 38.5, 50.3] },
  { g: true, r: true, i: false, v: [43.7, 34.2, 38.1, 50.3] },
  { g: true, r: false, i: true, v: [44.0, 33.4, 39.4, 50.1] },
  { g: true, r: true, i: true, v: [44.7, 37.3, 39.5, 50.7] },
];

/** Table 8: caption quality. */
export const CAPTIONS = [
  { id: 'ours', name: 'GroundingCap-1M（Qwen2-VL-72B 生成）', len: 115, det: 4.63, hal: 1.15, ap: 44.5, apr: 38.6 },
  { id: 'llava', name: '换用 LLaVA-OneVision-7B 生成', len: 105, det: 4.37, hal: 1.34, ap: 43.6, apr: 33.5 },
  { id: 'orig', name: '换回原始短描述与短文本', len: 30, det: 3.04, hal: 0.90, ap: 43.2, apr: 35.7 },
] as const;

/** Table 9: more ablations. [AP, APr] */
export const ABL_MORE = [
  { id: 'full', name: '完整 LLMDet', ap: 44.5, apr: 38.6 },
  { id: 'nolcs', name: '移除 LCS 数据（剩 81.3 万条）', ap: 42.8, apr: 33.7 },
  { id: 'noclean', name: '不清洗推测性分句', ap: 44.2, apr: 35.0 },
  { id: 'noca', name: '区域分支去掉 cross-attention', ap: 44.0, apr: 35.1 },
  { id: 'caboth', name: '整图分支也加 cross-attention', ap: 44.4, apr: 36.6 },
  { id: 'noproj', name: '跳过投影层对齐预训练', ap: 44.4, apr: 35.1 },
] as const;

/** Table 1: GroundingCap-1M sources (thousands of samples). */
export const SOURCES = [
  { id: 'coco', name: 'COCO', kind: '目标检测数据', size: 210, cap: '直接复用现成长描述：ShareGPT4V（16.8 万）+ ASv2（4.2 万）' },
  { id: 'v3det', name: 'V3Det', kind: '超大规模检测（1.3 万类）', size: 166, cap: '使用 Qwen2-VL-72B 补全整图长描述' },
  { id: 'goldg', name: 'GoldG', kind: '短语定位数据', size: 437, cap: '使用 Qwen2-VL-72B 补全长描述；合并短文本后由 76.9 万归并为 43.7 万' },
  { id: 'lcs', name: 'LCS', kind: '图文对数据', size: 307, cap: '沿用 LLaVA-OneVision、ShareGPT4V 长描述；检测框由 MM-GDINO 自动伪标注' },
] as const;

/** Appendix Table A-1. */
export const LMM = [
  { id: 'base', name: '仅 SigLIP', gqa: 56.9, pope: [87.5, 86.3, 85.0], mme: [1238, 240] },
  { id: 'mm', name: '+ MM-GDINO', gqa: 61.2, pope: [88.9, 88.1, 86.6], mme: [1207, 256] },
  { id: 'ours', name: '+ LLMDet', gqa: 61.2, pope: [88.8, 88.0, 86.0], mme: [1297, 264] },
] as const;
