export interface CharacterParams {
  jeans: string; top: string; hairColor: string; skin: string;
  hairLength: number; height: number; build: number;
  stride: number; speed: number; armSwing: number; hipSway: number; bounce: number; lean: number;
}
export const DEFAULTS: CharacterParams = {
  jeans: '#2e4a73', top: '#e8e2d6', hairColor: '#241612', skin: '#c98a64',
  hairLength: 0.62, height: 1.0, build: 1.0,
  stride: 0.62, speed: 1.0, armSwing: 0.55, hipSway: 0.5, bounce: 0.45, lean: 0.18,
};
export const PRESETS: { name: string; note: string; patch: Partial<CharacterParams> }[] = [
  { name: '01 · Base body', note: 'the table of numbers', patch: { ...DEFAULTS } },
  { name: '02 · Black jeans', note: 'jeans: #14161c', patch: { jeans: '#14161c' } },
  { name: '03 · Red top', note: 'top: #c1272d', patch: { jeans: '#14161c', top: '#c1272d' } },
  { name: '04 · Longer hair', note: 'hairLength: 1.00', patch: { jeans: '#14161c', top: '#c1272d', hairLength: 1 } },
  { name: '05 · Silver hair', note: 'hair: #c9ccd4', patch: { jeans: '#14161c', top: '#c1272d', hairLength: 1, hairColor: '#c9ccd4' } },
  { name: '06 · Runway walk', note: 'six walk numbers up', patch: { jeans: '#14161c', top: '#c1272d', hairLength: 1, hairColor: '#c9ccd4', stride: 0.9, speed: 1.25, armSwing: 0.8, hipSway: 0.85, bounce: 0.6, lean: 0.1 } },
];
