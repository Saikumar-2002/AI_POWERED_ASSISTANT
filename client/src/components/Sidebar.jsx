import React from 'react';
import './Sidebar.css';

function Sidebar({ sessions, activeSessionId, onSelectSession, onNewChat }) {

    console.log("sessions",sessions);
    console.log("activeSessionId",activeSessionId);

    const[Deletepopup,setDeletepopup]=React.useState(false);
    const[FinalSessions,setFinalSessions]=React.useState(sessions);
    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr + 'Z');
        const now = new Date();
        const diff = now - date;
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (mins < 1) return 'Just now';
        if (mins < 60) return `${mins}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString();
    };

    const DeleteChat=()=>{
        // Implement delete chat logic here
       let res= sessions.filter(session=>session.id!==activeSessionId);
       console.log("Filtered sessions:", res);
       setFinalSessions(res);
       setDeletepopup(false);
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M21 10.975V8a2 2 0 0 0-2-2h-6V4.688c.305-.274.5-.668.5-1.11a1.5 1.5 0 0 0-3 0c0 .442.195.836.5 1.11V6H5a2 2 0 0 0-2 2v2.998l-.072.005A.999.999 0 0 0 2 12v2a1 1 0 0 0 1 1v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1.025zM9 13.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm6 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
                    </svg>
                    <span> SKY Support AI</span>
                </div>
                <button className="new-chat-button" onClick={onNewChat} title="New Chat">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                    New Chat
                </button>
            </div>

            <div className="sidebar-sessions">
                <div className="sessions-label">Conversations</div>
                {FinalSessions.length === 0 ? (
                    <div className="no-sessions">No conversations yet</div>
                ) : (
                    FinalSessions.map((session) => (
                        <button
                            key={session.id}
                            className={`session-item ${session.id === activeSessionId ? 'active' : ''}`}
                            onClick={() => onSelectSession(session.id)}
                        >
                            <svg viewBox="0 0 24 24" fill="currentColor" className="session-icon">
                                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z" />
                            </svg>
                            <div className="session-info">
                                <span className="session-id">
                                    {session.id.substring(0, 8)}...
                                </span>
                                <span className="session-time">{formatDate(session.lastUpdated)}</span>
                            </div>
                            <div className='delete-conversations' onClick={()=>setDeletepopup(true)}>...</div>
                        </button>
                    ))
                )}
            </div>
            {Deletepopup && (
                <div className='delete'>
                    <span className='delete-text'>Are you sure you want to delete this conversation?</span>
                    <br></br>
                    <div style={{padding:"10px"}}>
                    <button className='delete-button' onClick={()=>{DeleteChat()}}>Delete</button>
                    <button className='cancel-button' onClick={()=>setDeletepopup(false)}>Cancel</button>
                    </div>
                </div>
            )}

            <div className="sidebar-footer">
                <div className="footer-badge">
                    <span className="status-dot"></span>
                    Powered by Gemini AI
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
