// Numbers copied from GETok (arXiv 2512.10554v2). Locators in EVIDENCE.md and speaker notes.

/** Table 1 (RES). ReasonSeg val/test, refCOCO val, refCOCO+ val, refCOCOg val, Avg (RL rows report only these). */
export const RES_SFT = [
  { name: 'LISA', mask: true, rs: [44.4, 36.8], rc: 76.0, rcp: 65.0, rcg: 69.5, avg: 64.2 },
  { name: 'Qwen2.5-VL-7B', mask: false, rs: [55.4, 51.5], rc: 72.5, rcp: 64.3, rcg: 68.1, avg: 65.7 },
  { name: 'GETok-SFT（只用网格词）', mask: false, rs: [58.1, 54.4], rc: 74.3, rcp: 65.6, rcg: 68.0, avg: 67.2 },
  { name: 'GETok-SFT', mask: false, rs: [59.2, 55.8], rc: 76.1, rcp: 66.4, rcg: 69.4, avg: 68.2 },
];
export const RES_RL = [
  { name: 'Seg-Zero', rs: [62.6, 57.5], rc: 80.3, rcp: 76.2, rcg: 72.6, avg: 69.8 },
  { name: 'SAM-R1', rs: [64.0, 60.2], rc: 79.2, rcp: 74.7, rcg: 73.1, avg: 70.2 },
  { name: 'VisionReasoner', rs: [66.3, 63.6], rc: 79.3, rcp: 72.2, rcg: 72.2, avg: 70.7 },
  { name: 'GETok-R1（只用网格词）', rs: [64.2, 63.7], rc: 79.8, rcp: 74.3, rcg: 73.9, avg: 71.2 },
  { name: 'GETok-R1', rs: [65.9, 64.2], rc: 80.8, rcp: 77.4, rcg: 75.2, avg: 72.7 },
];

/** Table 2 (REC), 8-split averages. */
export const REC = {
  a05: [
    { name: 'Shikra', v: 82.9 }, { name: 'Ferret', v: 83.9 }, { name: 'ClawMachineX', v: 86.8 },
    { name: 'Qwen2.5-VL-7B', v: 86.6 }, { name: 'GETok-SFT（只用网格词）', v: 87.8 }, { name: 'GETok-SFT', v: 88.2 },
  ],
  a08: [
    { name: 'Qwen2.5-VL-7B', v: 70.9 }, { name: 'GETok-SFT（只用网格词）', v: 71.8 }, { name: 'GETok-SFT', v: 72.8 },
  ],
};

/** Table 3: grid resolution (REC Acc@0.8, RES gIoU, avg tokens per mask). */
export const GRID = [
  { id: '16', name: '16 × 16', vocab: 256, rec: 68.9, res: 66.2, len: 5.2 },
  { id: '32', name: '32 × 32', vocab: 1024, rec: 70.9, res: 67.2, len: 8.7 },
  { id: '64', name: '64 × 64', vocab: 4096, rec: 71.2, res: 67.1, len: 14.6 },
  { id: '32o', name: '32 × 32 + 偏移词', vocab: 1034, rec: 72.6, res: 68.2, len: 9.2 },
] as const;

/** Tables 4 and 5: driving case study. */
export const DRIVE = [
  { id: 'cls', name: '静态障碍物分类', base: 81.69, ours: 89.64 },
  { id: 'vis', name: '静态障碍物可见状态', base: 90.60, ours: 93.49 },
  { id: 'block', name: '道路阻塞状态', base: 86.07, ours: 87.25 },
  { id: 'surf', name: '路面状况', base: 95.46, ours: 95.68 },
  { id: 'dens', name: '车流密度', base: 84.31, ours: 86.39 },
  { id: 'color', name: '交通标志颜色', base: 71.43, ours: 83.67 },
  { id: 'svis', name: '交通标志可见状态', base: 63.27, ours: 67.35 },
] as const;
export const LANE = { coords: [0.49, 0.47, 0.48], getok: [0.52, 0.65, 0.58] };
