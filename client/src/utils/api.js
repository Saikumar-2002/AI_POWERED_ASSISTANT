const API_BASE = 'http://localhost:3001/api';

export async function sendMessage(sessionId, message) {
    const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message }),
    });
    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to send message');
    }
    return res.json();
}

export async function getConversation(sessionId) {
    const res = await fetch(`${API_BASE}/conversations/${sessionId}`);
    if (!res.ok) throw new Error('Failed to fetch conversation');
    return res.json();
}

export async function getSessions() {
    const res = await fetch(`${API_BASE}/sessions`);
    if (!res.ok) throw new Error('Failed to fetch sessions');
    return res.json();
}
