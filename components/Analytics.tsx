
import React, { useMemo, useState } from 'react';
import { User, Document } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface AnalyticsProps {
  user: User;
  documents: Document[];
}

const Analytics: React.FC<AnalyticsProps> = ({ user, documents }) => {
  const [activeMetric, setActiveMetric] = useState<'tokens' | 'cost'>('tokens');
  const [tokenRate, setTokenRate] = useState(0.02); // $0.02 per 1k tokens ($20 per 1M)
  const [isEditingRate, setIsEditingRate] = useState(false);

  // Generate slightly dynamic historical data based on current usage
  const chartData = useMemo(() => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const historyItem = user.tokenHistory.find(h => h.date === dateStr);
      const usage = historyItem ? historyItem.usage : 0;
      last7Days.push({
        day: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        tokens: usage,
        cost: parseFloat((usage / 1000 * tokenRate).toFixed(4))
      });
    }
    return last7Days;
  }, [user.tokenHistory, tokenRate]);

  const estimatedCost = (user.tokensUsed / 1000 * tokenRate).toFixed(2);
  const avgResponseTime = (1.1 + (Math.random() * 0.3)).toFixed(1);
  const usagePercent = Math.round((user.tokensUsed / user.tokenQuota) * 100);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1">
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-4">Total Tokens</h3>
          <p className="text-3xl font-bold text-slate-800 mb-2">
            {user.tokensUsed.toLocaleString()} 
            <span className="text-sm font-normal text-slate-400"> / {(user.tokenQuota / 1000)}k</span>
          </p>
          <div className="w-full bg-slate-100 rounded-full h-2 mb-4 overflow-hidden">
            <div 
              className="bg-indigo-600 h-2 rounded-full transition-all duration-700" 
              style={{ width: `${usagePercent}%` }}
            ></div>
          </div>
          <p className="text-xs text-slate-500 flex items-center">
            <i className="fa-solid fa-arrow-trend-up text-emerald-500 mr-1"></i>
            {usagePercent}% of monthly quota consumed
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Estimated Cost</h3>
            <button 
              onClick={() => setIsEditingRate(!isEditingRate)}
              className="text-indigo-600 hover:text-indigo-800 text-[10px] font-bold uppercase tracking-wider"
            >
              {isEditingRate ? 'Save' : 'Edit Rate'}
            </button>
          </div>
          <p className="text-3xl font-bold text-slate-800 mb-2">${estimatedCost}</p>
          
          {isEditingRate ? (
            <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Rate per 1k Tokens ($)</label>
              <input 
                type="number" 
                step="0.001"
                value={tokenRate}
                onChange={(e) => setTokenRate(parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ) : (
            <p className="text-xs text-slate-500 mt-4">
              Tier: <span className="font-bold text-indigo-600">Enterprise Professional</span> (${tokenRate} / 1k tokens)
            </p>
          )}
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1">
          <h3 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-4">Avg. Response Time</h3>
          <p className="text-3xl font-bold text-slate-800 mb-2">{avgResponseTime}s</p>
          <div className="flex space-x-1 mt-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div 
                key={i} 
                className={`flex-1 h-1 rounded ${i < 5 ? 'bg-emerald-400' : 'bg-emerald-100'}`}
              ></div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">Optimal latency across {documents.length} sources</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h3 className="font-bold text-xl text-slate-800">Operational Performance</h3>
            <p className="text-sm text-slate-500">Resource allocation vs Request volume over 7 days</p>
          </div>
          <div className="flex bg-slate-50 p-1 rounded-xl">
            <button 
              onClick={() => setActiveMetric('tokens')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeMetric === 'tokens' 
                  ? 'bg-white shadow-sm text-indigo-600' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Tokens
            </button>
            <button 
              onClick={() => setActiveMetric('cost')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeMetric === 'cost' 
                  ? 'bg-white shadow-sm text-emerald-600' 
                  : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Cost
            </button>
          </div>
        </div>
        
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={activeMetric === 'tokens' ? '#4f46e5' : '#10b981'} stopOpacity={0.1}/>
                  <stop offset="95%" stopColor={activeMetric === 'tokens' ? '#4f46e5' : '#10b981'} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 12, fill: '#94a3b8' }} 
                tickFormatter={(value) => activeMetric === 'cost' ? `$${value}` : value}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                formatter={(value: any) => [activeMetric === 'cost' ? `$${value}` : value, activeMetric === 'cost' ? 'Cost' : 'Tokens']}
              />
              <Area 
                type="monotone" 
                dataKey={activeMetric} 
                stroke={activeMetric === 'tokens' ? '#4f46e5' : '#10b981'} 
                fillOpacity={1} 
                fill="url(#colorMetric)" 
                strokeWidth={3} 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-800">Audit Logs</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {[
            { action: 'Doc Uploaded', user: user.name, time: '2 hours ago', status: 'Success' },
            { action: 'Query Executed', user: user.name, time: '5 hours ago', status: 'Success' },
            { action: 'Agent Created', user: 'System', time: '1 day ago', status: 'Warning' },
            { action: 'API Key Rotated', user: 'Admin', time: '2 days ago', status: 'Success' },
          ].map((log, i) => (
            <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
              <div className="flex items-center space-x-4">
                <div className={`w-2 h-2 rounded-full ${log.status === 'Success' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                <div>
                  <p className="text-sm font-bold text-slate-700">{log.action}</p>
                  <p className="text-xs text-slate-500">By {log.user}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 font-medium">{log.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
