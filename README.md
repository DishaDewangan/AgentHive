# 🐝 AgentHive — Multi-Agent AI Workspace

![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=flat&logo=mongodb)
![Express](https://img.shields.io/badge/Express.js-Backend-000000?style=flat&logo=express)
![React](https://img.shields.io/badge/React.js-Frontend-61DAFB?style=flat&logo=react)
![Node](https://img.shields.io/badge/Node.js-Runtime-339933?style=flat&logo=node.js)
![Redux](https://img.shields.io/badge/Redux-Toolkit-764ABC?style=flat&logo=redux)
![LangGraph](https://img.shields.io/badge/LangGraph-Orchestration-1C3C3C?style=flat)
![Redis](https://img.shields.io/badge/Redis-Sessions-DC382D?style=flat&logo=redis)
![Qdrant](https://img.shields.io/badge/Qdrant-Vector%20DB-DC244C?style=flat)
![Docker](https://img.shields.io/badge/Docker-Containers-2496ED?style=flat&logo=docker)
![AWS](https://img.shields.io/badge/Deployed-AWS-FF9900?style=flat&logo=amazonaws)

> A full-stack multi-agent AI workspace that routes requests to specialized workflows for chat, coding, web search, document generation, image generation/analysis, and PDF question answering. Built with **React, Node.js, Express, MongoDB, LangGraph, and LangChain**.

🐙 **GitHub:** [DishaDewangan/AgentHive](https://github.com/DishaDewangan/AgentHive)

---

## 📌 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [AI Agents](#ai-agents)
- [Project Pipeline](#project-pipeline)
- [RAG Pipeline](#rag-pipeline)
- [Setup & Installation](#setup--installation)
- [Deployment](#deployment)
- [CI/CD Pipeline](#cicd-pipeline)
- [Key Implementations](#key-implementations)

---

## 📖 Overview

**AgentHive** is organized as a React frontend, an API gateway, and backend services for authentication, chat, agent processing, and billing. **LangGraph and LangChain** route each request to the right AI workflow. **Redis** supports sessions, short-lived chat memory, and agent rate limits, while **Qdrant** powers retrieval over uploaded PDFs.

Responses are request/response based; the application does not implement streaming.

---

## ✨ Features

### 🤖 AI Workflows
- LangGraph-routed agents for chat, coding, search, PDF, PDF RAG, PPT, vision, and image analysis
- General chat with saved conversation history
- Coding help and generated web-project artifacts
- Tavily web search, with results passed to the chat workflow
- PDF and PowerPoint generation
- Image generation and uploaded-image analysis
- Question answering over uploaded PDFs using Qdrant

### 🔐 Authentication & Security
- Firebase Google sign-in
- Firebase ID token verified by the auth service using Firebase Admin
- Seven-day Redis-backed sessions sent in an HTTP-only cookie
- Gateway middleware protects authenticated routes

### 💳 Usage & Billing
- Usage credits with Razorpay payments

### ⚙️ DevOps
- Dockerfiles for each backend service
- GitHub Actions deployment workflow for AWS

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React (Vite), Redux Toolkit, Tailwind CSS, Axios, Firebase Authentication |
| **Backend** | Node.js, Express, Mongoose, REST APIs, Microservices |
| **AI / GenAI** | LangGraph, LangChain, Groq, Google Gemini, OpenRouter, Tavily, RAG |
| **Databases & Storage** | MongoDB, Qdrant, Redis, AWS S3 (generated files) |
| **Payments** | Razorpay |
| **DevOps & Cloud** | Docker, GitHub Actions, AWS ECR + ECS (backend), S3 + CloudFront (frontend) |

---

## 🏗️ Architecture

The frontend sends requests through the API gateway, which routes them to the auth, chat, agent, or billing service. Protected requests use a Redis session; the agent service runs LangGraph workflows and connects to the required AI and external services.

```
Browser (React)
      │
      ▼
API Gateway
      ├── Auth Service ───── Firebase Admin, MongoDB, Redis
      ├── Chat Service ───── MongoDB
      ├── Agent Service ──── LangGraph workflows
      │                         ├── Model providers
      │                         ├── Tavily
      │                         ├── Qdrant
      │                         └── AWS S3
      └── Billing Service ── Razorpay, Auth Service

Redis is shared for sessions and short-lived chat memory.
```

---

## 📂 Project Structure

```
AgentHive/
│
├── .github/
│   └── workflows/
│       └── deploy.yml           # CI/CD to AWS
│
├── backend/
│   ├── gateway/                 # API gateway (+ Dockerfile)
│   ├── services/
│   │   ├── auth/                # Each service has its own Dockerfile
│   │   ├── chat/
│   │   ├── agent/
│   │   └── billing/
│   ├── shared/redis/
│   ├── docker-compose.yml       # Redis for local development
│   └── package.json
│
├── frontend/                    # React application (Vite)
├── PROJECT_DOCUMENTATION.md
└── README.md
```

---

## 🤖 AI Agents

| Agent | Description |
|-------|-------------|
| 💬 **Chat Agent** | General conversation and responses to search results |
| 💻 **Coding Agent** | Generates web-project files; also explains, reviews, debugs, optimizes, converts, and documents code |
| 🔎 **Search Agent** | Searches the web with Tavily; results are passed to the chat workflow |
| 📄 **PDF Agent** | Generates a downloadable PDF from a topic |
| 📚 **PDF RAG Agent** | Answers questions using relevant passages from an uploaded PDF |
| 📊 **PPT Agent** | Generates a PowerPoint presentation |
| 🖼️ **Vision Agent** | Generates an image from a prompt and stores it in S3 |
| 👁️ **Image Analyzer** | Analyzes an uploaded image |

---

## 🔄 Project Pipeline

```
User Request
     ↓
Frontend (React)
     ↓
API Gateway (session check via Redis)
     ↓
Agent Service
     ↓
LangGraph Router  (selected agent + uploaded file type)
     ├──────────────┐
     ▼              ▼
Specialized      Search Agent
Agent                 ↓
     │             Chat Agent
     └───────┬────────┘
             ▼
       Agent response
             ↓
       Frontend display
```

---

## 📚 RAG Pipeline

```
Uploaded PDF
      ↓
Text extraction
      ↓
Text splitting
      ↓
Embeddings → Qdrant storage
      ↓
Similarity search for relevant passages
      ↓
Passages added as model context
      ↓
LLM
      ↓
Answer based on the uploaded PDF
```

---

## ⚙️ Setup & Installation

**1. Clone the repository**
```bash
git clone https://github.com/DishaDewangan/AgentHive.git
cd AgentHive
```

**2. Configure services**

The app requires MongoDB, Redis, Firebase Authentication, and the provider credentials for the features you enable. The auth service also needs its Firebase Admin service-account file. Configure each service's `.env` and the frontend's `VITE_` variables as described in [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md).

> ⚠️ Never commit `.env` files, service-account files, API keys, or cloud credentials.

**3. Start Redis**
```bash
docker compose -f backend/docker-compose.yml up -d
```
> Redis is the only Docker Compose service; it does not start the full application.

**4. Install and run backend services** (each in its own terminal)

| Component | Directory |
|-----------|-----------|
| API gateway | `backend/gateway` |
| Authentication | `backend/services/auth` |
| Chat | `backend/services/chat` |
| Agent | `backend/services/agent` |
| Billing | `backend/services/billing` |

```bash
npm install
npm run dev
```

**5. Start the frontend**
```bash
cd frontend
npm install
npm run dev
```

---

## 🚀 Deployment

AgentHive is designed for deployment on AWS:

| Component | AWS service |
|-----------|-------------|
| Backend container images | Amazon ECR |
| Backend services | Amazon ECS |
| Frontend build | Amazon S3 |
| Frontend delivery | Amazon CloudFront |
| Automation | GitHub Actions |

Deployment requires the AWS credentials and resource identifiers configured as GitHub Actions secrets.

---

## 🔁 CI/CD Pipeline

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main`. It does not define a test stage.

```
Push to main
   ↓
GitHub Actions
   ├── Build and push backend images to ECR
   ├── Update backend services in ECS
   ├── Build frontend
   └── Sync frontend to S3 + invalidate CloudFront
```

---

## ✅ Key Implementations

| Feature | Status |
|---------|--------|
| Microservices with API gateway | ✅ |
| Firebase Google sign-in + Redis sessions | ✅ |
| LangGraph multi-agent routing | ✅ |
| Chat with saved conversation history | ✅ |
| Coding agent (generate, review, debug, convert) | ✅ |
| Tavily web search → chat workflow | ✅ |
| PDF & PPT generation | ✅ |
| Image generation (S3) & image analysis | ✅ |
| PDF RAG with Qdrant | ✅ |
| Redis chat memory & rate limits | ✅ |
| Razorpay usage credits | ✅ |
| Dockerized backend services | ✅ |
| GitHub Actions → AWS (ECR, ECS, S3, CloudFront) | ✅ |

---

## 👩‍💻 Author

**Disha Dewangan**
[![GitHub](https://img.shields.io/badge/GitHub-DishaDewangan-black?style=flat&logo=github)](https://github.com/DishaDewangan)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Disha%20Dewangan-blue?style=flat&logo=linkedin)](https://www.linkedin.com/in/disha-dewangan-9a0071291/)
[![LeetCode](https://img.shields.io/badge/LeetCode-DishaDewangan-orange?style=flat&logo=leetcode)](https://leetcode.com/DishaDewangan/)

---

If this project helped you, consider giving it a ⭐!
