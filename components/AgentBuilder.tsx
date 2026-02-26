
import React, { useState } from 'react';
import { AIAgent } from '../types';

const PREBUILT_TEMPLATES: AIAgent[] = [
  {
    id: 't1',
    name: 'Legal Advisor',
    description: 'Expert in contract analysis and legal terminology.',
    systemPrompt: 'You are a senior legal counsel specializing in corporate law. Analyze documents for risk factors, liability clauses, and termination conditions. Provide legal summaries in plain language.',
    temperature: 0.1,
    model: 'gemini-3-pro-preview',
    icon: 'fa-scale-balanced'
  },
  {
    id: 't2',
    name: 'Research Assistant',
    description: 'Specializes in scientific synthesis and data extraction.',
    systemPrompt: 'You are a PhD research assistant. Extract methodology, results, and conclusions from scientific papers. Cite evidence using standard academic formats.',
    temperature: 0.5,
    model: 'gemini-3-flash-preview',
    icon: 'fa-microscope'
  }
];

interface AgentBuilderProps {
  onLaunch?: (agent: AIAgent) => void;
}

const AgentBuilder: React.FC<AgentBuilderProps> = ({ onLaunch }) => {
  const [agents, setAgents] = useState<AIAgent[]>(PREBUILT_TEMPLATES);
  const [showForm, setShowForm] = useState(false);
  const [newAgent, setNewAgent] = useState<Partial<AIAgent>>({
    name: '',
    description: '',
    systemPrompt: '',
    temperature: 0.7,
    model: 'gemini-3-flash-preview',
    icon: 'fa-robot'
  });

  const saveAgent = () => {
    if (!newAgent.name) return;
    const agent: AIAgent = {
      ...newAgent as AIAgent,
      id: `a-${Date.now()}`,
    };
    setAgents([agent, ...agents]);
    setShowForm(false);
    setNewAgent({
      name: '',
      description: '',
      systemPrompt: '',
      temperature: 0.7,
      model: 'gemini-3-flash-preview',
      icon: 'fa-robot'
    });
  };

  const deleteAgent = (id: string) => {
    if (window.confirm('Are you sure you want to delete this agent? This action cannot be undone.')) {
      setAgents(agents.filter(a => a.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-2xl font-bold text-slate-800">Custom AI Agents</h3>
          <p className="text-slate-500">Design specialized persona and domain-specific experts for your document workflows.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 flex items-center transition-all"
        >
          <i className={`fa-solid ${showForm ? 'fa-xmark' : 'fa-plus'} mr-2`}></i>
          {showForm ? 'Cancel' : 'Create Agent'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white p-8 rounded-3xl border border-indigo-100 shadow-xl animate-in zoom-in-95 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Agent Name</label>
                <input
                  type="text"
                  value={newAgent.name}
                  onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Audit Expert"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Short Description</label>
                <input
                  type="text"
                  value={newAgent.description}
                  onChange={(e) => setNewAgent({...newAgent, description: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="What does this agent do?"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">LLM Model</label>
                  <select 
                    value={newAgent.model}
                    onChange={(e) => setNewAgent({...newAgent, model: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none"
                  >
                    <option value="gemini-3-flash-preview">Gemini 3 Flash</option>
                    <option value="gemini-3-pro-preview">Gemini 3 Pro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Temperature ({newAgent.temperature})</label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={newAgent.temperature}
                    onChange={(e) => setNewAgent({...newAgent, temperature: parseFloat(e.target.value)})}
                    className="w-full mt-3 accent-indigo-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">System Instruction (Prompt Engineering)</label>
              <textarea
                rows={8}
                value={newAgent.systemPrompt}
                onChange={(e) => setNewAgent({...newAgent, systemPrompt: e.target.value})}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                placeholder="Act as a professional auditor... Look for inconsistencies in..."
              ></textarea>
              <div className="mt-4 flex justify-end">
                <button 
                  onClick={saveAgent}
                  className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-emerald-100"
                >
                  Deploy Agent
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div key={agent.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all group flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 text-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <i className={`fa-solid ${agent.icon}`}></i>
              </div>
              <div className="flex space-x-1">
                <button className="p-2 text-slate-300 hover:text-indigo-600"><i className="fa-solid fa-pen-to-square"></i></button>
                <button 
                  onClick={() => deleteAgent(agent.id)}
                  className="p-2 text-slate-300 hover:text-rose-600 transition-colors"
                >
                  <i className="fa-solid fa-trash-can"></i>
                </button>
              </div>
            </div>
            <h4 className="text-lg font-bold text-slate-800 mb-1">{agent.name}</h4>
            <p className="text-sm text-slate-500 mb-6 line-clamp-2">{agent.description}</p>
            
            <div className="mt-auto pt-6 border-t border-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{agent.model}</span>
              <button 
                onClick={() => onLaunch?.(agent)}
                className="px-4 py-2 bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white text-slate-600 rounded-lg text-xs font-bold transition-all"
              >
                Launch Session
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AgentBuilder;
