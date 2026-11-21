import React from 'react';
import type { WidgetProps } from './registry';

// Measured values copied from arXiv 2506.21873v1. Units: accuracy % (higher is better)
// unless stated. Locators are repeated in each scene's speaker notes and EVIDENCE.md.

/** Table 5 (p.7): CLS-visual pruning, 50 % tokens. RefCOCOg columns are labelled "val / testA" in the paper. */
export const SPLITS = ['RefCOCO val', 'RefCOCO testA', 'RefCOCO testB', 'RefCOCO+ val', 'RefCOCO+ testA', 'RefCOCO+ testB', 'RefCOCOg val', 'RefCOCOg testA'];
export const SPLITS_SHORT = ['val', 'testA', 'testB', 'val', 'testA', 'testB', 'val', 'testA'];
export const SPLIT_GROUPS = [{ name: 'RefCOCO', from: 0, to: 2 }, { name: 'RefCOCO+', from: 3, to: 5 }, { name: 'RefCOCOg', from: 6, to: 7 }];

export interface MainRow { id: string; name: string; full: number[]; pruned: number[]; gap: number[]; avg: [number, number, number]; reproduced: boolean }
export const TABLE5: MainRow[] = [
  { id: 'llava15', name: 'LLaVA-v1.5-7B', reproduced: true, avg: [100, 26.8, 92.5],
    full: [56.14, 64.41, 47.52, 50.04, 59.4, 39.03, 48.61, 48.41],
    pruned: [15.34, 17.08, 12.88, 13.28, 15.26, 10.96, 12.89, 12.90],
    gap: [51.42, 59.01, 44.44, 44.96, 54.05, 37.08, 45.85, 45.26] },
  { id: 'llava16', name: 'LLaVA-v1.6-13B', reproduced: true, avg: [100, 63.3, 86.4],
    full: [87.58, 91.24, 80.33, 80.82, 87.91, 70.61, 84.72, 83.33],
    pruned: [56.35, 65.28, 49.07, 52.79, 61.42, 41.93, 48.56, 47.91],
    gap: [75.50, 79.88, 70.15, 69.65, 76.86, 61.08, 72.78, 70.32] },
  { id: 'next', name: 'Llama3-LLaVA-NeXT-8B', reproduced: true, avg: [100, 56.0, 85.2],
    full: [85.96, 91.18, 76.27, 79.51, 87.91, 68.35, 82.19, 80.62],
    pruned: [49.16, 59.09, 40.41, 44.49, 56.3, 34.73, 42.02, 41.29],
    gap: [73.48, 78.95, 63.12, 67.48, 76.32, 57.35, 70.72, 68.63] },
  { id: 'minigpt', name: 'MiniGPTv2', reproduced: false, avg: [100, 3.7, 79.0],
    full: [88.69, 91.65, 85.33, 79.97, 85.12, 74.45, 84.44, 84.66],
    pruned: [2.73, 2.07, 3.80, 2.61, 2.07, 3.80, 3.61, 3.68],
    gap: [68.91, 74.01, 67.94, 61.47, 67.04, 58.19, 68.03, 67.53] },
  { id: 'shikra', name: 'Shikra', reproduced: false, avg: [100, 10.1, 54.4],
    full: [87.65, 91.35, 81.62, 82.42, 87.65, 73.38, 81.92, 82.58],
    pruned: [9.40, 10.35, 8.56, 7.50, 7.73, 7.60, 7.72, 8.48],
    gap: [49.33, 51.63, 47.61, 43.85, 41.03, 46.40, 42.06, 40.74] },
];

/** Table 4 (p.6). */
export const TABLE4: Record<string, string> = {
  llava15: 'CLIP-L-336px · MLP · Vicuna-7B',
  llava16: 'CLIP-L-336px anyres · MLP · Vicuna-13B',
  next: 'CLIP-L-336px anyres · MLP · Llama3-8B',
  minigpt: 'EVA · 拼接后线性层 · Llama2-chat-7B',
  shikra: 'CLIP-L · 线性层 · Vicuna-7B',
};

