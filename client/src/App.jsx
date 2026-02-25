import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';
import { getOrCreateSessionId, createNewSession } from './utils/session';
import { sendMessage, getConversation, getSessions } from './utils/api';
import './App.css';

function App() {
  const [sessionId, setSessionId] = useState(getOrCreateSessionId);
  const [sessions, setSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch session list
  const fetchSessions = useCallback(async () => {
    try {
      const data = await getSessions();
      setSessions(data.sessions || []);
    } catch {
      // Server might not be running yet
    }
  }, []);

  // Fetch messages for current session
  const fetchMessages = useCallback(async (sid) => {
    try {
      const data = await getConversation(sid);
      setMessages(data.messages || []);
    } catch {
      setMessages([]);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    fetchMessages(sessionId);
  }, [sessionId, fetchMessages]);

  // Send a message
  const handleSend = async (text) => {
    // Optimistically add user message
    const userMsg = {
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const data = await sendMessage(sessionId, text);
      const assistantMsg = {
        role: 'assistant',
        content: data.reply,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
      fetchSessions(); // refresh sidebar
    } catch (error) {
      const errorMsg = {
        role: 'assistant',
        content: `Error: ${error.message}`,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Start a new chat
  const handleNewChat = () => {
    const newId = createNewSession();
    setSessionId(newId);
    setMessages([]);
    setSidebarOpen(false);
  };

  // Switch to an existing session
  const handleSelectSession = (sid) => {
    setSessionId(sid);
    localStorage.setItem('supportSessionId', sid);
    setSidebarOpen(false);
  };

  return (
    <div className="app-container">
      {/* Mobile menu button */}
      <button
        className="mobile-menu-btn"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
        </svg>
      </button>

      <Sidebar
        sessions={sessions}
        activeSessionId={sessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
      />

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="chat-area">
        <div className="chat-header">
          <div className="chat-header-info">
            <h1>AI Support Assistant</h1>
            <span className="session-badge">
              Session: {sessionId.substring(0, 8)}
            </span>
          </div>
          <button className="mobile-new-chat" onClick={handleNewChat} title="New Chat">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
        <ChatWindow messages={messages} isLoading={isLoading} />
        <ChatInput onSend={handleSend} disabled={isLoading} />
      </main>
    </div>
  );
}

export default App;
