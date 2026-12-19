# AgentHive 🚀

### Production-Ready Multi-Agent AI Platform

AgentHive is a **production-ready multi-agent AI platform** built with the **MERN stack, LangGraph, LangChain, RAG, Qdrant, Redis, Docker, and AWS**.

The platform follows a **microservices architecture** to orchestrate specialized AI agents for coding, document analysis, vision, presentations, and intelligent search.

---

## ✨ Features

* 🤖 **Multi-Agent AI System**
* 🧠 **LangGraph-based Agent Orchestration**
* 🔗 **LangChain Integration**
* 📚 **Retrieval-Augmented Generation (RAG)**
* 🔍 **Qdrant Vector Database**
* ⚡ **Redis-based Session Management & AI Memory**
* 💬 **Streaming AI Responses**
* 💻 **Coding Agent**
* 📄 **PDF / Document Agent**
* 👁️ **Vision Agent**
* 📊 **PPT Generation Agent**
* 🔎 **Search Agent**
* 🔐 **JWT Authentication**
* 🏗️ **Microservices Architecture**
* 🐳 **Docker Containerization**
* ☁️ **AWS Deployment**
* 🚀 **GitHub Actions CI/CD**

---

## 🏗️ Architecture

AgentHive follows a **microservices architecture** with separate services for authentication, chat, agent orchestration, and API management.

```text
                         ┌─────────────────────┐
                         │      Frontend       │
                         │   React + Redux     │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │    API Gateway      │
                         └──────────┬──────────┘
                                    │
              ┌─────────────────────┼─────────────────────┐
              │                     │                     │
              ▼                     ▼                     ▼
      ┌────────────────┐    ┌────────────────┐    ┌────────────────┐
      │  Auth Service  │    │  Chat Service  │    │ Agent Service  │
      └────────────────┘    └───────┬────────┘    └───────┬────────┘
                                    │                     │
                                    │                     ▼
                                    │             ┌──────────────────┐
                                    │             │    LangGraph     │
                                    │             │ Agent Orchestrator│
                                    │             └────────┬─────────┘
                                    │                      │
                                    │          ┌───────────┼───────────┐
                                    │          │           │           │
                                    │          ▼           ▼           ▼
                                    │       Coding        PDF       Vision
                                    │       Agent         Agent      Agent
                                    │
                                    ▼
                             ┌───────────────┐
                             │     Redis     │
                             │ Memory/Session│
                             └───────────────┘

                         ┌─────────────────────┐
                         │       Qdrant        │
                         │    Vector Database  │
                         └─────────────────────┘
```

---

## 🤖 AI Agents

AgentHive provides multiple specialized AI agents that are orchestrated through **LangGraph**.

| Agent                | Description                                             |
| -------------------- | ------------------------------------------------------- |
| 💻 **Coding Agent**  | Generates, explains, and assists with programming tasks |
| 📄 **PDF Agent**     | Answers questions from uploaded documents using RAG     |
| 👁️ **Vision Agent** | Analyzes and understands image-based inputs             |
| 📊 **PPT Agent**     | Assists with presentation generation                    |
| 🔎 **Search Agent**  | Performs intelligent information retrieval              |

---

## 🧠 Multi-Agent Workflow

```text
User Request
     │
     ▼
 API Gateway
     │
     ▼
 Chat Service
     │
     ▼
 LangGraph Orchestrator
     │
     ├──────────────┐
     │              │
     ▼              ▼
Specialized      Tool Calling
Agent              │
     │              │
     └───────┬──────┘
             ▼
        LLM Response
             │
             ▼
      Streaming Response
             │
             ▼
           User
```

LangGraph coordinates the agents and routes tasks to the appropriate specialized workflow.

---

## 📚 RAG Pipeline

AgentHive implements **Retrieval-Augmented Generation (RAG)** for document-grounded question answering.

```text
PDF / Document
      │
      ▼
Document Processing
      │
      ▼
Text Chunking
      │
      ▼
Embeddings
      │
      ▼
Qdrant Vector Database
      │
      ▼
Similarity Search
      │
      ▼
Relevant Context
      │
      ▼
LLM
      │
      ▼
Grounded Response
```

The RAG pipeline allows the AI to retrieve relevant information from uploaded documents before generating a response.

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Redux Toolkit
* Tailwind CSS
* Axios

### Backend

* Node.js
* Express.js
* REST APIs
* JWT Authentication
* Microservices

