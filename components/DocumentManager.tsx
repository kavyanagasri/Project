
import React, { useState, useRef } from 'react';
import { Document } from '../types';
import { gemini } from '../services/geminiService';
import { jsPDF } from 'jspdf';

interface DocumentManagerProps {
  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setActiveTab: (tab: string) => void;
  onTokenUsage?: (count: number) => void;
  addNotification?: (text: string, type: 'success' | 'warning' | 'info' | 'error') => void;
}

const DocumentManager: React.FC<DocumentManagerProps> = ({ documents, setDocuments, searchQuery, setSearchQuery, setActiveTab, onTokenUsage, addNotification }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'recent' | 'shared'>('all');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');
  const [summaryDoc, setSummaryDoc] = useState<Document | null>(null);
  const [summaryResult, setSummaryResult] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summaryType, setSummaryType] = useState<'brief' | 'detailed' | 'comprehensive'>('detailed');
  const [copySuccess, setCopySuccess] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 20 * 1024 * 1024) {
      addNotification?.(`File '${file.name}' is too large. Maximum size is 20MB.`, 'error');
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('Reading file bytes...');

    try {
      let title = '';
      let content = '';

      // For text-based files, read as text to be more reliable
      const isTextFile = file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.csv');
      
      if (isTextFile) {
        setProcessingStatus('Reading text content...');
        const text = await file.text();
        setProcessingStatus('AI analyzing text...');
        const result = await gemini.extractMetadataAndContent(text, 'text/plain', true);
        title = result.title;
        content = result.content;
      } else {
        const base64 = await convertToBase64(file);
        setProcessingStatus('AI extracting content & title...');
        const result = await gemini.extractMetadataAndContent(base64, file.type || 'application/pdf');
        title = result.title;
        content = result.content;
      }

      const newDoc: Document = {
        id: `d${Date.now()}`,
        userId: 'u1',
        filename: file.name,
        fileType: file.name.split('.').pop() as any || 'pdf',
        fileSize: file.size,
        title: title || file.name.split('.')[0],
        uploadDate: new Date().toISOString().split('T')[0],
        status: 'completed',
        tags: ['auto-extracted'],
        content: content || 'No content extracted.'
      };

      setDocuments(prev => [newDoc, ...prev]);
      setProcessingStatus('Success!');
      addNotification?.(`Document '${file.name}' successfully processed and indexed.`, 'success');
      
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error("Upload error:", error);
      setProcessingStatus('Extraction failed. Try a standard format.');
      addNotification?.(`Failed to process '${file.name}'. Please check file format.`, 'error');
    } finally {
      setTimeout(() => {
        setIsProcessing(false);
        setProcessingStatus('');
      }, 2000);
    }
  };

  const handleSummarize = async (doc: Document, depth = summaryType) => {
    if (!doc.content) return;
    setSummaryDoc(doc);
    setSummaryResult(null);
    setIsSummarizing(true);
    setSummaryType(depth);

    try {
      const summary = await gemini.summarizeDocument(doc.content, depth);
      setSummaryResult(summary || "No summary available.");
      
      if (summary && onTokenUsage) {
        const tokenCount = Math.floor((doc.content.length + summary.length) / 4) + 50;
        onTokenUsage(tokenCount);
      }
    } catch (error) {
      console.error("Summarization error:", error);
      setSummaryResult("AI failed to synthesize this document.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const deleteDocument = (id: string) => {
    const docToDelete = documents.find(d => d.id === id);
    setDocuments(documents.filter(d => d.id !== id));
    if (docToDelete) {
      addNotification?.(`Document '${docToDelete.title}' removed from repository.`, 'info');
    }
  };

  const toggleShare = (id: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === id) {
        const newState = !doc.isShared;
        addNotification?.(`Document '${doc.title}' is now ${newState ? 'shared' : 'private'}.`, 'success');
        return { ...doc, isShared: newState };
      }
      return doc;
    }));
  };

  const handleCopy = async () => {
    if (!summaryResult) return;
    try {
      await navigator.clipboard.writeText(summaryResult);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy!', err);
    }
  };

  const handleExportPDF = () => {
    if (!summaryResult || !summaryDoc) return;
    
    const doc = new jsPDF();
    const margin = 10;
    const lineHeight = 7;
    const pageWidth = doc.internal.pageSize.getWidth();
    const maxLineWidth = pageWidth - margin * 2;

    doc.setFontSize(16);
    doc.text(`AI Summary: ${summaryDoc.title}`, margin, 20);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, margin, 28);
    
    doc.setFontSize(12);
    doc.setTextColor(0);
    
    const splitText = doc.splitTextToSize(summaryResult, maxLineWidth);
    let y = 40;
    
    splitText.forEach((line: string) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, margin, y);
      y += lineHeight;
    });

    doc.save(`${summaryDoc.title}_Summary.pdf`);
  };

  const handleSemanticSearch = (doc: Document) => {
    setActiveTab('chat');
    // We could pass state to chat, but for now just navigating is a good start
    // In a real app, we'd use a context or state management to pre-fill the chat
  };

  const filteredDocs = documents.filter(doc => {
    const matchesSearch = doc.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;

    if (activeFilter === 'recent') {
      const uploadDate = new Date(doc.uploadDate);
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return uploadDate >= sevenDaysAgo;
    }

    if (activeFilter === 'shared') {
      return doc.isShared;
    }

    return true;
  });

  return (
    <div className="relative">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Section */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm overflow-hidden relative">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center">
              <i className="fa-solid fa-cloud-arrow-up text-indigo-600 mr-2"></i>
              Ingest Pipeline
            </h3>

            <div 
              onClick={() => !isProcessing && fileInputRef.current?.click()}
              className={`
                relative group cursor-pointer border-2 border-dashed rounded-[2rem] p-8 text-center transition-all duration-300
                ${isProcessing 
                  ? 'bg-indigo-50 border-indigo-200' 
                  : 'bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'
                }
              `}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept=".pdf,.docx,.txt,.csv,image/*"
              />
              
              <div className={`mb-4 transition-transform duration-500 ${isProcessing ? 'animate-bounce' : 'group-hover:scale-110'}`}>
                <div className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-3xl shadow-lg transition-colors ${
                  isProcessing ? 'bg-indigo-600 text-white' : 'bg-white text-indigo-600'
                }`}>
                  <i className={`fa-solid ${isProcessing ? 'fa-dna fa-spin' : 'fa-file-import'}`}></i>
                </div>
              </div>

              <div className="space-y-1">
                <p className="font-bold text-slate-800">
                  {isProcessing ? 'Intelligence at Work' : 'Drop file or click'}
                </p>
                <p className="text-xs text-slate-500 px-4">
                  {isProcessing ? processingStatus : 'PDF, DOCX, TXT or Images for automatic OCR extraction'}
                </p>
              </div>

              {isProcessing && (
                <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] rounded-[2rem] flex flex-col items-center justify-center">
                   <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                </div>
              )}
            </div>

            <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
               <div className="flex items-center space-x-3 mb-2">
                  <i className="fa-solid fa-robot text-indigo-500 text-sm"></i>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gemini-Powered Extraction</span>
               </div>
               <p className="text-[11px] text-slate-500 leading-relaxed">
                  Our AI automatically parses layouts, extracts full text, and summarizes context to generate titles instantly.
               </p>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden group">
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
            <h4 className="font-bold mb-2 flex items-center relative z-10">
              <i className="fa-solid fa-shield-halved mr-2 text-indigo-300"></i>
              Privacy Note
            </h4>
            <p className="text-sm text-indigo-100 relative z-10">
              All documents are processed via an encrypted SSL channel. Content is vectorized for private RAG retrieval.
            </p>
          </div>
        </div>

        {/* Document Library */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 flex flex-col md:flex-row items-center justify-between shadow-sm gap-4">
            <div className="flex space-x-2 overflow-x-auto pb-2 md:pb-0 w-full md:w-auto">
              <button 
                onClick={() => setActiveFilter('all')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  activeFilter === 'all' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                    : 'hover:bg-slate-50 text-slate-500'
                }`}
              >
                All Repository
              </button>
              <button 
                onClick={() => setActiveFilter('recent')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  activeFilter === 'recent' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                    : 'hover:bg-slate-50 text-slate-500'
                }`}
              >
                Recent
              </button>
              <button 
                onClick={() => setActiveFilter('shared')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                  activeFilter === 'shared' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100' 
                    : 'hover:bg-slate-50 text-slate-500'
                }`}
              >
                Shared
              </button>
            </div>
            
            <div className="flex items-center bg-slate-50 rounded-xl px-4 py-2 w-full md:w-64 border border-slate-100">
              <i className="fa-solid fa-magnifying-glass text-slate-400 mr-2 text-xs"></i>
              <input 
                type="text"
                placeholder="Search repository..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none focus:ring-0 text-xs w-full placeholder-slate-400"
              />
            </div>

            <div className="hidden lg:block text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 border-l border-slate-100">
               {filteredDocs.length} Knowledge Assets
            </div>
          </div>

          <div className="space-y-3">
            {filteredDocs.map((doc) => (
              <div key={doc.id} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group flex items-center">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mr-5 shadow-inner ${
                  doc.fileType === 'pdf' ? 'bg-rose-50 text-rose-500' : 
                  doc.fileType === 'docx' ? 'bg-blue-50 text-blue-500' : 'bg-slate-50 text-slate-500'
                }`}>
                  <i className={`fa-solid ${
                    doc.fileType === 'pdf' ? 'fa-file-pdf' : 
                    doc.fileType === 'docx' ? 'fa-file-word' : 'fa-file-lines'
                  } text-2xl`}></i>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center mb-1">
                    <h4 className="font-bold text-slate-800 truncate mr-3 group-hover:text-indigo-600 transition-colors">{doc.title}</h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-tighter">
                      {doc.status}
                    </span>
                  </div>
                  <div className="flex items-center text-[11px] text-slate-400 space-x-4">
                    <span className="flex items-center"><i className="fa-regular fa-calendar-check mr-1.5"></i> {doc.uploadDate}</span>
                    <span className="flex items-center"><i className="fa-solid fa-hard-drive mr-1.5"></i> {(doc.fileSize / 1024).toFixed(1)} KB</span>
                    <div className="flex gap-1">
                      {doc.tags.map((tag, idx) => (
                        <span key={idx} className="bg-slate-50 px-2 py-0.5 rounded-lg text-[9px] font-black uppercase text-slate-400 border border-slate-100">#{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                  <button 
                    onClick={() => handleSummarize(doc)}
                    className="w-10 h-10 flex items-center justify-center bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-600 rounded-xl transition-all shadow-sm" title="AI Summary"
                  >
                    <i className="fa-solid fa-wand-magic-sparkles text-sm"></i>
                  </button>
                  <button 
                    onClick={() => handleSemanticSearch(doc)}
                    className="w-10 h-10 flex items-center justify-center hover:bg-emerald-50 text-emerald-600 rounded-xl transition-colors" title="Semantic Search"
                  >
                    <i className="fa-solid fa-magnifying-glass text-sm"></i>
                  </button>
                  <button 
                    onClick={() => deleteDocument(doc.id)}
                    className="w-10 h-10 flex items-center justify-center hover:bg-rose-50 text-rose-600 rounded-xl transition-colors" title="Purge"
                  >
                    <i className="fa-solid fa-trash-can text-sm"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Intelligence Summary Drawer */}
      {summaryDoc && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setSummaryDoc(null)}></div>
          
          <div className="relative w-full max-w-xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
               <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                    <i className="fa-solid fa-wand-magic-sparkles"></i>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Intelligence Synthesis</h3>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">AI Analysis Engine</p>
                  </div>
               </div>
               <button onClick={() => setSummaryDoc(null)} className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors">
                  <i className="fa-solid fa-xmark text-slate-500"></i>
               </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8">
              <div className="mb-8 p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center">
                 <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-slate-400 mr-4 shadow-sm">
                    <i className={`fa-solid ${summaryDoc.fileType === 'pdf' ? 'fa-file-pdf' : 'fa-file-word'}`}></i>
                 </div>
                 <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-400 uppercase">Target Source</p>
                    <p className="text-sm font-bold text-slate-800 truncate">{summaryDoc.title}</p>
                 </div>
              </div>

              <div className="mb-8">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block">Synthesis Depth</label>
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  {(['brief', 'detailed', 'comprehensive'] as const).map(type => (
                    <button
                      key={type}
                      onClick={() => handleSummarize(summaryDoc, type)}
                      disabled={isSummarizing}
                      className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${
                        summaryType === type 
                          ? 'bg-white text-indigo-600 shadow-sm' 
                          : 'text-slate-500 hover:text-slate-700'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {isSummarizing ? (
                <div className="space-y-6 animate-pulse">
                   <div className="h-4 bg-slate-100 rounded-full w-3/4"></div>
                   <div className="space-y-3">
                      <div className="h-3 bg-slate-100 rounded-full w-full"></div>
                      <div className="h-3 bg-slate-100 rounded-full w-5/6"></div>
                      <div className="h-3 bg-slate-100 rounded-full w-full"></div>
                      <div className="h-3 bg-slate-100 rounded-full w-4/6"></div>
                   </div>
                   <div className="flex items-center space-x-3 pt-8">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 animate-bounce"></div>
                      <p className="text-xs font-bold text-indigo-600">Gemini is synthesizing context...</p>
                   </div>
                </div>
              ) : summaryResult ? (
                <div className="prose prose-indigo max-w-none animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="text-slate-600 leading-relaxed text-sm whitespace-pre-wrap bg-indigo-50/30 p-6 rounded-3xl border border-indigo-100/50">
                    {summaryResult}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="p-6 border-t border-slate-100 bg-white flex items-center justify-between">
               <button 
                 onClick={handleCopy}
                 className={`flex items-center text-xs font-bold transition-colors ${copySuccess ? 'text-emerald-600' : 'text-slate-500 hover:text-indigo-600'}`}
               >
                  <i className={`fa-solid ${copySuccess ? 'fa-check' : 'fa-copy'} mr-2`}></i> 
                  {copySuccess ? 'Copied!' : 'Copy result'}
               </button>
               <button 
                 onClick={handleExportPDF}
                 className="flex items-center text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors"
               >
                  <i className="fa-solid fa-download mr-2"></i> Export PDF
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentManager;
