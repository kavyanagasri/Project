
import React from 'react';
import { UserRole, User } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  role: UserRole;
  user?: User;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, role, user }) => {
  const navItems = [
    { id: 'dashboard', icon: 'fa-house', label: 'Dashboard', roles: [UserRole.USER, UserRole.ANALYST, UserRole.ADMIN] },
    { id: 'documents', icon: 'fa-file-lines', label: 'Documents', roles: [UserRole.USER, UserRole.ANALYST, UserRole.ADMIN] },
    { id: 'chat', icon: 'fa-comments', label: 'AI Chat (RAG)', roles: [UserRole.USER, UserRole.ANALYST, UserRole.ADMIN] },
    { id: 'analysis', icon: 'fa-magnifying-glass-chart', label: 'Insights', roles: [UserRole.ANALYST, UserRole.ADMIN] },
    { id: 'agents', icon: 'fa-robot', label: 'Agent Builder', roles: [UserRole.ANALYST, UserRole.ADMIN] },
    { id: 'analytics', icon: 'fa-chart-pie', label: 'Usage Analytics', roles: [UserRole.USER, UserRole.ANALYST, UserRole.ADMIN] },
    { id: 'admin', icon: 'fa-user-gear', label: 'Admin Panel', roles: [UserRole.ADMIN] },
  ];

  const usagePercent = user ? Math.round((user.tokensUsed / user.tokenQuota) * 100) : 45;

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shadow-xl">
      <div className="p-6 flex items-center space-x-3 border-b border-slate-800">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
          <i className="fa-solid fa-brain text-white text-xl"></i>
        </div>
        <span className="text-xl font-bold text-white tracking-tight">DocIntel<span className="text-indigo-400">Pro</span></span>
      </div>

      <nav className="flex-1 mt-6 px-4 space-y-1">
        {navItems
          .filter((item) => item.roles.includes(role))
          .map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                activeTab === item.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <i className={`fa-solid ${item.icon} text-lg ${activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'}`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-4">
        <div className="bg-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-400 uppercase tracking-wider font-bold">Quota Usage</span>
            <span className="text-white">{usagePercent}%</span>
          </div>
          <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-500 h-full transition-all duration-500" 
              style={{ width: `${usagePercent}%` }}
            ></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2">Ends in 12 days</p>
        </div>

        {user && (
          <div className="flex items-center space-x-3 p-2 rounded-xl bg-slate-800/50 border border-slate-800">
            <div className="w-10 h-10 rounded-full bg-indigo-600 overflow-hidden border border-slate-700">
              <img src={`https://picsum.photos/seed/${user.id}/100/100`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
