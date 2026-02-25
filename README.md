# AI-Powered Support Assistant

A full-stack chat application where users interact with an AI assistant that answers **only** from provided product documentation.

## Tech Stack

- **Frontend:** React.js (Vite)
- **Backend:** Node.js + Express
- **Database:** SQLite (better-sqlite3)
- **LLM:** Google Gemini 1.5 Flash

## Setup

### 1. Backend

```bash
cd server
npm install
```

Edit `server/.env` and add your Gemini API key:

```
GEMINI_API_KEY=your_key_here
```

Start the server:

```bash
npm start
```

Server runs on `http://localhost:3001`.

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## API Endpoints

| Method | Endpoint                        | Description                     |
|--------|----------------------------------|---------------------------------|
| POST   | `/api/chat`                     | Send message, get AI response   |
| GET    | `/api/conversations/:sessionId` | Get all messages for a session  |
| GET    | `/api/sessions`                 | List all sessions               |
| GET    | `/api/health`                   | Health check                    |

## Features

- 🤖 Document-based AI answering (no hallucinations)
- 💬 Session-based conversation context (last 5 message pairs)
- 🗄️ Full SQLite persistence
- 🎨 Dark glassmorphic UI
- 📱 Responsive design
