# AI SmartBot — ChatGPT Clone (MERN Stack)

**🌐 [Live Demo](https://your-demo-url-here.com)** | **⭐ Star this repository!**

A production-ready, full-stack AI SmartBot web application built with the MERN stack. Features a modern ChatGPT-style interface with streaming responses, conversation management, authentication, and multi-provider AI support.

## Features

- 🔐 **Secure Authentication** — HttpOnly cookie-based JWT with refresh token rotation
- 💬 **Real-time Streaming** — Token-by-token AI response streaming via SSE
- 🤖 **Multi-AI Provider** — Gemini (default), OpenAI, Claude (future) — switch via env var
- ✏️ **Message Editing** — Edit past messages and regenerate responses
- 📤 **Chat Sharing** — Public read-only shareable links
- 📎 **File Uploads** — Images (JPEG/PNG/WEBP) and documents (PDF/TXT/DOCX)
- ⚙️ **AI Settings** — Configurable model, temperature, and max tokens per user
- 📊 **Usage Analytics** — Track token usage and request counts
- 🌗 **Dark/Light Mode** — System preference detection with manual toggle
- 📥 **Export** — Download chats as TXT or PDF (jsPDF)
- 🔍 **Search** — Search through conversation history
- 🏗️ **Clean Architecture** — AI provider abstraction, storage abstraction, service layers

## Tech Stack

**Frontend:** React 19 (Vite), Tailwind CSS v3, React Router, Axios, React Markdown, React Syntax Highlighter, jsPDF

**Backend:** Node.js, Express.js, Mongoose, Google GenAI SDK, OpenAI SDK, JWT, bcryptjs, Multer

**Database:** MongoDB Atlas

**AI:** Google Gemini (default: gemini-2.5-flash) | OpenAI (gpt-4.1-mini) | Claude (future)

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account ([mongodb.com/atlas](https://www.mongodb.com/atlas))
- Google AI Studio API key ([aistudio.google.com/apikey](https://aistudio.google.com/apikey)) — **free tier available**

### 1. Clone & Install

```bash
git clone <repo-url>
cd Upen
npm run install-all
```

### 2. Configure Environment

```bash
cp .env.example server/.env
```

Edit `server/.env` and fill in your values:
- `GEMINI_API_KEY` — Your Google Gemini API key (free from AI Studio)
- `MONGODB_URI` — Your MongoDB Atlas connection string
- `JWT_SECRET`, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET` — Random strings (use `openssl rand -hex 32`)

### 3. Run Development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000

## Google Gemini Setup (Default Provider)

1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Click **Create API Key**
3. Copy the key
4. Add it to your `server/.env` as `GEMINI_API_KEY`
5. Gemini offers a **free tier** — perfect for development

## OpenAI Setup (Optional)

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add it to your `.env` as `OPENAI_API_KEY`
4. Switch provider: `AI_PROVIDER=openai`
5. Ensure your account has credits and access to the model

## MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free account
2. Create a new cluster (free tier M0 is fine)
3. Click **Connect** → **Connect your application**
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Add your IP to the whitelist (or use `0.0.0.0/0` for development)

## Switching AI Providers

Change the `AI_PROVIDER` environment variable in `server/.env`:

```bash
# Use Google Gemini (default, free tier)
AI_PROVIDER=gemini

# Use OpenAI (requires paid API key)
AI_PROVIDER=openai

# Use Anthropic Claude (coming soon)
AI_PROVIDER=claude
```

No code changes required — the abstraction layer handles everything.

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | — |
| `AI_PROVIDER` | Active AI provider | `gemini` |
| `GEMINI_API_KEY` | Google Gemini API key | — |
| `GEMINI_MODEL` | Default Gemini model | `gemini-2.5-flash` |
| `OPENAI_API_KEY` | OpenAI API key (optional) | — |
| `OPENAI_MODEL` | Default OpenAI model | `gpt-4.1-mini` |
| `JWT_SECRET` | JWT signing secret | — |
| `ACCESS_TOKEN_SECRET` | Access token secret | — |
| `REFRESH_TOKEN_SECRET` | Refresh token secret | — |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `COOKIE_SECURE` | Secure cookie flag | `false` |
| `VITE_API_URL` | API URL for frontend | `http://localhost:5000/api` |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/refresh` | Refresh tokens |
| GET | `/api/auth/profile` | Get profile |

### Conversations
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/conversations` | List (paginated) |
| POST | `/api/conversations` | Create |
| PUT | `/api/conversations/:id` | Rename |
| DELETE | `/api/conversations/:id` | Soft delete |
| POST | `/api/conversations/:id/restore` | Restore |
| DELETE | `/api/conversations/:id/permanent` | Permanent delete |

### Messages
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/messages/:conversationId` | Get messages |
| POST | `/api/messages` | Send (SSE stream) |
| PUT | `/api/messages/:id` | Edit message |
| POST | `/api/messages/:id/regenerate` | Regenerate |
| DELETE | `/api/messages/:id` | Delete |

### Other
| Method | Endpoint | Description |
|---|---|---|
| GET/PUT | `/api/settings` | AI settings |
| POST/GET/DELETE | `/api/share` | Chat sharing |
| POST | `/api/upload/image` | Upload image |
| POST | `/api/upload/document` | Upload document |
| GET | `/api/usage` | Usage analytics |

## Production Deployment

```bash
# Build frontend
cd client && npm run build

# Start server (serves built frontend)
cd ../server && NODE_ENV=production node server.js
```

Set `COOKIE_SECURE=true` and `NODE_ENV=production` in production.

## Architecture

- **AI Provider Abstraction** — Swap Gemini/OpenAI/Claude via `AI_PROVIDER` env var
- **Storage Abstraction** — Swap local/S3/Cloudinary via `STORAGE_PROVIDER` env var
- **Redis-Ready** — Rate limiter uses pluggable store (drop in Redis when needed)
- **RAG-Ready** — Message attachments schema designed for future vector DB integration

## License

MIT