/** Table 7 (p.8): ratio 0.5, RefCOCO val/testA/testB and Avg normalized to w/o pruning. */
export type MethodKey = 'cls' | 'text' | 'random' | 'spatial';
export interface CrossRow { pruned: number[]; gap: number[]; avg: [number, number] }
export const TABLE7: { id: string; name: string; full: number[]; rows: Record<MethodKey, CrossRow> }[] = [
  { id: 'llava15', name: 'LLaVA-v1.5-7B', full: [56.14, 64.41, 47.52], rows: {
    cls: { pruned: [15.34, 17.08, 12.88], gap: [51.42, 59.01, 44.44], avg: [27.0, 92.2] },
    text: { pruned: [9.23, 9.83, 10.42], gap: [37.61, 42.00, 35.37], avg: [17.9, 68.9] },
    random: { pruned: [9.25, 10.57, 9.42], gap: [44.99, 52.34, 37.76], avg: [17.6, 80.3] },
    spatial: { pruned: [7.83, 9.47, 8.07], gap: [47.08, 55.10, 40.82], avg: [15.2, 85.1] } } },
  { id: 'minigpt', name: 'MiniGPTv2', full: [88.69, 91.65, 85.33], rows: {
    cls: { pruned: [2.73, 2.07, 3.80], gap: [68.91, 74.01, 67.94], avg: [3.3, 79.4] },
    text: { pruned: [5.41, 3.94, 6.49], gap: [77.79, 83.80, 73.26], avg: [6.0, 88.3] },
    random: { pruned: [3.98, 2.45, 5.16], gap: [79.72, 85.46, 75.17], avg: [4.4, 90.4] },
    spatial: { pruned: [3.03, 2.12, 3.61], gap: [59.10, 59.74, 59.48], avg: [3.3, 67.2] } } },
  { id: 'shikra', name: 'Shikra', full: [87.65, 91.35, 81.62], rows: {
    cls: { pruned: [9.40, 10.35, 8.56], gap: [49.33, 51.63, 47.61], avg: [10.8, 57.0] },
    text: { pruned: [7.62, 7.74, 6.20], gap: [80.51, 84.67, 76.48], avg: [8.3, 92.7] },
    random: { pruned: [9.48, 8.89, 9.96], gap: [79.01, 83.75, 71.32], avg: [10.9, 89.7] },
    spatial: { pruned: [7.83, 8.98, 6.94], gap: [80.13, 83.08, 75.09], avg: [9.1, 91.5] } } },
];

/**
 * Figure 4 (p.8), read from the plot (approximate, ±1). Caption names neither model nor split;
 * the 50 % points equal LLaVA-v1.5-7B RefCOCO testA in Table 5 (17.08 / 59.01), the tutorial's inference.
 */
export const FIG4 = {
  baseline: 64.41,
  tokens: [12.3, 18.5, 37.4, 50, 62.5, 78.7, 87.7],
  cls: [3.5, 3.6, 8.8, 17.08, 30.0, 47.3, 51.8],
  gap: [23.4, 31.4, 50.2, 59.01, 64.8, 68.0, 67.3],
};

/** Table 2 (p.4): linear probe top-1 accuracy (%) for position IDs per LLaVA vision-encoder layer. */
export const TABLE2 = [
  { layer: 1, acc: 98.37 }, { layer: 12, acc: 61.92 }, { layer: 17, acc: 7.30 }, { layer: 23, acc: 2.61 },
];

/** Table 1 (p.3): MiniGPTv2, CLS-visual, 99 % tokens kept; * = reproduced by the authors. */
export const TABLE1 = { refFull: 87.35, refPruned: 18.58, gqaFull: 59.6, gqaPruned: 58.77 };

/** Table 3 (p.6): LLaVA-v1.5-7B, adaptive ratios, RefCOCO val/testA/testB. */
export const TABLE3 = {
  full: [56.14, 64.41, 47.52],
  trim: { tokens: 21, pruned: [3.15, 3.69, 3.53], gap: [17.90, 26.30, 21.05] },
  prumerge: { tokens: 25, pruned: [3.56, 3.89, 5.63], gap: [28.70, 30.21, 28.38] },
};

/** Table 6 (p.7): one RTX 4090, batch 1, RefCOCO average, PruMerge+ adaptive ratio (~25 % tokens). */
export const TABLE6 = [
  { name: 'LLaVA-v1.5（不剪枝）', ttft: 101.29, mem: 14.70 },
  { name: 'PruMerge+', ttft: 52.22, mem: 13.96 },
  { name: 'PruMerge+ + GAP', ttft: 52.46, mem: 13.96 },
];

/** Table 8 (p.8): VQA at ratio 0.5 (w/o pruning, CLS-visual, + GAP). */
export const TABLE8 = [
  { model: 'LLaVA-v1.5-7B', gqa: [61.93, 60.43, 61.44], vizwiz: [54.39, 54.00, 53.86], okvqa: [53.44, 53.41, 54.49] },
  { model: 'MiniGPTv2', gqa: [59.56, 57.38, 57.60], vizwiz: [56.04, 55.91, 56.15], okvqa: [57.99, 57.07, 57.65] },
];

/** Registered so the assembler copies this data module. */
export function GapDataNote(_: WidgetProps) {
  return <p className="gap-text">数据来自论文表 1–8 与图 4。</p>;
}
