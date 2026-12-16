export type WorshipPosture = 'kneeling' | 'courtyard' | 'canopy' | 'balcony';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export interface ShrineState {
  posture: WorshipPosture;
  timeOfDay: TimeOfDay;
  lampsLit: boolean;
  incenseLit: boolean;
  flowersOffered: number; // 0..3 batches of lotus & jasmine offerings
  audioEnabled: boolean;
  audioVolume: number; // 0..1
  bowTrigger: number;
}

export interface HoverTargetInfo {
  id: 'lamps' | 'altar' | 'censer' | 'doors' | 'canopy';
  title: string;
  hint: string;
}
