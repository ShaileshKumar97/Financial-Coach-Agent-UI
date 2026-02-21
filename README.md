---
title: Financial Coach Agent - UI
emoji: 👀
colorFrom: blue
colorTo: purple
sdk: docker
app_port: 7860
pinned: false
license: mit
---

# Financial Coach Agent - UI

A voice interface for the Financial Coach Agent. It displays insights shared by the agent during a conversation.

## Key Features

- **Voice Support**: Talk to the agent in real-time using LiveKit.
- **Data Display**: Displays useful data shared by the agent during a conversation along with chat history.

## Getting Started

### 1. Installation

```bash
cd Financial-Coach-Agent-UI
npm install
```

### 2. Setup

```bash
cp .env.example .env
```

```env
LIVEKIT_URL=
LIVEKIT_API_KEY=
LIVEKIT_API_SECRET=
```

### 3. Usage

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the result.

## Tech Stack

- **Framework**: Next.js 15
- **Real-time**: LiveKit Components React
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React

---
*This repo uses base codebase from livekit's agent-starter-react example repo.*
