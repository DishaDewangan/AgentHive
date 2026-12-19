# AgentHive 🚀

### Multi-Agent AI Workspace

AgentHive is a full-stack AI workspace built with **React, Node.js, Express, and MongoDB**. It uses **LangGraph and LangChain** to route requests to specialized AI workflows for chat, coding, search, document generation, image generation and analysis, and PDF question answering.

The application is organized as a frontend, an API gateway, and backend services for authentication, chat, agent processing, and billing. Redis supports sessions and short-lived chat memory; Qdrant is used for PDF retrieval.

---

## ✨ Features

* 🤖 **LangGraph-routed AI workflows**
* 💬 **General chat and saved conversation history**
* 💻 **Coding help and generated web-project artifacts**
* 🔎 **Tavily web search**
* 📄 **PDF and PowerPoint generation**
* 🖼️ **Image generation and uploaded-image analysis**
* 📚 **Question answering over uploaded PDFs with Qdrant**
* 🔐 **Firebase Google sign-in with Redis-backed sessions**
* 💳 **Usage credits and Razorpay payments**
* 🐳 **Dockerfiles for backend services**
* ☁️ **GitHub Actions deployment workflow for AWS**

---

## 🏗️ Architecture

The frontend sends requests through the API gateway. The gateway routes them to the authentication, chat, agent, or billing service. Protected requests use a Redis session; the agent service runs LangGraph workflows and connects to the required AI and external services.

```text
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

## 🤖 AI Agents

AgentHive routes requests through **LangGraph** to the appropriate workflow.

| Agent | Description |
|---|---|
| 💬 **Chat Agent** | General conversation and responses to search results |
| 💻 **Coding Agent** | Generates web-project files for code-generation requests; also explains, reviews, debugs, optimizes, converts, and documents code |
| 🔎 **Search Agent** | Searches the web with Tavily; its results are passed to the chat workflow |
| 📄 **PDF Agent** | Generates a downloadable PDF from a topic |
| 📚 **PDF RAG Agent** | Answers questions using relevant passages from an uploaded PDF |
| 📊 **PPT Agent** | Generates a PowerPoint presentation |
| 🖼️ **Vision Agent** | Generates an image from a prompt and stores it in S3 |
| 👁️ **Image Analyzer** | Analyzes an uploaded image |

---

## 🧠 Multi-Agent Workflow

```text
User Request
     │
     ▼
 Frontend
     │
     ▼
 API Gateway
     │
     ▼
 Agent Service
     │
      ▼
 LangGraph Router
      │
     ├──────────────┐
     ▼              ▼
Specialized      Search Agent
Agent                 │
     │                ▼
     │            Chat Agent
     └───────┬────────┘
             ▼
       Agent response
             │
             ▼
       Frontend display
```

The router selects a workflow based on the selected agent and, when a file is uploaded, its type. Search results are passed to the chat workflow before the response is returned. Responses are request/response based; the application does not implement streaming responses.

---

## 📚 RAG Pipeline

The PDF RAG workflow implements **Retrieval-Augmented Generation (RAG)** for question answering over an uploaded PDF.

```text
Uploaded PDF
      │
      ▼
Text extraction
      │
      ▼
Text splitting
      │
      ▼
Embeddings and Qdrant storage
      │
      ▼
Similarity search for relevant passages
      │
      ▼
Passages added as model context
      │
      ▼
LLM
      │
      ▼
