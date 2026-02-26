
import React, { useState } from 'react';
import { User, UserRole, Notification } from '../types';

interface HeaderProps {
  user: User;
  activeTab: string;
  setActiveTab?: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onLogout?: () => void;
  notifications: Notification[];
  onMarkRead: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  user, 
  activeTab, 
  setActiveTab, 
  searchQuery, 
  setSearchQuery, 
  onLogout,
  notifications,
  onMarkRead
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getTitle = () => {
    return activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-40 sticky top-0">
      <div className="flex items-center space-x-4">
        <h1 className="text-xl font-bold text-slate-800">{getTitle()}</h1>
        <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-1.5 w-64">
          <i className="fa-solid fa-magnifying-glass text-slate-400 mr-2 text-sm"></i>
          <input
            type="text"
            placeholder="Search across docs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none focus:ring-0 text-sm w-full placeholder-slate-400"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-slate-400 hover:text-slate-600 mr-1"
            >
              <i className="fa-solid fa-circle-xmark"></i>
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-6">
        {/* Admin Badge Symbol */}
        <div 
          onClick={() => user.role === UserRole.ADMIN && setActiveTab?.('admin')}
          className={`flex items-center space-x-2 px-3 py-1 rounded-full border transition-all cursor-pointer ${
            user.role === UserRole.ADMIN 
              ? 'bg-indigo-50 border-indigo-100 hover:bg-indigo-100 shadow-sm' 
              : 'bg-slate-50 border-slate-100'
          }`}
          title={user.role === UserRole.ADMIN ? "Go to Admin Panel" : ""}
        >
          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-semibold text-indigo-700 uppercase tracking-widest">{user.role}</span>
        </div>
        
        {/* Notification Symbol Toggle */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
              if (!showNotifications) {
                onMarkRead();
              }
            }}
            className={`relative text-slate-500 hover:text-indigo-600 transition-all p-2 rounded-xl ${showNotifications ? 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100' : 'hover:bg-slate-50'}`}
          >
            <i className="fa-solid fa-bell text-lg"></i>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white shadow-sm font-bold animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-100 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
              <div className="p-4 border-b border-slate-50 bg-slate-50/50 flex justify-between items-center">
                <span className="font-bold text-slate-800 text-sm">Activity Feed</span>
                <div className="flex items-center space-x-2">
                  {unreadCount > 0 && <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">New</span>}
                  <button 
                    onClick={() => setShowNotifications(false)}
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <i className="fa-solid fa-xmark"></i>
                  </button>
                </div>
              </div>
              <div className="divide-y divide-slate-50 max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <i className="fa-solid fa-bell-slash text-slate-200 text-3xl mb-2"></i>
                    <p className="text-xs text-slate-400">No notifications yet</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer group relative ${!n.read ? 'bg-indigo-50/30' : ''}`}>
                      {!n.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500"></div>}
                      <div className="flex items-start space-x-3">
                        <div className={`mt-0.5 w-2 h-2 rounded-full flex-shrink-0 ${
                          n.type === 'success' ? 'bg-emerald-500' : 
                          n.type === 'warning' ? 'bg-amber-500' : 
                          n.type === 'error' ? 'bg-rose-500' : 'bg-indigo-500'
                        }`}></div>
                        <div>
                          <p className={`text-xs leading-tight mb-1 group-hover:text-indigo-600 transition-colors ${!n.read ? 'font-bold text-slate-800' : 'text-slate-600'}`}>{n.text}</p>
                          <span className="text-[10px] text-slate-400">{n.time}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <button 
                onClick={() => { setActiveTab?.('analytics'); setShowNotifications(false); }}
                className="w-full py-3 bg-slate-50 text-[10px] font-bold text-slate-500 hover:text-indigo-600 transition-colors uppercase tracking-widest border-t border-slate-100"
              >
                View full audit logs
              </button>
            </div>
          )}
        </div>

        {/* Profile Symbol Toggle */}
        <div className="relative flex items-center space-x-3 pl-6 border-l border-slate-200">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">{user.name}</p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>
          <button 
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className={`w-10 h-10 rounded-full bg-slate-100 overflow-hidden ring-2 transition-all p-0 border-none outline-none ${
              showProfileMenu ? 'ring-indigo-600' : 'ring-indigo-50 hover:ring-indigo-300'
            }`}
          >
            <img src={`https://picsum.photos/seed/${user.id}/100/100`} alt="Avatar" className="w-full h-full object-cover" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-full mt-3 w-56 bg-white border border-slate-100 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 z-50">
              <div className="p-3 bg-slate-50 border-b border-slate-100 flex items-center space-x-3">
                 <img src={`https://picsum.photos/seed/${user.id}/100/100`} alt="Avatar" className="w-8 h-8 rounded-full border border-slate-200" />
                 <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{user.email}</p>
                 </div>
              </div>
              <div className="p-2 space-y-1">
                <button 
                  onClick={() => { setActiveTab?.('analytics'); setShowProfileMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors flex items-center"
                >
                  <i className="fa-solid fa-user-circle mr-3 w-4 text-slate-400"></i> Account Profile
                </button>
                <button 
                  onClick={() => { setActiveTab?.('admin'); setShowProfileMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors flex items-center"
                >
                  <i className="fa-solid fa-gear mr-3 w-4 text-slate-400"></i> Settings
                </button>
                <div className="h-px bg-slate-100 my-1 mx-2"></div>
                <button 
                  onClick={() => { onLogout?.(); setShowProfileMenu(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center font-bold"
                >
                  <i className="fa-solid fa-right-from-bracket mr-3 w-4"></i> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
