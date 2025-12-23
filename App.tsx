import React, { useState, useEffect } from 'react';
import { format, addDays, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { AppData, TabView, WorkStatus, DayLog } from './types';
import { Tracker } from './components/Tracker';
import { Statistics } from './components/Statistics';
import { ChevronLeft, ChevronRight, LayoutList, PieChart as PieChartIcon, Calendar } from 'lucide-react';

const STORAGE_KEY = 'workflow_app_data_v1';

const App: React.FC = () => {
  // State
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [data, setData] = useState<AppData>({});
  const [activeTab, setActiveTab] = useState<TabView>('TRACKER');

  // Load data on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse local storage", e);
      }
    }
  }, []);

  // Save data on change
  useEffect(() => {
    if (Object.keys(data).length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
  }, [data]);

  const dateStr = format(currentDate, 'yyyy-MM-dd');
  
  // Get current day's log or empty object
  const currentLog: DayLog = data[dateStr] || {};

  const handleUpdateStatus = (hour: number, status: WorkStatus) => {
    setData(prev => ({
      ...prev,
      [dateStr]: {
        ...prev[dateStr],
        [hour]: status
      }
    }));
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    setCurrentDate(curr => direction === 'prev' ? subDays(curr, 1) : addDays(curr, 1));
  };

  return (
    <div className="min-h-screen bg-slate-200 text-slate-900 font-sans flex items-center justify-center sm:p-6 p-0">
      <div className="w-full max-w-6xl bg-slate-50 h-screen sm:h-[850px] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row border border-slate-300 relative">

        {/* Left Panel: Tracker & Calendar */}
        <div className={`flex-1 flex flex-col min-w-0 bg-white border-r border-slate-200 z-10 transition-all duration-300 ${activeTab === 'STATS' ? 'hidden md:flex' : 'flex'}`}>
            
            {/* Header */}
            <header className="bg-white/90 backdrop-blur px-6 py-5 border-b border-slate-100 flex-shrink-0">
                <div className="flex items-center justify-between mb-4">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center gap-2">
                        WorkFlow
                    </h1>
                    <div className="text-xs font-semibold px-2 py-1 bg-indigo-50 text-indigo-600 rounded-md uppercase tracking-wider">
                        Desktop
                    </div>
                </div>
                
                {/* Date Navigator */}
                <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded-xl border border-slate-200 shadow-inner">
                  <button 
                    onClick={() => navigateDate('prev')}
                    className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-indigo-600 hover:shadow-sm transition-all active:scale-95"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  
                  <div className="flex items-center gap-2 px-2">
                    <Calendar size={18} className="text-indigo-500 opacity-80" />
                    <div className="flex flex-col items-center">
                        <span className="font-semibold text-slate-700 leading-tight">
                        {format(currentDate, 'MM月dd日', { locale: zhCN })}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wide leading-tight">
                        {format(currentDate, 'EEEE', { locale: zhCN })}
                        </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => navigateDate('next')}
                    className="p-2 hover:bg-white rounded-lg text-slate-500 hover:text-indigo-600 hover:shadow-sm transition-all active:scale-95"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
            </header>

            {/* Tracker List */}
            <div className="flex-1 overflow-hidden relative">
                <Tracker currentLog={currentLog} onUpdateStatus={handleUpdateStatus} />
            </div>
        </div>

        {/* Right Panel: Statistics (Hidden on mobile if tracker active, Visible on Desktop always) */}
        <div className={`flex-1 flex flex-col min-w-0 bg-slate-50 ${activeTab === 'TRACKER' ? 'hidden md:flex' : 'flex'}`}>
            <Statistics currentLog={currentLog} allData={data} dateStr={dateStr} />
        </div>

        {/* Mobile Bottom Navigation (Hidden on Desktop) */}
        <nav className="bg-white border-t border-slate-200 pb-safe md:hidden absolute bottom-0 left-0 right-0 z-50">
            <div className="flex justify-around items-center p-2">
            <button
                onClick={() => setActiveTab('TRACKER')}
                className={`flex flex-col items-center gap-1 p-3 flex-1 rounded-xl transition-all ${
                activeTab === 'TRACKER' 
                    ? 'text-indigo-600 bg-indigo-50' 
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
            >
                <LayoutList size={22} strokeWidth={activeTab === 'TRACKER' ? 2.5 : 2} />
                <span className="text-xs font-medium">打卡</span>
            </button>
            
            <div className="w-px h-8 bg-slate-100 mx-2"></div>

            <button
                onClick={() => setActiveTab('STATS')}
                className={`flex flex-col items-center gap-1 p-3 flex-1 rounded-xl transition-all ${
                activeTab === 'STATS' 
                    ? 'text-purple-600 bg-purple-50' 
                    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                }`}
            >
                <PieChartIcon size={22} strokeWidth={activeTab === 'STATS' ? 2.5 : 2} />
                <span className="text-xs font-medium">统计</span>
            </button>
            </div>
        </nav>

      </div>
    </div>
  );
};

export default App;