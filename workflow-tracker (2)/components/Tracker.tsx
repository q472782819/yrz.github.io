import React, { useEffect, useRef } from 'react';
import { DayLog, WorkStatus } from '../types';
import { HOURS, STATUS_CONFIGS, getIcon } from '../constants';
import { Clock } from 'lucide-react';

interface TrackerProps {
  currentLog: DayLog;
  onUpdateStatus: (hour: number, status: WorkStatus) => void;
}

export const Tracker: React.FC<TrackerProps> = ({ currentLog, onUpdateStatus }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to current hour on mount
  useEffect(() => {
    if (scrollRef.current) {
      const currentHour = new Date().getHours();
      // Scroll to a bit before the current hour so it's not at the very top
      const offset = Math.max(0, currentHour - 3) * 60; 
      scrollRef.current.scrollTop = offset;
    }
  }, []);

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white"> 
      {/* Note: Removed rounded-2xl and borders as they are now handled by the main App container layout */}
      
      <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-white z-10 sticky top-0">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          <Clock size={20} className="text-indigo-500" />
          时间轴
        </h2>
        <span className="text-xs text-slate-400">点击时间块切换状态</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth pb-24">
        {HOURS.map((hour) => {
          const status = currentLog[hour] || WorkStatus.EMPTY;
          const config = STATUS_CONFIGS[status];
          const isCurrentHour = new Date().getHours() === hour;

          return (
            <div key={hour} className="flex items-center gap-3 group">
              <div className={`w-12 text-right text-sm font-mono ${isCurrentHour ? 'text-indigo-600 font-bold' : 'text-slate-400'}`}>
                {hour.toString().padStart(2, '0')}:00
              </div>
              
              <div className="flex-1 flex gap-1">
                {/* Status Selection Buttons - Inline for quick access */}
                <div className="flex-1 grid grid-cols-3 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-100">
                   {[WorkStatus.SLACKING, WorkStatus.NORMAL, WorkStatus.FOCUSED].map((s) => {
                     const sConf = STATUS_CONFIGS[s];
                     const isActive = status === s;
                     
                     return (
                       <button
                         key={s}
                         onClick={() => onUpdateStatus(hour, isActive ? WorkStatus.EMPTY : s)}
                         className={`
                           relative flex items-center justify-center gap-1.5 py-2 px-1 rounded-lg text-sm font-medium transition-all duration-200
                           ${isActive 
                             ? `${sConf.color} shadow-sm ring-1 ring-black/5` 
                             : 'text-slate-400 hover:bg-white hover:text-slate-600 hover:shadow-sm'
                           }
                         `}
                       >
                         {getIcon(sConf.icon, 14)}
                         <span className="hidden sm:inline">{sConf.label}</span>
                       </button>
                     );
                   })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};