import { WorkStatus, StatusConfig } from './types';
import { Coffee, Briefcase, Zap, CircleDashed } from 'lucide-react';
import React from 'react';

export const STATUS_CONFIGS: Record<WorkStatus, StatusConfig> = {
  [WorkStatus.EMPTY]: {
    id: WorkStatus.EMPTY,
    label: '未记录',
    color: 'bg-slate-100 text-slate-400 border-slate-200',
    icon: 'CircleDashed',
    score: 0,
  },
  [WorkStatus.SLACKING]: {
    id: WorkStatus.SLACKING,
    label: '摸鱼',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200',
    icon: 'Coffee',
    score: 0,
  },
  [WorkStatus.NORMAL]: {
    id: WorkStatus.NORMAL,
    label: '正常',
    color: 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200',
    icon: 'Briefcase',
    score: 1,
  },
  [WorkStatus.FOCUSED]: {
    id: WorkStatus.FOCUSED,
    label: '认真',
    color: 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200',
    icon: 'Zap',
    score: 2,
  },
};

export const HOURS = Array.from({ length: 24 }, (_, i) => i);

export const getIcon = (name: string, size = 18) => {
  switch (name) {
    case 'Coffee': return <Coffee size={size} />;
    case 'Briefcase': return <Briefcase size={size} />;
    case 'Zap': return <Zap size={size} />;
    default: return <CircleDashed size={size} />;
  }
};