# Corvinum

A web app where an AI assistant interviews a client about an architecture project and turns the conversation into an editable briefing for the architect.

**Live demo:** [corvinum.vercel.app](https://corvinum.vercel.app) · [guided example](https://corvinum.vercel.app/chat?exemplo=1) (fictional data, no AI call)

> Final project for the IT technical course at FIAP School, 2026. The interface is in Portuguese because the product targets Brazilian architects and their clients.

## Features

- **Guided chat.** The assistant asks about the room, goals, users, dimensions, budget, deadline, style and accessibility needs.
- **Structured project context.** Each reply updates a validated schema. A partial update never erases what was already saved.
- **Editable briefing.** Fields are pre-filled from the conversation, manual edits are preserved, and the result can be downloaded as text.
- **Concept references.** Visual compositions based on the preferences the client stated.
- **Email verification.** Sign-up uses a 6-digit code sent over SMTP.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite, React Router |
| Backend | Node.js, Express |
| AI | Claude API (Anthropic), called only from the server |
| Validation | Zod |
| Email | Nodemailer |
| Tests | Vitest (35 tests in 6 files) |

## Getting started

Requires a recent version of [Node.js](https://nodejs.org) (22 or later).

```sh
git clone https://github.com/ferreira2907/corvinum.git
cd corvinum
npm install
```

Create `server/.env`. This file is ignored by Git, so never commit your keys.

```ini
ANTHROPIC_API_KEY=your-key

# Optional: only needed for the sign-up verification email
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=you@example.com
SMTP_PASS=your-app-password
MAIL_FROM=you@example.com
```

Then start the app:

```sh
npm run dev      # frontend at http://localhost:5173, API at http://localhost:8787
npm test         # run the test suite
npm run build    # production build in dist/
npm run server   # serve the API and the production build
```

Without an API key you can still open the guided example at `/chat?exemplo=1`.

## How it works

1. The frontend sends the conversation and the current project context to `POST /api/chat`.
2. The server builds the prompt and asks Claude for a structured response: a message for the client, context updates and open questions.
3. The server validates the response and merges the updates into the existing context.
4. If the call fails or the format is invalid, the previous context is kept and the user can try again.

## Project structure

```
shared/      project context schema and merge rules, used by both sides
server/      Express API, Claude integration, email and verification codes
src/         React pages, components and client-side logic
legado-html/ earlier plain HTML version, kept for reference
```

## Current limitations

This is a prototype. Accounts and projects are stored in the browser (`localStorage`), and the subscription checkout is simulated: no payment is processed.

## Team

Pedro Ferreira, Flavio Monteiro, Davi Amaral, Pietro Ferrari, Alexandre Guimarães and Vinicius Kusminsky.

## More documentation

Detailed notes in Portuguese: [LEIA-ME.md](LEIA-ME.md) and [PRE-BANCA.md](PRE-BANCA.md).
