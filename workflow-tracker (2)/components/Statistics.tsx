import React, { useState, useMemo } from 'react';
import { DayLog, WorkStatus, AppData } from '../types';
import { STATUS_CONFIGS, getIcon } from '../constants';
import { generateDailyAnalysis } from '../services/geminiService';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend 
} from 'recharts';
import { Sparkles, Loader2, Award, AlertCircle, TrendingUp } from 'lucide-react';
import { format, subDays, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface StatisticsProps {
  currentLog: DayLog;
  allData: AppData;
  dateStr: string;
}

export const Statistics: React.FC<StatisticsProps> = ({ currentLog, allData, dateStr }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Calculate Daily Stats
  const stats = useMemo(() => {
    let slacking = 0;
    let normal = 0;
    let focused = 0;
    let totalRecorded = 0;
    let totalScore = 0;

    (Object.values(currentLog) as WorkStatus[]).forEach((status) => {
      if (status === WorkStatus.SLACKING) slacking++;
      if (status === WorkStatus.NORMAL) normal++;
      if (status === WorkStatus.FOCUSED) focused++;
      
      if (status !== WorkStatus.EMPTY) {
        totalRecorded++;
        totalScore += STATUS_CONFIGS[status].score;
      }
    });

    const focusScore = totalRecorded > 0 ? Math.round((totalScore / (totalRecorded * 2)) * 100) : 0;

    return { slacking, normal, focused, totalRecorded, focusScore };
  }, [currentLog]);

  // Calculate History Stats (Last 7 Days)
  const historyData = useMemo(() => {
    const data = [];
    const today = parseISO(dateStr);
    
    for (let i = 6; i >= 0; i--) {
      const d = subDays(today, i);
      const dStr = format(d, 'yyyy-MM-dd');
      const log = allData[dStr] || {};
      
      let slacking = 0;
      let normal = 0;
      let focused = 0;
      
      Object.values(log).forEach((status) => {
        if (status === WorkStatus.SLACKING) slacking++;
        if (status === WorkStatus.NORMAL) normal++;
        if (status === WorkStatus.FOCUSED) focused++;
      });

      data.push({
        date: format(d, 'MM/dd'),
        '摸鱼': slacking,
        '正常': normal,
        '认真': focused,
      });
    }
    return data;
  }, [allData, dateStr]);

  const pieChartData = [
    { name: '摸鱼', value: stats.slacking, color: '#34d399' }, // emerald-400
    { name: '正常', value: stats.normal, color: '#60a5fa' },   // blue-400
    { name: '认真', value: stats.focused, color: '#f43f5e' },  // rose-500
  ].filter(d => d.value > 0);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await generateDailyAnalysis(dateStr, currentLog);
    setAnalysis(result);
    setLoading(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-rose-500';
    if (score >= 50) return 'text-blue-500';
    return 'text-emerald-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return '效率爆表';
    if (score >= 50) return '稳扎稳打';
    return '快乐摸鱼';
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6 bg-slate-50/50">
      <div className="flex items-center justify-between">
         <h2 className="text-xl font-bold text-slate-800">数据统计</h2>
         <span className="text-sm text-slate-400">{dateStr}</span>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
          <div className="flex items-center gap-2 text-slate-500 mb-2">
            <Award size={18} />
            <span className="text-sm font-medium">专注指数</span>
          </div>
          <div>
            <span className={`text-4xl font-bold ${getScoreColor(stats.focusScore)}`}>
              {stats.focusScore}
            </span>
            <span className="text-sm text-slate-400 ml-1">/ 100</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">{getScoreLabel(stats.focusScore)}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between">
           <div className="flex items-center gap-2 text-slate-500 mb-2">
            <AlertCircle size={18} />
            <span className="text-sm font-medium">已记录</span>
          </div>
          <div>
            <span className="text-4xl font-bold text-slate-700">{stats.totalRecorded}</span>
            <span className="text-sm text-slate-400 ml-1">小时</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">
             {24 - stats.totalRecorded} 小时未记录
          </div>
        </div>
      </div>

      {/* Daily Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold text-slate-800 mb-6">今日分配</h3>
        {stats.totalRecorded > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
                {pieChartData.map(d => (
                    <div key={d.name} className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
                        <span className="text-sm text-slate-600 font-medium">{d.name}</span>
                        <span className="text-xs text-slate-400">({d.value}h)</span>
                    </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-slate-400 text-sm bg-slate-50 rounded-xl border border-dashed border-slate-200">
            暂无数据，请先打卡
          </div>
        )}
      </div>

       {/* History Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-6">
            <TrendingUp size={20} className="text-indigo-500"/>
            <h3 className="text-lg font-semibold text-slate-800">近7天趋势</h3>
        </div>
        
        <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                    <Tooltip 
                        cursor={{fill: '#f8fafc'}}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                    <Bar dataKey="摸鱼" stackId="a" fill="#34d399" radius={[0, 0, 4, 4]} barSize={20} />
                    <Bar dataKey="正常" stackId="a" fill="#60a5fa" radius={[0, 0, 0, 0]} barSize={20} />
                    <Bar dataKey="认真" stackId="a" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* AI Analysis */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden">
        <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                    <Sparkles size={20} className="text-yellow-300" />
                    AI 每日点评
                </h3>
            </div>
            
            {analysis ? (
                <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 text-sm leading-relaxed border border-white/20">
                    {analysis}
                </div>
            ) : (
                <p className="text-indigo-100 text-sm mb-4">
                    让 AI 根据你的打卡记录，分析今天的状态并给出建议。
                </p>
            )}

            <button
                onClick={handleAnalyze}
                disabled={loading || stats.totalRecorded === 0}
                className="mt-4 w-full bg-white text-indigo-600 py-3 rounded-xl font-semibold text-sm hover:bg-indigo-50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
                {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                {analysis ? '重新生成' : '开始分析'}
            </button>
        </div>
        
        {/* Background Decor */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl"></div>
      </div>
      
      {/* Spacer for bottom nav on mobile */}
      <div className="h-16 md:hidden"></div>
    </div>
  );
};