### AI & GenAI

* LangGraph
* LangChain
* OpenRouter
* Large Language Models (LLMs)
* Multi-Agent Systems
* AI Tool Calling
* Retrieval-Augmented Generation (RAG)

### Databases & Storage

* MongoDB
* Qdrant
* Redis

### DevOps & Cloud

* Docker
* GitHub Actions
* AWS ECS
* AWS S3
* AWS CloudFront

---

## 📁 Project Structure

```text
AgentHive/
│
├── frontend/
│   └── React application
│
├── gateway-service/
│   └── API Gateway
│
├── auth-service/
│   └── Authentication & Authorization
│
├── chat-service/
│   └── Chat & Streaming functionality
│
├── agent-service/
│   ├── Coding Agent
│   ├── PDF Agent
│   ├── Vision Agent
│   ├── PPT Agent
│   ├── Search Agent
│   └── LangGraph workflows
│
├── shared/
│   ├── Redis utilities
│   ├── Qdrant utilities
│   └── Common utilities
│
├── docker-compose.yml
│
└── .github/
    └── workflows/
        └── CI/CD pipelines
```

---

## 🔐 Authentication

AgentHive uses **JWT-based authentication** to secure user access and backend services.

The authentication layer supports:

* User registration
* User login
* JWT token generation
* Protected routes
* Authentication middleware
* Role-based access control

---

## ⚡ Redis

Redis is used for fast and temporary data operations, including:

* Session management
* AI conversation memory
* Caching
* Temporary data storage
* Fast data access

---

## 🔍 Qdrant

**Qdrant** serves as the vector database for the RAG pipeline.

It handles:

* Document embeddings
* Vector storage
* Semantic similarity search
* Relevant document retrieval
* Context retrieval for LLM responses

---

## 🐳 Docker

AgentHive uses **Docker** to containerize its services and maintain consistent development and deployment environments.

Run the application using:

```bash
docker compose up --build
```

---

## ☁️ AWS Deployment

AgentHive is designed for deployment on AWS.

| Component        | AWS Service       |
| ---------------- | ----------------- |
| Backend Services | Amazon ECS        |
| Static Frontend  | Amazon S3         |
| Content Delivery | Amazon CloudFront |
| Containers       | Docker            |
| CI/CD            | GitHub Actions    |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/DishaDewangan/AgentHive.git

cd AgentHive
```

### 2. Install Dependencies

Frontend:

```bash
cd frontend
npm install
```

Backend services:

```bash
cd ../gateway-service
npm install

cd ../auth-service
npm install

cd ../chat-service
npm install

cd ../agent-service
npm install
```

### 3. Configure Environment Variables

Create the required `.env` files for each service.

Example:

```env
MONGODB_URI=
JWT_SECRET=

REDIS_URL=

QDRANT_URL=
QDRANT_API_KEY=

OPENROUTER_API_KEY=

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=
AWS_S3_BUCKET=
```

> **Important:** Never commit `.env` files, API keys, AWS credentials, or other secrets to GitHub.

### 4. Run with Docker

```bash
docker compose up --build
```

---

## 🔄 CI/CD Pipeline

AgentHive uses **GitHub Actions** for continuous integration and deployment.

```text
Git Push
   │
   ▼
GitHub Actions
   │
   ├── Build
   ├── Test
   ├── Docker Build
   └── Deploy
          │
          ▼
         AWS
```

This enables automated and repeatable deployment workflows.

---

## 🎯 Key Engineering Concepts

AgentHive demonstrates practical implementation of:

* Microservices Architecture
* API Gateway Pattern
* Multi-Agent AI Systems
* Agent Orchestration
* LangGraph Workflows
* RAG Architecture
* Vector Search
* LLM Tool Calling
* AI Memory
* Redis Session Management
* RESTful APIs
* JWT Authentication
* Docker Containerization
* CI/CD
* AWS Cloud Deployment

---

## 📌 Project Highlights

| Area             | Implementation       |
| ---------------- | -------------------- |
| Architecture     | Microservices        |
| AI Agents        | 5 Specialized Agents |
| Orchestration    | LangGraph            |
| LLM Framework    | LangChain            |
| RAG              | Qdrant               |
| Memory           | Redis                |
| Backend          | Node.js + Express    |
| Frontend         | React.js             |
| Authentication   | JWT                  |
| Containerization | Docker               |
| Cloud            | AWS                  |
| CI/CD            | GitHub Actions       |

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
