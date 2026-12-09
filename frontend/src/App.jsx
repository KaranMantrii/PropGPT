import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/sidebar/Sidebar';
import ChatInterface from './components/chat/ChatInterface';
import ManualPredictionForm from './components/manual-form/ManualPredictionForm';
import SettingsModal from './components/settings/SettingsModal';
import {
  getSessions,
  getCurrentSessionId,
  setCurrentSessionId,
  createNewSession,
  deleteSession,
  renameSession,
  updateSessionMessages
} from './services/chatStorage';
import { checkHealth } from './services/plumberApi';
import './App.css';

function getViewFromPath(pathname) {
  const clean = (pathname || '/').toLowerCase();
  if (clean.startsWith('/calculator') || clean.startsWith('/predictor')) {
    return 'predictor';
  }
  return 'chat';
}

export default function App() {
  const [activeView, setActiveView] = useState(() => getViewFromPath(window.location.pathname));
  const [sessions, setSessions] = useState(() => getSessions());
  const [currentSessionId, setCurrentSessionIdState] = useState(() => getCurrentSessionId());
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDesktopSidebarCollapsed, setIsDesktopSidebarCollapsed] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [pendingPrompt, setPendingPrompt] = useState(null);

  const navigateView = useCallback((nextView) => {
    setActiveView(nextView);
    const targetPath = nextView === 'predictor' ? '/calculator' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, []);

  // Sync active view on browser Back / Forward navigation
  useEffect(() => {
    const handlePopState = () => {
      setActiveView(getViewFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Verify backend health on mount
  useEffect(() => {
    let mounted = true;
    const refreshHealth = () => checkHealth()
      .then(res => {
        if (!mounted) return;
        if (res && res.status === 'ok') {
          setBackendStatus('online');
        } else {
          setBackendStatus('offline');
        }
      })
      .catch(() => {
        if (mounted) setBackendStatus('offline');
      });

    refreshHealth();
    const interval = setInterval(refreshHealth, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Keyboard shortcut: Ctrl+B / Cmd+B toggles desktop sidebar
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setIsDesktopSidebarCollapsed(prev => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0] || null;

  const handleSelectSession = (sessionId) => {
    setCurrentSessionId(sessionId);
    setCurrentSessionIdState(sessionId);
    navigateView('chat');
  };

  const handleNewChat = () => {
    const fresh = createNewSession("New Property Valuation");
    setSessions(getSessions());
    setCurrentSessionIdState(fresh.id);
    navigateView('chat');
  };

  const handleDeleteSession = (sessionId) => {
    const updated = deleteSession(sessionId);
    setSessions(updated);
    setCurrentSessionIdState(getCurrentSessionId());
  };

  const handleRenameSession = (sessionId, newTitle) => {
    renameSession(sessionId, newTitle);
    setSessions(getSessions());
  };

  const handleUpdateSession = () => {
    setSessions(getSessions());
  };

  const handleAskAiFromPredictor = (promptText, context) => {
    navigateView('chat');
    const fresh = createNewSession('Manual valuation discussion');
    if (context?.backendSessionId) updateSessionMessages(fresh.id, fresh.messages, context.backendSessionId);
    setSessions(getSessions());
    setCurrentSessionIdState(fresh.id);
    setPendingPrompt({ id: crypto.randomUUID(), text: promptText });
  };

  return (
    <div className="app-container">
      <Sidebar
        activeView={activeView}
        onSelectView={navigateView}
        sessions={sessions}
        currentSessionId={currentSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        onOpenSettings={() => setIsSettingsOpen(true)}
        backendStatus={backendStatus}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        isDesktopCollapsed={isDesktopSidebarCollapsed}
        onToggleDesktopCollapse={() => setIsDesktopSidebarCollapsed(prev => !prev)}
      />

      <main className={`main-workspace${isDesktopSidebarCollapsed ? ' is-sidebar-collapsed' : ''}`}>
        {activeView === 'chat' && currentSession ? (
          <ChatInterface
            key={currentSession.id}
            session={currentSession}
            onUpdateSession={handleUpdateSession}
            onNewChat={handleNewChat}
            onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
            isDesktopSidebarCollapsed={isDesktopSidebarCollapsed}
            onExpandDesktopSidebar={() => setIsDesktopSidebarCollapsed(false)}
            pendingPrompt={pendingPrompt}
            onConsumePrompt={() => setPendingPrompt(null)}
          />
        ) : (
          <div style={{
            minHeight: '100vh',
            background: '#111111',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <ManualPredictionForm
              onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
              isDesktopSidebarCollapsed={isDesktopSidebarCollapsed}
              onExpandDesktopSidebar={() => setIsDesktopSidebarCollapsed(false)}
              onSwitchToChat={() => navigateView('chat')}
              onAskAiInstead={(prompt, context) => {
                handleAskAiFromPredictor(prompt, context);
              }}
            />
          </div>
        )}
      </main>

      {isSettingsOpen && (
        <SettingsModal
          onClose={() => setIsSettingsOpen(false)}
          onClearHistory={() => {
            setSessions(getSessions());
            setCurrentSessionIdState(getCurrentSessionId());
          }}
          totalSessions={sessions.length}
        />
      )}
    </div>
  );
}
