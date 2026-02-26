
import React, { useState } from 'react';

interface AdminSettingsProps {
  addNotification?: (text: string, type: 'success' | 'warning' | 'info' | 'error') => void;
}

const AdminSettings: React.FC<AdminSettingsProps> = ({ addNotification }) => {
  const [activeModel, setActiveModel] = useState('gemini-3-flash-preview');
  const [chunkSize, setChunkSize] = useState(1000);
  const [overlap, setOverlap] = useState(200);
  const [enforceRBAC, setEnforceRBAC] = useState(true);
  const [piiRedaction, setPiiRedaction] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleApply = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      addNotification?.('System configuration updated successfully.', 'success');
    }, 1000);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to reset all settings to their default values?')) {
      setActiveModel('gemini-3-flash-preview');
      setChunkSize(1000);
      setOverlap(200);
      setEnforceRBAC(true);
      setPiiRedaction(false);
      addNotification?.('Settings have been reset to system defaults.', 'info');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h3 className="text-2xl font-bold text-slate-800">System Configuration</h3>
        <p className="text-slate-500">Manage infrastructure, LLM endpoints, and processing logic.</p>
      </div>

      {/* Model Selection */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <h4 className="font-bold text-slate-800 mb-6 flex items-center">
          <i className="fa-solid fa-microchip text-indigo-600 mr-3"></i>
          LLM Engine
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', desc: 'Fast, cost-efficient, great for simple extraction' },
            { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro', desc: 'Advanced reasoning, best for complex analysis' },
            { id: 'claude-3-opus', name: 'Claude 3 Opus', desc: 'Enterprise Grade (External Connector)' },
            { id: 'llama-3-local', name: 'Llama 3 (Ollama)', desc: 'Self-hosted privacy-focused inference' },
          ].map((model) => (
            <div 
              key={model.id}
              onClick={() => setActiveModel(model.id)}
              className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                activeModel === model.id ? 'border-indigo-600 bg-indigo-50/50' : 'border-slate-50 hover:border-slate-200 bg-slate-50/30'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm text-slate-800">{model.name}</span>
                {activeModel === model.id && <i className="fa-solid fa-circle-check text-indigo-600"></i>}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{model.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* RAG Parameters */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <h4 className="font-bold text-slate-800 mb-6 flex items-center">
          <i className="fa-solid fa-scissors text-indigo-600 mr-3"></i>
          Chunking Strategy
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Chunk Size (Tokens)</label>
                <span className="text-xs font-bold text-indigo-600">{chunkSize}</span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="2000" 
                step="50"
                value={chunkSize}
                onChange={(e) => setChunkSize(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Chunk Overlap</label>
                <span className="text-xs font-bold text-indigo-600">{overlap}</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="500" 
                step="10"
                value={overlap}
                onChange={(e) => setOverlap(parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
          <div className="bg-slate-50 p-6 rounded-2xl flex flex-col justify-center border border-slate-100">
            <h5 className="text-sm font-bold text-slate-700 mb-2">Optimization Suggestion</h5>
            <p className="text-xs text-slate-500 leading-relaxed">
              For technical documentation, a chunk size of <b>1000</b> with <b>200</b> overlap typically yields the best balance of context preservation and search relevance.
            </p>
          </div>
        </div>
      </div>

      {/* Security & Access */}
      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        <h4 className="font-bold text-slate-800 mb-6 flex items-center">
          <i className="fa-solid fa-shield-halved text-indigo-600 mr-3"></i>
          Governance
        </h4>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <div>
              <p className="text-sm font-bold text-slate-700">Enforce RBAC on Documents</p>
              <p className="text-xs text-slate-500">Prevent analysts from seeing private admin docs.</p>
            </div>
            <div 
              onClick={() => setEnforceRBAC(!enforceRBAC)}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${enforceRBAC ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${enforceRBAC ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <div>
              <p className="text-sm font-bold text-slate-700">PII Redaction Engine</p>
              <p className="text-xs text-slate-500">Automatically mask names/emails before LLM transit.</p>
            </div>
            <div 
              onClick={() => setPiiRedaction(!piiRedaction)}
              className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${piiRedaction ? 'bg-indigo-600' : 'bg-slate-300'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${piiRedaction ? 'right-1' : 'left-1'}`}></div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3">
        <button 
          onClick={handleReset}
          className="px-6 py-2 border border-slate-200 text-slate-500 rounded-xl font-bold hover:bg-slate-50 transition-colors"
        >
          Reset Defaults
        </button>
        <button 
          onClick={handleApply}
          disabled={isSaving}
          className="px-8 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all flex items-center"
        >
          {isSaving ? <i className="fa-solid fa-circle-notch fa-spin mr-2"></i> : null}
          {isSaving ? 'Saving...' : 'Apply Changes'}
        </button>
      </div>
    </div>
  );
};

export default AdminSettings;
