const express = require('express');
const cors = require('cors');
require('dotenv').config();

const {
    ensureSession,
    addMessage,
    getLastNPairs,
    getConversation,
    getAllSessions,
} = require('./db');
const { askLLM } = require('./llm');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── POST /api/chat ─────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
    try {
        const { sessionId, message } = req.body;

        // Validate input
        if (!sessionId || typeof sessionId !== 'string') {
            return res.status(400).json({ error: 'Valid sessionId is required.' });
        }
        if (!message || typeof message !== 'string' || message.trim() === '') {
            return res.status(400).json({ error: 'Message cannot be empty.' });
        }

        const trimmedMessage = message.trim();

        // Ensure session exists
        ensureSession(sessionId);

        // Store user message in SQLite
        addMessage(sessionId, 'user', trimmedMessage);

        // Fetch last 5 message pairs from SQLite (NOT memory)
        const history = getLastNPairs(sessionId, 5);

        // Remove the message we just added (it's the current question, sent separately)
        const contextHistory = history.filter(
            (msg, idx) =>
                !(idx === history.length - 1 && msg.role === 'user' && msg.content === trimmedMessage)
        );

        // Call LLM with context + current question
        const { reply, tokensUsed } = await askLLM(contextHistory, trimmedMessage);

        // Store assistant reply in SQLite
        addMessage(sessionId, 'assistant', reply);

        // Return response
        res.json({ reply, tokensUsed });
    } catch (error) {
        console.error('Chat error:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// ── GET /api/conversations/:sessionId ──────────────────────────
app.get('/api/conversations/:sessionId', (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!sessionId) {
            return res.status(400).json({ error: 'sessionId is required.' });
        }

        const messages = getConversation(sessionId);
        res.json({ sessionId, messages });
    } catch (error) {
        console.error('Conversation fetch error:', error.message);
        res.status(500).json({ error: 'Failed to fetch conversation.' });
    }
});

// ── GET /api/sessions ──────────────────────────────────────────
app.get('/api/sessions', (req, res) => {
    try {
        const sessions = getAllSessions();
        res.json({
            sessions: sessions.map((s) => ({
                id: s.id,
                lastUpdated: s.updated_at,
                createdAt: s.created_at,
            })),
        });
    } catch (error) {
        console.error('Sessions fetch error:', error.message);
        res.status(500).json({ error: 'Failed to fetch sessions.' });
    }
});

// ── Health Check ───────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Start Server ───────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`\n🚀 AI Support Assistant server running on http://localhost:${PORT}`);
    console.log(`   POST /api/chat`);
    console.log(`   GET  /api/conversations/:sessionId`);
    console.log(`   GET  /api/sessions`);
    console.log(`   GET  /api/health\n`);
});
