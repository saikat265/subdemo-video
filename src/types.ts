export type MouthState = 'closed' | 'small' | 'open' | 'wide';

export interface LipSyncData {
  fps: number;
  totalFrames: number;
  durationSec: number;
  frames: MouthState[];
}

export type CharacterType = 'khoka' | 'abba' | 'amma' | 'uncle' | 'manager';

export type CharacterPose =
  | 'idle'
  | 'speaking'
  | 'filling_forms'
  | 'ironing'
  | 'cycling'
  | 'chest_pain'
  | 'slumped_counter'
  | 'crying'
  | 'shaving'
  | 'holding_notebook'
  | 'walking';

export type LocationType =
  | 'dhaka_mess'
  | 'rural_bazaar_shop'
  | 'rural_home'
  | 'hospital_exterior'
  | 'office_street'
  | 'bank'
  | 'notebook_macro'
  | 'mirror_reflection';

export interface TimelineCue {
  startFrame: number;
  endFrame: number;
  text: string;
  location: LocationType;
  lighting: 'day' | 'night' | 'dusk' | 'dawn' | 'dramatically_lit';
  mood: 'sad' | 'nostalgic' | 'tragic' | 'hopeful' | 'contemplative';
  character: CharacterType;
  action: CharacterPose;
  cameraAngle: 'wide_shot' | 'medium_shot' | 'close_up' | 'extreme_close_up';
  props: string[];
}