Answer based on the uploaded PDF
```

The agent extracts and splits PDF text, stores embeddings in Qdrant, retrieves relevant passages for the user's question, and asks the model to answer using that context.

---

## 🛠️ Tech Stack

### Frontend

* React.js with Vite
* Redux Toolkit
* Tailwind CSS
* Axios
* Firebase Authentication

### Backend

* Node.js
* Express.js
* REST APIs
* Microservices
* Mongoose

### AI & GenAI

* LangGraph
* LangChain
* Groq, Google Gemini, and OpenRouter models
* Tavily web search
* Retrieval-Augmented Generation (RAG)

### Databases & Storage

* MongoDB
* Qdrant
* Redis
* AWS S3 for generated files

### DevOps & Cloud

* Docker
* GitHub Actions deployment workflow
* AWS ECR and ECS for backend services
* AWS S3 and CloudFront for the frontend

---

## 📁 Project Structure

```text
AgentHive/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── backend/
│   ├── gateway/                 # API gateway and Dockerfile
│   ├── services/
│   │   ├── auth/                # Each service has a Dockerfile
│   │   ├── chat/
│   │   ├── agent/
│   │   └── billing/
│   ├── shared/redis/
│   ├── docker-compose.yml
│   └── package.json
├── frontend/
│   └── React application (Vite)
├── PROJECT_DOCUMENTATION.md
└── README.md
```

---

## 🔐 Authentication

AgentHive uses **Firebase Authentication** for Google sign-in. The auth service verifies Firebase ID tokens with Firebase Admin, creates or finds the user in MongoDB, and stores a seven-day session in Redis. The session ID is sent to the browser in an HTTP-only cookie; the API gateway checks the session on protected routes.

The authentication flow includes:

* Google sign-in through Firebase
* Firebase ID-token verification by the auth service
* User lookup or creation in MongoDB
* Redis-backed session creation and logout
* Gateway middleware for protected routes

---

## ⚡ Redis

Redis is used for fast and temporary data operations, including:

* Seven-day browser sessions
* Short-lived chat memory
* Agent rate limits

---

## 🔍 Qdrant

**Qdrant** stores embeddings used by the PDF question-answering workflow.

It handles:

* Vector storage for uploaded PDF text chunks
* Similarity search for passages relevant to a question
* Retrieval of those passages as context for the model

---

## 🐳 Docker

Each backend service has its own Dockerfile. The only Docker Compose service is Redis for local development; Compose does not start the complete application.

Start Redis from the repository root using:

```bash
docker compose -f backend/docker-compose.yml up -d
```

---

## ☁️ AWS Deployment

AgentHive is designed for deployment on AWS.

| Component | AWS service |
|---|---|
| Backend container images | Amazon ECR |
| Backend services | Amazon ECS |
| Frontend build | Uploaded to Amazon S3 |
| Frontend delivery | Amazon CloudFront |
| Automation | GitHub Actions |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/DishaDewangan/AgentHive.git

cd AgentHive
```

### 2. Configure Services

The application requires MongoDB, Redis, Firebase Authentication, and the provider credentials for the features you enable. The auth service also needs its Firebase Admin service-account file. Configure each service's `.env` values and the frontend's `VITE_` variables as described in [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md).

> **Important:** Never commit `.env` files, service-account files, API keys, or cloud credentials to GitHub.

### 3. Start Redis

```bash
docker compose -f backend/docker-compose.yml up -d
```

### 4. Install and Run Backend Services

Install dependencies and run each component in its own terminal:

| Component | Directory |
|---|---|
| API gateway | `backend/gateway` |
| Authentication | `backend/services/auth` |
| Chat | `backend/services/chat` |
| Agent | `backend/services/agent` |
| Billing | `backend/services/billing` |

From each directory, run:

```bash
npm install
npm run dev
```

### 5. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🔄 CI/CD Pipeline

The workflow in `.github/workflows/deploy.yml` runs on pushes to `main`. It builds and pushes backend images to ECR, updates ECS services, builds the frontend, syncs it to S3, and invalidates CloudFront. The workflow does not define a test stage.

```text
Push to main
   │
   ▼
GitHub Actions
   │
   ├── Build and push backend images to ECR
   ├── Update backend services in ECS
   ├── Build frontend
   └── Sync frontend to S3 and invalidate CloudFront
```

Deployment requires the AWS credentials and resource identifiers configured as GitHub Actions secrets.

---

## 🎯 Key Engineering Concepts

AgentHive demonstrates practical implementation of:

* Microservices Architecture
* API Gateway Pattern
* Multi-Agent AI Systems
* Agent Orchestration
* LangGraph Workflows
* PDF Retrieval-Augmented Generation
* Vector Search with Qdrant
* AI model integrations
* Redis Session Management
* RESTful APIs
* Firebase Authentication
* Docker Containerization
* AWS deployment automation

---

## 📌 Project Highlights

| Area | Implementation |
|---|---|
| Architecture | API gateway and backend services |
| Agent workflows | Chat, coding, search, PDF, PDF RAG, PPT, vision, image analysis |
| Orchestration | LangGraph |
| LLM framework | LangChain |
| Models | Groq, Google Gemini, OpenRouter |
| PDF retrieval | Qdrant |
| Sessions and memory | Redis |
| Application data | MongoDB |
| Authentication | Firebase Authentication and Redis sessions |
| Backend deployment | Docker, ECR, ECS |
| Frontend deployment | S3 and CloudFront |
| Deployment automation | GitHub Actions |

---

## 👩‍💻 Author

### Disha Dewangan

**B.Tech Computer Science & Engineering (AI/ML)**
**SRM University AP**

* GitHub: [DishaDewangan](https://github.com/DishaDewangan)
* LinkedIn: [Disha Dewangan](https://www.linkedin.com/in/disha-dewangan-9a0071291/)

---

## ⭐ Support

If you found **AgentHive** useful, consider giving the repository a ⭐.

```text
⭐ Star the repository
🍴 Fork the project
🛠️ Build something with it
```
