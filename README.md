# AgentHive

### A multi-agent AI workspace

AgentHive is a React and Node.js application for chatting with specialized AI agents. It includes conversation history, coding assistance, web search, document and presentation generation, image generation and analysis, PDF question answering, and paid plans.

The application is organized as a frontend, an API gateway, and backend services for authentication, chat, agents, and billing.

---

## Features

- Google sign-in using Firebase Authentication.
- Conversation history and Redis-backed sessions.
- Automatic or manual selection of an AI agent.
- Coding assistance and generated code artifacts.
- Web search using Tavily.
- PDF and PowerPoint generation.
- Image generation and image analysis.
- PDF question answering using embeddings and Qdrant.
- Usage credits and Razorpay payments.

## Architecture

```text
React frontend
      |
      v
Express API gateway
      |
      +--> Authentication service
      +--> Chat service
      +--> Agent service --> AI providers, Tavily, Qdrant, S3
      +--> Billing service --> Razorpay
      |
      +--> Redis sessions

Backend services --> MongoDB
```

The gateway validates the session and forwards the authenticated user ID to protected services. Firebase verifies sign-in tokens; Redis stores sessions and short-lived chat memory; MongoDB stores application records.

## AI Agents

| Agent | Function |
|---|---|
| Chat | General conversation |
| Coding | Coding help and code artifact generation |
| Search | Web search followed by an AI response |
| PDF | Creates PDF documents |
| PPT | Creates PowerPoint presentations |
| Vision | Generates images |
| PDF RAG | Retrieves relevant content from an uploaded PDF to answer questions |
| Image Analyzer | Analyzes uploaded images |

Agent routing and execution are implemented with LangGraph and LangChain. The configured model providers include Google Gemini, Groq, and OpenRouter.

## RAG pipeline

For PDF question answering, the agent extracts and splits document text, creates embeddings, stores and retrieves vectors using Qdrant, then uses the relevant passages as context for an answer.

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, Redux Toolkit, Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Sessions and memory | Redis |
| Agent orchestration | LangGraph, LangChain |
| Search and vector retrieval | Tavily, Qdrant |
| Authentication | Firebase Authentication and Firebase Admin |
| Integrations | AWS S3, Razorpay |
| Deployment | Docker and GitHub Actions |

## Project Structure

```text
AgentHive/
├── .github/workflows/       # Deployment workflow
├── backend/
│   ├── gateway/              # API gateway
│   ├── services/
│   │   ├── auth/             # Authentication
│   │   ├── chat/             # Conversations and messages
│   │   ├── agent/            # Agent workflows
│   │   └── billing/          # Plans and payments
│   ├── shared/redis/         # Shared Redis client
│   └── docker-compose.yml    # Redis for local development
├── frontend/                 # React application
├── PROJECT_DOCUMENTATION.md  # Detailed project and setup documentation
└── README.md
```

## Getting Started

The frontend and backend services are started separately. Configure the required environment variables for each service before running the application. See [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) for the service configuration, dependencies, and detailed local setup.

Start Redis for local development:

```bash
docker compose -f backend/docker-compose.yml up -d redis
```

Start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Install dependencies and run the backend gateway and services from their respective directories. They require configured MongoDB, Firebase, Redis, AI-provider, and integration credentials as applicable.

## Docker and Deployment

The backend services have individual Dockerfiles. The Compose file in `backend/` starts Redis; it does not start the complete application. The repository also contains a GitHub Actions workflow for deployment.

## Project Documentation

For the detailed architecture, service responsibilities, environment variables, local development instructions, deployment notes, and known implementation limitations, see [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md).
