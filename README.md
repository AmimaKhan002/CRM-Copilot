# CopilotCRM — AI-Assisted Support Platform

A production-ready **Next.js 14** web app that brings AI assistance directly into CRM support workflows. Built with **Gemini** support (Google), TypeScript throughout, and a sleek dark UI optimized for support agents.

---

## Features

### Core Workflows
| Feature | Description |
|---|---|
| **Ticket Summarization** | Instant AI analysis: sentiment, key issues, priority recommendation, resolution time estimate |
| **Suggested Replies** | Generate replies in 4 tones: Professional, Empathetic, Technical, Concise |
| **Knowledge Lookup** | AI surfaces relevant KB articles + a quick-answer from the ticket content |

### UX Details
- Full ticket conversation thread with customer/agent styling
- Customer profile card: tier (Free/Pro/Enterprise), join date, ticket history
- Status badges (Open, In Progress, Escalated, Resolved) + priority indicators
- Shimmer loading states while AI generates
- One-click copy for any AI output
- Thumbs up/down feedback on replies
- Search + filter tickets by status
- Relevance score bars on KB articles
- Prompt transparency panel in Compare tab

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 14 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS |
| **AI (Gemini)** | Simulated (swap in `@google/generative-ai`) |
| **Icons** | `lucide-react` |
| **Dev Tool** | Cursor IDE (AI-assisted development) |

---

## Project Structure

```
crm-copilot/
├── app/
│   ├── page.tsx              # Root page — composes all panels
│   ├── layout.tsx            # HTML shell
│   ├── globals.css           # Tailwind + custom animations
│   └── api/
│       └── gemini/route.ts   # Gemini API (simulated, easy to swap real key)
├── components/
│   ├── crm/
│   │   ├── Sidebar.tsx       # Ticket list, search, stats, agent profile
│   │   ├── TicketView.tsx    # Conversation thread + reply box
│   │   └── EmptyState.tsx    # Landing when no ticket selected
│   └── ai/
│       └── AICopilot.tsx     # 4-tab AI panel (Summary/Reply/Knowledge/Compare)
└── lib/
    ├── types.ts              # All TypeScript interfaces
    ├── mock-data.ts          # 5 realistic tickets + KB articles
    └── utils.ts              # cn(), formatTimestamp(), status/priority configs
```

---

## Quick Start

### 1. Clone & Install
```bash
git clone <your-repo>
cd crm-copilot
npm install
```

### 2. Environment Variables
```bash
cp .env.local.example .env.local
```
Edit `.env.local`:
```env
GEMINI_API_KEY=...               # Optional — get from ai.google.dev
```

### 3. Run Dev Server
```bash
npm run dev
# → http://localhost:3000
```

---

## How It Works

### AI API Routes

**`POST /api/gemini`** — Handles all AI actions. Currently uses realistic simulated responses. To enable real Gemini:

```bash
npm install @google/generative-ai
```

Then in `app/api/gemini/route.ts`, replace the `callGeminiAPI` stub:
```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
const result = await model.generateContent(prompt);
return result.response.text();
```

### Prompt Design
All prompts instruct the model to return **JSON only** (no markdown wrapping). The system prompt establishes role context. The user prompt provides ticket data in structured format. JSON is parsed and typed against TypeScript interfaces.

## Extending the App

### Add Real Tickets (CRM Integration)
Replace `MOCK_TICKETS` in `lib/mock-data.ts` with an API call to your CRM (Zendesk, Intercom, HubSpot, etc.):
```typescript
// lib/tickets.ts
export async function fetchTickets(): Promise<Ticket[]> {
  const res = await fetch('https://your-crm.com/api/tickets', {
    headers: { Authorization: `Bearer ${process.env.CRM_API_KEY}` }
  });
  return res.json();
}
```

### Add Streaming
Replace your Gemini call with a streaming implementation for real-time token updates:
```typescript
const stream = await client.messages.stream({ ... });
for await (const chunk of stream) {
  // send chunk via ReadableStream / Server-Sent Events
}
```

### Add Authentication
Drop in NextAuth.js:
```bash
npm install next-auth
```

### Add Persistence
Connect a database (Prisma + PostgreSQL) to save AI-generated summaries and replies per ticket.

---

## Cursor Development Notes

This project was built with **Cursor IDE** using:
- **Cmd+K** for inline code edits (refactoring components, fixing types)  
- **Cmd+L** for chat-driven feature additions (adding tabs, API routes)
- **Tab completion** for repetitive patterns (status/priority config maps)
- **.cursorrules** for project-specific context (component structure, naming conventions)

Estimated time savings vs manual coding: ~60% on boilerplate, UI polish, and type definitions.

---

## License
MIT
