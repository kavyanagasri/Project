
import React, { useState, useRef, useEffect } from 'react';
import { Document, Message, AIAgent } from '../types';
import { gemini } from '../services/geminiService';

interface ChatInterfaceProps {
  documents: Document[];
  agent?: AIAgent | null;
  onTokenUsage?: (count: number) => void;
  addNotification?: (text: string, type: 'success' | 'warning' | 'info' | 'error') => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ documents, agent, onTokenUsage, addNotification }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      role: 'model',
      content: agent 
        ? `Hello! I'm your ${agent.name}. ${agent.description} How can I help you with your documents today?`
        : "Hello! I'm your AI Document Assistant. Ask me anything about the documents you've uploaded.",
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    // Initialize Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setMicError(null);
        addNotification?.("Voice input active. Listening...", "info");
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          setMicError("Microphone access blocked. Please check your browser permissions.");
          addNotification?.("Microphone access blocked.", "error");
        } else {
          setMicError(`Recognition error: ${event.error}`);
          addNotification?.(`Voice input error: ${event.error}`, "error");
        }
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => prev + (prev ? ' ' : '') + transcript);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleMicrophone = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setMicError(null);
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.error("Failed to start recognition", err);
      }
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage: Message = {
      id: `m-u-${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await gemini.generateChatResponse(
        input, 
        messages, 
        documents, 
        agent?.systemPrompt
      );
      
      // Update tokens (Simulated count based on request/response size)
      const tokenCount = Math.floor((input.length + response.length) / 4) + 100;
      onTokenUsage?.(tokenCount);

      const aiMessage: Message = {
        id: `m-ai-${Date.now()}`,
        role: 'model',
        content: response,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Chat error:", error);
      const errorMessage: Message = {
        id: `m-err-${Date.now()}`,
        role: 'model',
        content: "I'm sorry, I encountered an error while processing your request. Please try again later.",
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${agent ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-600'}`}>
            <i className={`fa-solid ${agent?.icon || 'fa-robot'}`}></i>
          </div>
          <div>
            <h3 className="font-bold text-slate-800">{agent?.name || 'Knowledge Assistant'}</h3>
            <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider flex items-center">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 animate-pulse"></span>
              {agent?.model || 'Gemini-3-Flash'} Ready
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {micError && (
            <div className="px-3 py-1 bg-rose-50 text-rose-600 text-[10px] font-bold rounded-lg border border-rose-100 animate-pulse">
              <i className="fa-solid fa-triangle-exclamation mr-1"></i> {micError}
            </div>
          )}
          <button 
            onClick={() => setMessages([messages[0]])}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition-colors"
            title="Clear Chat"
          >
            <i className="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs shadow-sm ${
                m.role === 'user' ? 'bg-indigo-600 text-white ml-3' : 'bg-white text-slate-600 mr-3 border border-slate-100'
              }`}>
                <i className={`fa-solid ${m.role === 'user' ? 'fa-user' : 'fa-robot'}`}></i>
              </div>
              <div className={`p-4 rounded-2xl text-sm ${
                m.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-100' 
                  : 'bg-white text-slate-800 rounded-tl-none border border-slate-100 shadow-sm'
              }`}>
                <div className="prose prose-sm max-w-none whitespace-pre-wrap leading-relaxed font-medium">
                  {m.content}
                </div>
                <div className={`mt-2 text-[10px] ${m.role === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="flex-shrink-0 w-8 h-8 bg-white border border-slate-100 text-slate-600 rounded-full flex items-center justify-center mr-3 shadow-sm">
              <i className="fa-solid fa-robot"></i>
            </div>
            <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-sm">
              <div className="flex space-x-1.5">
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <form onSubmit={handleSend} className="relative flex items-center max-w-4xl mx-auto">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? "Listening..." : "Ask about your documents..."}
              className={`w-full bg-slate-50 border rounded-2xl px-6 py-4 pr-24 focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-inner transition-all ${
                isListening ? 'border-indigo-400 ring-2 ring-indigo-100 placeholder-indigo-400' : 'border-slate-200'
              }`}
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center space-x-1">
              <button
                type="button"
                onClick={toggleMicrophone}
                className={`p-3 rounded-xl transition-all ${
                  isListening 
                    ? 'bg-rose-100 text-rose-600 animate-pulse' 
                    : micError ? 'text-rose-400 bg-rose-50 hover:bg-rose-100' : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100'
                }`}
                title={isListening ? "Stop listening" : micError ? "Mic permission denied" : "Start voice input"}
              >
                <i className={`fa-solid ${isListening ? 'fa-microphone-slash' : micError ? 'fa-microphone-slash' : 'fa-microphone'}`}></i>
              </button>
              <button
                disabled={!input.trim() || isTyping}
                type="submit"
                className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:bg-slate-200 transition-all flex items-center justify-center w-10 h-10 shadow-lg shadow-indigo-100"
              >
                <i className="fa-solid fa-paper-plane text-sm"></i>
              </button>
            </div>
          </div>
        </form>
        <div className="flex items-center justify-center mt-3 space-x-4">
          <p className="text-[10px] text-slate-400">
            Knowledge Base: <b>{documents.length} documents</b> indexed.
          </p>
          <div className="h-3 w-px bg-slate-200"></div>
          <p className="text-[10px] text-slate-400 flex items-center">
            <i className="fa-solid fa-shield-halved mr-1 text-slate-300"></i>
            Encrypted RAG Pipeline
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
