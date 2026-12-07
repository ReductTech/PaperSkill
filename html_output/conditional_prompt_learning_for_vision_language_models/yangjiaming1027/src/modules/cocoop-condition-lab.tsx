export type LabSample = 'bird' | 'flower' | 'car';
export const labNames: Record<LabSample, string> = { bird: '鸟', flower: '花', car: '汽车' };
export const baseContext = [[.20, .60], [.45, .15], [.70, .35], [.30, .50]];
export const fixedContext = [[.26, .48], [.39, .24], [.62, .41], [.35, .55]];
// A two-dimensional teaching example shared by the image and candidate experiments.
export type PromptSample = 'bird' | 'flower';
const sampleOffsets = { bird: [.12, -.08], flower: [-.10, .15] };
export const offsetFor = (sample: PromptSample) => sampleOffsets[sample];
export const vectorFor = (sample: PromptSample, index: number) =>
  baseContext[index].map((value, axis) => value + sampleOffsets[sample][axis]);
export const formatPair = (values: number[]) => '(' + values.map(value => value.toFixed(2).replace('-', '−')).join(', ') + ')';
export function LabLock() {
  return <svg viewBox="0 0 20 20" width="15" height="15" fill="none" aria-hidden="true"><rect x="4.5" y="8.5" width="11" height="8.5" rx="2.5" stroke="currentColor" strokeWidth="1.5" /><path d="M7 8V5.5a3 3 0 0 1 6 0V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>;
}
