
import React from 'react';
import { User } from '../types';

interface WorkspaceSelectorProps {
  user: User;
  onSelect: (id: string) => void;
}

const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({ user, onSelect }) => {
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [newHubName, setNewHubName] = React.useState('');
  const [isCreating, setIsCreating] = React.useState(false);
  const [showProfileMenu, setShowProfileMenu] = React.useState(false);

  const handleCreateHub = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHubName.trim()) return;
    
    setIsCreating(true);
    setTimeout(() => {
      setIsCreating(false);
      setShowCreateModal(false);
      onSelect(newHubName);
    }, 1500);
  };

  const hubs = [
    {
      id: 'finance-hub',
      name: 'Financial Audit Hub',
      docs: 24,
      agents: 2,
      health: 98,
      color: 'from-blue-600 to-indigo-600',
      icon: 'fa-file-invoice-dollar',
      tags: ['Risk', 'Tax', 'Compliance']
    },
    {
      id: 'legal-nexus',
      name: 'Legal Nexus',
      docs: 12,
      agents: 1,
      health: 85,
      color: 'from-emerald-600 to-teal-600',
      icon: 'fa-gavel',
      tags: ['Contracts', 'IP', 'M&A']
    },
    {
      id: 'rd-intelligence',
      name: 'R&D Lab Intelligence',
      docs: 156,
      agents: 4,
      health: 92,
      color: 'from-violet-600 to-purple-600',
      icon: 'fa-flask-vial',
      tags: ['Patents', 'Specs', 'Labs']
    },
    {
      id: 'customer-ops',
      name: 'Client Operations',
      docs: 8,
      agents: 2,
      health: 76,
      color: 'from-amber-600 to-orange-600',
      icon: 'fa-user-group',
      tags: ['Feedback', 'Support', 'CRM']
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Profile Menu for Workspace Selector */}
      <div className="absolute top-8 right-8 z-50">
        <div className="relative">
          <button 
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className={`flex items-center space-x-3 p-2 rounded-2xl transition-all ${showProfileMenu ? 'bg-white shadow-lg ring-1 ring-slate-200' : 'hover:bg-white hover:shadow-md'}`}
          >
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-800">{user.name}</p>
              <p className="text-[10px] text-slate-500">{user.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 border-2 border-white shadow-sm overflow-hidden">
              <img src={`https://picsum.photos/seed/${user.id}/100/100`} alt="Avatar" className="w-full h-full object-cover" />
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-48 bg-white border border-slate-100 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="p-2">
                <button 
                  onClick={() => window.location.reload()} 
                  className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center font-bold"
                >
                  <i className="fa-solid fa-right-from-bracket mr-3 w-4"></i> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Decorative Background */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-[-20%] left-[-20%] w-[100%] h-[100%] bg-indigo-600 rounded-full blur-[200px]"></div>
      </div>

      <div className="max-w-6xl w-full relative z-10">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-indigo-100">
              <i className="fa-solid fa-brain text-white text-2xl"></i>
            </div>
            <span className="text-2xl font-black text-slate-900 tracking-tight uppercase">DocIntel<span className="text-indigo-600">Pro</span></span>
          </div>
          <h2 className="text-4xl font-bold text-slate-900 mb-2">Welcome Back, {user.name.split(' ')[0]}</h2>
          <p className="text-slate-500 font-medium">Please select a Knowledge Hub to initialize your session.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {hubs.map((hub) => (
            <button
              key={hub.id}
              onClick={() => onSelect(hub.name)}
              className="group bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 text-left relative overflow-hidden"
            >
              {/* Hub Gradient Icon */}
              <div className={`w-14 h-14 bg-gradient-to-br ${hub.color} rounded-2xl flex items-center justify-center text-white text-2xl mb-8 shadow-lg group-hover:scale-110 transition-transform`}>
                <i className={`fa-solid ${hub.icon}`}></i>
              </div>

              <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-indigo-600 transition-colors">{hub.name}</h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <span>Documents</span>
                  <span className="text-slate-700">{hub.docs}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <span>AI Health</span>
                  <span className={`${hub.health > 90 ? 'text-emerald-500' : 'text-amber-500'}`}>{hub.health}%</span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-2">
                {hub.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 bg-slate-50 text-[10px] font-bold text-slate-500 rounded-lg border border-slate-100 uppercase tracking-tighter">
                    {tag}
                  </span>
                ))}
              </div>

              {/* Enter Button Indicator */}
              <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-lg">
                  <i className="fa-solid fa-arrow-right"></i>
                </div>
              </div>
            </button>
          ))}
          
          {/* Create New Workspace */}
          <button 
            onClick={() => setShowCreateModal(true)}
            className="p-8 rounded-[2.5rem] border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex flex-col items-center justify-center group"
          >
            <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all mb-4">
              <i className="fa-solid fa-plus text-xl"></i>
            </div>
            <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600">Initialize Hub</span>
          </button>
        </div>

        {/* Create Hub Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8">
                <div className="flex items-center space-x-3 mb-6">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <i className="fa-solid fa-plus"></i>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">Initialize New Hub</h3>
                </div>
                <form onSubmit={handleCreateHub} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Hub Name</label>
                    <input 
                      autoFocus
                      required
                      type="text"
                      value={newHubName}
                      onChange={(e) => setNewHubName(e.target.value)}
                      placeholder="e.g. Project Phoenix"
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button 
                      type="button"
                      onClick={() => setShowCreateModal(false)}
                      className="flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={isCreating}
                      className="flex-[2] py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all flex items-center justify-center"
                    >
                      {isCreating ? <i className="fa-solid fa-circle-notch fa-spin mr-2"></i> : null}
                      {isCreating ? 'Initializing...' : 'Create Hub'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        <div className="mt-16 flex items-center justify-center space-x-12 opacity-40">
           <div className="flex items-center space-x-2 grayscale">
              <i className="fa-solid fa-shield-halved text-sm"></i>
              <span className="text-[10px] font-bold uppercase">SOC2 Type II</span>
           </div>
           <div className="flex items-center space-x-2 grayscale">
              <i className="fa-solid fa-lock text-sm"></i>
              <span className="text-[10px] font-bold uppercase">AES-256 Encrypted</span>
           </div>
           <div className="flex items-center space-x-2 grayscale">
              <i className="fa-solid fa-microchip text-sm"></i>
              <span className="text-[10px] font-bold uppercase">Multi-LLM Engine</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceSelector;
