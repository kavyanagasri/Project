
import React, { useState, useEffect, useCallback } from 'react';
import { User, UserRole, Document, Notification, AIAgent } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import DocumentManager from './components/DocumentManager';
import ChatInterface from './components/ChatInterface';
import AnalysisPanel from './components/AnalysisPanel';
import AgentBuilder from './components/AgentBuilder';
import Analytics from './components/Analytics';
import AdminSettings from './components/AdminSettings';
import AuthGateway from './components/AuthGateway';
import LandingPage from './components/LandingPage';
import SplashScreen from './components/SplashScreen';
import WorkspaceSelector from './components/WorkspaceSelector';

const MOCK_USER_INITIAL: User = {
  id: 'u1',
  name: 'Alex Rivera',
  email: 'alex@docintel.pro',
  role: UserRole.ADMIN,
  tokensUsed: 45200,
  tokenQuota: 100000,
  tokenHistory: [
    { date: '2026-02-12', usage: 2400 },
    { date: '2026-02-13', usage: 3200 },
    { date: '2026-02-14', usage: 4800 },
    { date: '2026-02-15', usage: 2800 },
    { date: '2026-02-16', usage: 5200 },
    { date: '2026-02-17', usage: 1200 },
    { date: '2026-02-18', usage: 900 },
  ]
};

type AppState = 'SPLASH' | 'LANDING' | 'AUTH' | 'WORKSPACE_SELECT' | 'APP';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<AppState>('SPLASH');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedWorkspace, setSelectedWorkspace] = useState<string | null>(null);
  const [user, setUser] = useState<User>(MOCK_USER_INITIAL);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AIAgent | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: 'n1', text: "Document 'Q3 Report' processing complete", time: "2m ago", type: "success", read: false },
    { id: 'n2', text: "Token usage reached 45% of quota", time: "1h ago", type: "warning", read: false },
    { id: 'n3', text: "New AI Agent 'Audit Expert' deployed", time: "5h ago", type: "info", read: true }
  ]);

  const addNotification = useCallback((text: string, type: Notification['type'] = 'info') => {
    const newNotification: Notification = {
      id: `n-${Date.now()}`,
      text,
      time: 'Just now',
      type,
      read: false
    };
    setNotifications(prev => [newNotification, ...prev]);
  }, []);

  const markNotificationsAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  useEffect(() => {
    if (viewState === 'SPLASH') {
      const timer = setTimeout(() => {
        setViewState('LANDING');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [viewState]);

  useEffect(() => {
    const initialDocs: Document[] = [
      {
        id: 'd1',
        userId: 'u1',
        filename: 'Quarterly_Report_Q3.pdf',
        fileType: 'pdf',
        fileSize: 2450000,
        title: 'Q3 2023 Financial Report',
        uploadDate: '2023-11-15',
        status: 'completed',
        tags: ['finance', 'report'],
        content: 'Total revenue grew by 15% year-over-year. Operating margins improved to 22% due to cost optimization in R&D.',
        isShared: false
      },
      {
        id: 'd2',
        userId: 'u2',
        filename: 'Market_Analysis_2024.pdf',
        fileType: 'pdf',
        fileSize: 1850000,
        title: '2024 Market Trends',
        uploadDate: new Date().toISOString().split('T')[0],
        status: 'completed',
        tags: ['market', 'analysis'],
        content: 'The market is shifting towards AI-integrated solutions across all sectors.',
        isShared: true
      }
    ];
    setDocuments(initialDocs);
  }, []);

  const updateTokens = (count: number) => {
    const today = new Date().toISOString().split('T')[0];
    setUser(prev => {
      const history = [...prev.tokenHistory];
      const todayIndex = history.findIndex(h => h.date === today);
      
      if (todayIndex >= 0) {
        history[todayIndex] = { ...history[todayIndex], usage: history[todayIndex].usage + count };
      } else {
        history.push({ date: today, usage: count });
      }

      const newTotal = prev.tokensUsed + count;
      
      // Check for quota warnings
      if (newTotal >= prev.tokenQuota * 0.9 && prev.tokensUsed < prev.tokenQuota * 0.9) {
        addNotification("Critical: You have consumed 90% of your token quota.", "error");
      } else if (newTotal >= prev.tokenQuota * 0.75 && prev.tokensUsed < prev.tokenQuota * 0.75) {
        addNotification("Warning: 75% of token quota consumed.", "warning");
      }

      return {
        ...prev,
        tokensUsed: newTotal,
        tokenHistory: history
      };
    });
  };

  const handleLogin = (userData?: Partial<User>) => {
    if (userData) {
      setUser({ ...user, ...userData });
    }
    setViewState('WORKSPACE_SELECT');
  };

  const handleWorkspaceSelect = (workspaceId: string) => {
    setSelectedWorkspace(workspaceId);
    setViewState('APP');
  };

  const handleLogout = () => {
    setViewState('LANDING');
    setSelectedWorkspace(null);
  };

  const navigateToAuth = () => setViewState('AUTH');
  const navigateToLanding = () => setViewState('LANDING');

  if (viewState === 'SPLASH') {
    return <SplashScreen />;
  }

  if (viewState === 'LANDING') {
    return <LandingPage onGetStarted={navigateToAuth} />;
  }

  if (viewState === 'AUTH') {
    return <AuthGateway onLogin={handleLogin} onBack={navigateToLanding} />;
  }

  if (viewState === 'WORKSPACE_SELECT') {
    return <WorkspaceSelector onSelect={handleWorkspaceSelect} user={user} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            user={user} 
            documents={documents} 
            setDocuments={setDocuments}
            setActiveTab={handleTabChange} 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            onTokenUsage={updateTokens}
            addNotification={addNotification}
          />
        );
      case 'documents':
        return (
          <DocumentManager 
            documents={documents} 
            setDocuments={setDocuments} 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            setActiveTab={handleTabChange} 
            onTokenUsage={updateTokens} 
            addNotification={addNotification}
          />
        );
      case 'chat':
        return (
          <ChatInterface 
            key={selectedAgent?.id || 'general'}
            documents={documents} 
            agent={selectedAgent}
            onTokenUsage={updateTokens} 
            addNotification={addNotification} 
          />
        );
      case 'analysis':
        return <AnalysisPanel documents={documents} />;
      case 'agents':
        return (
          <AgentBuilder 
            onLaunch={(agent) => {
              setSelectedAgent(agent);
              setActiveTab('chat');
            }} 
          />
        );
      case 'analytics':
        return <Analytics user={user} documents={documents} />;
      case 'admin':
        return <AdminSettings addNotification={addNotification} />;
      default:
        return (
          <Dashboard 
            user={user} 
            documents={documents} 
            setDocuments={setDocuments}
            setActiveTab={setActiveTab} 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            onTokenUsage={updateTokens}
            addNotification={addNotification}
          />
        );
    }
  };

  const handleTabChange = (tab: string) => {
    if (tab === 'chat') {
      setSelectedAgent(null);
    }
    setActiveTab(tab);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans animate-in fade-in duration-700">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} role={user.role} user={user} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header 
          user={user} 
          activeTab={activeTab} 
          setActiveTab={handleTabChange} 
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onLogout={handleLogout}
          notifications={notifications}
          onMarkRead={markNotificationsAsRead}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex items-center space-x-2 text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
              <i className="fa-solid fa-folder-tree"></i>
              <span>Hub</span>
              <i className="fa-solid fa-chevron-right text-[10px]"></i>
              <span className="text-indigo-600">{selectedWorkspace || 'Global'}</span>
            </div>
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
