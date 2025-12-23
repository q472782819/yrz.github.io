export enum WorkStatus {
  SLACKING = 'SLACKING', // 摸鱼
  NORMAL = 'NORMAL',     // 正常
  FOCUSED = 'FOCUSED',   // 认真
  EMPTY = 'EMPTY'        // 未记录
}

export interface DayLog {
  [hour: number]: WorkStatus;
}

export interface AppData {
  [dateIso: string]: DayLog;
}

export type TabView = 'TRACKER' | 'STATS';

export interface StatusConfig {
  id: WorkStatus;
  label: string;
  color: string;
  icon: string;
  score: number;
}