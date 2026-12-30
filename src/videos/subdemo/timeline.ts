export const FPS = 30;
export const WIDTH = 720;
export const HEIGHT = 1280;
export const DURATION = 300;

// shot boundaries in global frames (30 fps)
export const SHOTS = {
  s1: {from: 0, dur: 100, kind: 'ext-wide'},
  s2: {from: 100, dur: 91, kind: 'int-home'},
  s3: {from: 191, dur: 54, kind: 'ext-close'},
  s4: {from: 245, dur: 55, kind: 'int-locked'},
} as const;

export type Caption = {
  text: string;
  from: number;
  to: number;
};

// synced to the edge-tts word boundaries (see subdemo_work/audio/voice_words.json)
export const CAPTIONS: Caption[] = [
  {text: 'If you', from: 2, to: 15},
  {text: 'think', from: 11, to: 23},
  {text: 'this is', from: 19, to: 34},
  {text: 'just a', from: 30, to: 45},
  {text: 'steel door...', from: 41, to: 69},
  {text: 'think again.', from: 71, to: 97},
  {text: "It's a", from: 120, to: 134},
  {text: 'home for', from: 129, to: 147},
  {text: '30 days.', from: 143, to: 176},
  {text: 'Step inside,', from: 198, to: 235},
  {text: 'and it', from: 237, to: 245},
  {text: 'locks', from: 245, to: 255},
  {text: 'behind you.', from: 256, to: 281},
];

// the hatch clunk lands just after the cut to shot 4
export const CLUNK_FRAME = 247;
