const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'support_assistant.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ── Create Tables ──────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    created_at DATETIME DEFAULT (datetime('now')),
    updated_at DATETIME DEFAULT (datetime('now'))
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT (datetime('now')),
    FOREIGN KEY (session_id) REFERENCES sessions(id)
  );
`);

// ── Prepared Statements ────────────────────────────────────────
const stmts = {
  insertSession: db.prepare(
    `INSERT OR IGNORE INTO sessions (id) VALUES (?)`
  ),
  updateSession: db.prepare(
    `UPDATE sessions SET updated_at = datetime('now') WHERE id = ?`
  ),
  insertMessage: db.prepare(
    `INSERT INTO messages (session_id, role, content) VALUES (?, ?, ?)`
  ),
  getLastNPairs: db.prepare(`
    SELECT role, content FROM messages
    WHERE session_id = ?
    ORDER BY created_at DESC, id DESC
    LIMIT ?
  `),
  getConversation: db.prepare(`
    SELECT id, session_id, role, content, created_at
    FROM messages
    WHERE session_id = ?
    ORDER BY created_at ASC, id ASC
  `),
  getAllSessions: db.prepare(`
    SELECT id, created_at, updated_at
    FROM sessions
    ORDER BY updated_at DESC
  `),
  getSession: db.prepare(
    `SELECT id FROM sessions WHERE id = ?`
  ),
};

// ── Helper Functions ───────────────────────────────────────────

/**
 * Ensure a session exists; create if not.
 */
function ensureSession(sessionId) {
  stmts.insertSession.run(sessionId);
}

/**
 * Store a message and update session timestamp.
 */
function addMessage(sessionId, role, content) {
  stmts.insertMessage.run(sessionId, role, content);
  stmts.updateSession.run(sessionId);
}

/**
 * Get last N message pairs (user+assistant) for context.
 * Returns them in chronological order.
 */
function getLastNPairs(sessionId, n = 5) {
  // Fetch last n*2 messages (each pair = 1 user + 1 assistant)
  const rows = stmts.getLastNPairs.all(sessionId, n * 2);
  return rows.reverse(); // chronological order
}

/**
 * Get full conversation for a session.
 */
function getConversation(sessionId) {
  return stmts.getConversation.all(sessionId);
}

/**
 * Get all sessions with last-updated timestamp.
 */
function getAllSessions() {
  return stmts.getAllSessions.all();
}

/**
 * Check if a session exists.
 */
function sessionExists(sessionId) {
  return !!stmts.getSession.get(sessionId);
}

module.exports = {
  db,
  ensureSession,
  addMessage,
  getLastNPairs,
  getConversation,
  getAllSessions,
  sessionExists,
};
