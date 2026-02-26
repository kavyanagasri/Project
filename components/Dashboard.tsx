
import React, { useMemo } from 'react';
import { User, Document } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  user: User;
  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onTokenUsage?: (count: number) => void;
  addNotification?: (text: string, type: 'success' | 'warning' | 'info' | 'error') => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  documents, 
  setDocuments,
  setActiveTab, 
  searchQuery, 
  setSearchQuery,
  onTokenUsage,
  addNotification
}) => {
  const [activeActionMenu, setActiveActionMenu] = React.useState<string | null>(null);

  const deleteDocument = (id: string) => {
    const docToDelete = documents.find(d => d.id === id);
    setDocuments(prev => prev.filter(d => d.id !== id));
    setActiveActionMenu(null);
    if (docToDelete) {
      addNotification?.(`Document '${docToDelete.title}' removed from repository.`, 'info');
    }
  };

  React.useEffect(() => {
    const handleClickOutside = () => setActiveActionMenu(null);
    if (activeActionMenu) {
      window.addEventListener('click', handleClickOutside);
    }
    return () => window.removeEventListener('click', handleClickOutside);
  }, [activeActionMenu]);

  const stats = [
    { id: 'documents', label: 'Documents', value: documents.length, icon: 'fa-file-lines', color: 'bg-blue-500', trend: '+2 this week' },
    { id: 'chat', label: 'AI Chat', value: 124, icon: 'fa-comments', color: 'bg-indigo-500', trend: '+18% vs last month' },
    { id: 'analytics', label: 'Tokens Used', value: `${(user.tokensUsed / 1000).toFixed(1)}k`, icon: 'fa-bolt', color: 'bg-amber-500', trend: `Budget: ${(user.tokenQuota / 1000).toFixed(0)}k` },
    { id: 'agents', label: 'Active Agents', value: 3, icon: 'fa-robot', color: 'bg-emerald-500', trend: 'Normal status' },
  ];

  const chartData = useMemo(() => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const historyItem = user.tokenHistory.find(h => h.date === dateStr);
      last7Days.push({
        name: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        usage: historyItem ? historyItem.usage : 0,
        fullDate: dateStr
      });
    }
    return last7Days;
  }, [user.tokenHistory]);

  const filteredDocs = documents.filter(doc => 
    doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div 
            key={stat.id} 
            onClick={() => setActiveTab(stat.id)}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group select-none relative"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform`}>
                <i className={`fa-solid ${stat.icon}`}></i>
              </div>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-lg uppercase tracking-wider">{stat.trend}</span>
            </div>
            <h3 className="text-slate-500 text-sm font-medium">{stat.label}</h3>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Usage Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-slate-800">Token Consumption History</h3>
            <select className="bg-slate-50 border border-slate-200 text-xs rounded-lg px-2 py-1 outline-none">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="usage" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fullDate === new Date().toISOString().split('T')[0] ? '#4f46e5' : '#c7d2fe'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="font-bold text-slate-800 mb-6">Quick Actions</h3>
          <div className="space-y-4">
            <button 
              onClick={() => setActiveTab('documents')}
              className="w-full flex items-center p-4 rounded-xl border border-slate-100 hover:bg-indigo-50 hover:border-indigo-100 transition-all group"
            >
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mr-4 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-cloud-arrow-up"></i>
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-800">Upload Data</p>
                <p className="text-xs text-slate-500">Analyze new documents</p>
              </div>
              <i className="fa-solid fa-chevron-right ml-auto text-slate-300"></i>
            </button>

            <button 
              onClick={() => setActiveTab('chat')}
              className="w-full flex items-center p-4 rounded-xl border border-slate-100 hover:bg-indigo-50 hover:border-indigo-100 transition-all group"
            >
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mr-4 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-comment-dots"></i>
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-800">New Query</p>
                <p className="text-xs text-slate-500">Ask your documents</p>
              </div>
              <i className="fa-solid fa-chevron-right ml-auto text-slate-300"></i>
            </button>

            <button 
              onClick={() => setActiveTab('documents')}
              className="w-full flex items-center p-4 rounded-xl border border-slate-100 hover:bg-amber-50 hover:border-amber-100 transition-all group"
            >
              <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center text-amber-600 mr-4 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-wand-magic-sparkles"></i>
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-slate-800">Summarize</p>
                <p className="text-xs text-slate-500">Extract key insights</p>
              </div>
              <i className="fa-solid fa-chevron-right ml-auto text-slate-300"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Documents Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <h3 className="font-bold text-slate-800">
            {searchQuery ? `Search Results for "${searchQuery}"` : 'Recent Documents'}
          </h3>
          <div className="flex items-center space-x-4 w-full md:w-auto">
            <div className="flex items-center bg-slate-50 rounded-xl px-4 py-2 w-full md:w-64 border border-slate-100">
              <i className="fa-solid fa-magnifying-glass text-slate-400 mr-2 text-xs"></i>
              <input 
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none focus:ring-0 text-xs w-full placeholder-slate-400"
              />
            </div>
            <button 
              onClick={() => setActiveTab('documents')}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors whitespace-nowrap"
            >
              View All
            </button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                <th className="px-6 py-4">Filename</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Upload Date</th>
                <th className="px-6 py-4">Tags</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDocs.slice(0, 5).map((doc) => (
                <tr 
                  key={doc.id} 
                  onClick={() => setActiveTab('documents')}
                  className="hover:bg-slate-50 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                        doc.fileType === 'pdf' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        <i className={`fa-solid ${doc.fileType === 'pdf' ? 'fa-file-pdf' : 'fa-file-word'}`}></i>
                      </div>
                      <span className="text-sm font-semibold text-slate-700 group-hover:text-indigo-600 transition-colors">{doc.filename}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{doc.uploadDate}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      {doc.tags.map((tag, idx) => (
                        <span key={idx} className="bg-slate-100 px-2 py-0.5 rounded text-[10px] text-slate-500 font-medium">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 relative">
                    <button 
                      onClick={(e) => { 
                        e.stopPropagation(); 
                        setActiveActionMenu(activeActionMenu === doc.id ? null : doc.id);
                      }} 
                      className={`p-1 transition-colors rounded-lg ${activeActionMenu === doc.id ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}
                    >
                      <i className="fa-solid fa-ellipsis-vertical"></i>
                    </button>

                    {activeActionMenu === doc.id && (
                      <div className="absolute right-6 top-12 w-40 bg-white border border-slate-100 shadow-xl rounded-xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab('documents');
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-slate-600 hover:bg-slate-50 flex items-center"
                        >
                          <i className="fa-solid fa-wand-magic-sparkles mr-2 text-indigo-500"></i>
                          Summarize
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteDocument(doc.id);
                          }}
                          className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center"
                        >
                          <i className="fa-solid fa-trash-can mr-2"></i>
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {filteredDocs.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-slate-400 italic">
                    {searchQuery ? `No matches found for "${searchQuery}"` : "No recent documents found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
