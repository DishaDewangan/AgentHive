# AgentHive Project Documentation

## 1. Overview

AgentHive is a full-stack, multi-agent AI application built with React and Node.js. It provides a chat-oriented workspace with agent routing, web search, coding artifact generation, PDF and presentation generation, image generation, image analysis, PDF retrieval-augmented generation (RAG), conversation history, usage credits, and Razorpay billing.

The repository is divided into:

- A Vite/React frontend.
- An Express API gateway.
- Five backend components: gateway, authentication, chat, agent, and billing.
- Redis for sessions, conversation memory, and rate limiting.
- MongoDB/Mongoose for users, conversations, messages, and payments.
- External AI, storage, search, and payment providers.

## 2. Product Capabilities

### Chat and conversation management

- Google sign-in through Firebase Authentication.
- Redis-backed seven-day browser sessions.
- One or more persisted conversations per user.
- Conversation titles based on the user's first prompt.
- Ordered message history loaded from MongoDB.
- Short-term chat memory cached in Redis.

### Agent modes

The frontend offers manual agent selection and automatic routing:

| Mode | Behavior |
|---|---|
| Auto | Uses file type when a PDF or image is uploaded; otherwise routes the prompt through an LLM classifier |
| Chat | General conversation, explanations, learning, and technical answers |
| Search | Searches the web with Tavily, then sends results to the chat model |
| Coding | Classifies coding intent and either emits project files or explains/reviews/optimizes code |
| PDF | Generates a styled PDF document from a topic |
| PPT | Generates a six-slide PowerPoint presentation |
| Vision | Creates an image using Pollinations |
| PDF RAG | Extracts an uploaded PDF, creates vector embeddings, retrieves relevant chunks, and answers from the PDF |
| Image Analyzer | Uses Gemini to analyze an uploaded image; exposed through automatic file routing |

### Other UI features

- Responsive desktop and mobile sidebar.
- Markdown rendering with tables, lists, links, and fenced code.
- Syntax highlighting and code-copy controls.
- Uploaded PDF/image preview and removal.
- Browser speech recognition controls.
- Search-result images and generated images with lightbox viewing.
- A generated-code side panel with file tabs, Monaco editor, and HTML/CSS/JS preview.
- Billing drawer with current plan, credit usage, and Razorpay upgrades.
- Loading animation while the agent is processing.

## 3. High-Level Architecture

```text
Browser
  |
  | React / Firebase Google login
  v
API Gateway : PORT
  |-- /api/auth/*    ----------------> Auth Service
  |-- /api/chat/*    + session check -> Chat Service
  |-- /api/agent/*   + session check -> Agent Service
  |-- /api/billing/* + session check -> Billing Service
                                      |
                                      +-> Redis
                                      +-> MongoDB
                                      +-> Firebase Admin
                                      +-> AI providers
                                      +-> AWS S3
                                      +-> Razorpay
                                      +-> Tavily
                                      +-> Qdrant
```

### Request path

1. The React application calls the gateway using `VITE_SERVER_URL`.
2. The gateway forwards auth requests without the session middleware.
3. Protected routes first read the `session` HTTP-only cookie.
4. The gateway looks up `session-<id>` in Redis.
5. If found, it attaches `x-user-id` to the downstream request.
6. Backend services use that header as the authenticated user identity.
7. Service-to-service calls bypass the public gateway where configured.

The gateway also enables credentials for CORS and uses the configured frontend origin.

## 4. Repository Structure

```text
.
|-- .github/workflows/deploy.yml       # AWS ECR/ECS/S3/CloudFront deployment
|-- backend/
|   |-- docker-compose.yml             # Local Redis service
|   |-- package.json                   # Backend root Redis dependency
|   |-- shared/redis/redis.js          # Shared Redis client
|   |-- gateway/
|   |   |-- index.js
|   |   |-- controllers/
|   |   |-- middleware/
|   |   |-- utils/
|   |   `-- Dockerfile
|   `-- services/
|       |-- auth/
|       |-- chat/
|       |-- agent/
|       `-- billing/
|-- frontend/
|   |-- src/App.jsx
|   |-- src/pages/
|   |-- src/components/
|   |-- src/features/
|   |-- src/redux/
|   |-- utils/
|   `-- package.json
`-- PROJECT_DOCUMENTATION.md
```

## 5. Backend Components

### 5.1 API Gateway

Default source: `backend/gateway/index.js`

Port: `PORT`

Responsibilities:

- CORS handling.
- HTTP request logging.
- Cookie parsing.
- Redis session validation.
- Reverse proxying.
- Propagation of `x-user-id` to protected services.
- `/api/me` for the current session user.

Key public and protected routes:

| External route | Target | Protection |
|---|---|---|
| `/api/auth/*` | Auth service | None |
| `/api/chat/*` | Chat service | Redis session |
| `/api/agent/*` | Agent service | Redis session |
| `/api/billing/*` | Billing service | Redis session |
| `/api/me` | Gateway controller | Redis session |

The gateway returns HTTP 400 for missing or expired sessions and HTTP 500 for middleware errors.

### 5.2 Authentication Service

Default source: `backend/services/auth/index.js`

Responsibilities:

- Firebase ID-token verification.
- MongoDB user creation and lookup.
- Redis session creation and deletion.
- Credit and plan updates.
- Per-agent credit deduction.

Routes exposed to the gateway:

| Method | Route | Purpose |
|---|---|---|
| POST | `/login` | Verify Firebase token and create a session |
| GET | `/logout` | Delete the Redis session and browser cookie |
| POST | `/update-plan` | Apply a paid plan and credits |
| POST | `/deduct-credits` | Deduct credits for an agent request |

New users receive:

- Plan: `free`
- Starting credits: `100`
- Total credits: `100`
- No plan expiry date until a plan is assigned

Sessions use Redis keys:

- `session-<sessionId>` stores serialized user data for seven days.
- `user-session-<mongoUserId>` maps a user to the active session ID for seven days.

### 5.3 Chat Service

Default source: `backend/services/chat/index.js`

Responsibilities:

- Create conversations.
- List conversations newest-first.
- Rename conversations.
- Persist user and assistant messages.
- Persist images and code artifacts on assistant messages.
- Retrieve conversation history.

Routes:

| Method | Route | Purpose |
|---|---|---|
| GET | `/create-conversation` | Create an empty conversation |
| GET | `/get-conversations` | List conversations for the authenticated user |
| POST | `/update-conversation` | Update a conversation title |
| POST | `/save-message` | Save a chat message |
| GET | `/get-messages/:conversationId` | Load message history |

The agent service saves the user message before graph invocation and saves the final assistant response afterward.

### 5.4 Agent Service

Default source: `backend/services/agent/index.js`

Single protected endpoint:

| Method | Route | Input | Purpose |
|---|---|---|---|
| POST | `/chat` | Multipart: `prompt`, `conversationId`, `agent`, optional `file` | Runs the LangGraph agent workflow |

Uploaded files:

- Accepted MIME types: `application/pdf` and images.
- Maximum size: 20 MB.
- Stored temporarily in `backend/services/agent/temp/`.
- Removed after PDF/image processing.

### 5.5 Billing Service

Default source: `backend/services/billing/index.js`

Routes:

| Method | Route | Purpose |
|---|---|---|
| POST | `/create` | Create a Razorpay order and payment record |
| POST | `/verify` | Verify signature and apply plan credits |

Plans:

| Plan | INR amount | Credits added | Validity |
|---|---:|---:|---|
| Free | 0 | 100 initial credits | 30-day expiry is set on payment updates |
| Starter | 199 | 500 | 30 days |
| Pro | 499 | 1000 | 30 days |

On payment verification:

1. The HMAC SHA-256 signature is checked.
2. The MongoDB payment is marked `paid`.
3. The billing service calls the auth service `/update-plan`.
4. The auth service adds the credits and sets the plan expiry to 30 days.

## 6. Agent Routing and Execution

The agent workflow is implemented with LangGraph.

```text
START
  |
  v
router
  |-- explicit agent (except "auto") -> selected agent
  |-- uploaded PDF                  -> pdfRag
  |-- uploaded image                -> imageAnalyzer
  `-- no explicit/file mode         -> LLM route

  chat --------> END
  search ------> chat ------> END
  coding ------> END
  pdf ---------> END
  ppt ---------> END
  vision ------> END
  pdfRag ------> END
  imageAnalyzer -> END
```

The search node first obtains search results and images. It then routes state to the chat node, which answers with the search context.

The default router prompt recognizes chat, search, coding, PDF, PPT, and vision categories.

### LLM providers

| Agent/function | Provider/model |
|---|---|
| Chat | Groq: `openai/gpt-oss-120b` |
| Search | Groq: `openai/gpt-oss-120b` |
| Coding generation and coding response | OpenRouter: `deepseek/deepseek-chat` |
| Intent routing for coding | Groq by default through `getModel("intent")` |
| PDF/PPT routing and generation | Groq by default |
| Image prompt transformation | Groq by default |
| Image analysis | Gemini: `gemini-2.5-flash` |
| Embeddings | Gemini: `gemini-embedding-001` |

Provider selection is centralized in `backend/services/agent/config/llmModels.js`.

## 7. Agent Behavior Details

### Chat agent

- Loads Redis/MongoDB conversation history.
- Keeps a Redis in-memory window of at most 20 messages.
- Supplies search results as context when available.
- Uses structured Markdown formatting for detailed answers.
- Deducts one credit after success.

### Search agent

- Runs Tavily general search.
- Requests five results and included images.
- Passes results and images into the chat agent.
- Deducts five credits.

### Coding agent

- Checks rate limits and credits.
- Classifies the request into:
  - CODE_GENERATION
  - CODE_REVIEW
  - CODE_EXPLANATION
  - DEBUGGING
  - OPTIMIZATION
  - CONVERSION
  - DOCUMENTATION
- Code generation returns strict JSON containing file names and content.
- The frontend renders those files in the artifact panel and can preview HTML/CSS/JavaScript.
- Non-generation requests return Markdown.
- Deducts ten credits.

### PDF agent

- Generates structured JSON: title, subtitle, and 4-8 sections.
- Converts the JSON into an A4 PDF with PDFKit.
- Uploads the file to S3.
- Returns a signed download URL lasting 24 minutes in the implementation.
- Deducts ten credits.

### PPT agent

- Generates title, subtitle, and exactly six content slides.
- Builds a wide-layout PPTX with PptxGenJS.
- Uploads the presentation to S3.
- Returns a signed download URL lasting 24 hours.
- Deducts ten credits.

### Vision agent

- Uses the selected LLM to expand the user prompt into an image prompt.
- Calls the Pollinations image endpoint.
- Uploads the PNG to S3.
- Returns a Markdown image and signed download URL lasting 24 minutes.
- Deducts ten credits.

### PDF RAG agent

- Reads the temporary uploaded PDF.
- Uses PDFParse for text extraction.
- Splits text into 1,000-character chunks with 200-character overlap.
- Creates a temporary Qdrant collection named `pdf-<timestamp>`.
- Retrieves five relevant chunks.
- Answers only from retrieved PDF context.
- Deletes the temporary uploaded file in `finally`.
- Deducts ten credits.

### Image analyzer

- Reads the uploaded image as Base64.
- Sends text and image content to Gemini.
- Supports extraction, charts, tables, and general image description.
- Deletes the temporary uploaded file.
- Deducts ten credits.

## 8. Rate Limits and Credits

### Redis rate limits

The agent service applies a 60-second Redis counter per user and agent:

| Agent key | Maximum per minute |
|---|---:|
| chat | 20 |
| search | 5 |
| coding | 5 |
| pdf | 5 |
| ppt | 5 |
| image | 5 |

The image analyzer and image generator share the `image` limit key.

When exceeded, the service raises HTTP 429 with a structured message and retry time.

### Credit costs

| Agent | Credits |
|---|---:|
| chat | 1 |
| search | 5 |
| coding | 10 |
| pdf | 10 |
| ppt | 10 |
| vision | 10 |
| image analysis | 10 |
| PDF RAG | 10 |

Unknown agent names fall back to one credit in the auth-service cost table.

The auth service checks the user's balance before decrementing and returns HTTP 400 if credits are insufficient.

## 9. Redis Usage

Shared client:

- `backend/shared/redis/redis.js`
- Reads `REDIS_URL`.
- Logs connection events.

Redis key patterns:

| Pattern | Data |
|---|---|
| `session-<sessionId>` | Serialized current-user session |
| `user-session-<mongoUserId>` | Active session ID |
| `messages-<conversationId>` | Latest 20 chat memory entries |
| `rate:<mongoUserId>:<agent>` | One-minute rate counter |

## 10. MongoDB Data Model

### User

```text
firebaseUid       String, unique
name              String
email             String
avatar            String
plan              String, default "free"
credits           Number, default 100
totalCredits      Number, default 100
planExpiresAt     Date
timestamps        createdAt, updatedAt
```

### Conversation

```text
title             String, default "New Chat"
userId            String
timestamps        createdAt, updatedAt
```

### Message

```text
conversationId    ObjectId -> Conversation
role              "user" | "assistant"
content           String
images            String[]
artifacts[]
  id              Number
  type            String
  title           String
  files[]
    name          String
    content       String
timestamps        createdAt, updatedAt
```

### Payment

```text
userId            String
orderId           String
paymentId         String
amount            Number
currency          String, default "INR"
credits           Number
plan              String
status            "created" | "paid" | "failed"
timestamps        createdAt, updatedAt
```

Each backend database-backed service uses an independent Mongoose connection to `MONGODB_URI`.

## 11. Frontend Architecture

### Entry and application state

- `frontend/src/main.jsx` mounts React under Redux `Provider`.
- `frontend/src/App.jsx` loads `/api/me` on startup and stores the result in Redux.
- `frontend/src/pages/Home.jsx` renders sidebar, chat area, artifact panel, and login modal.

Redux slices:

| Slice | State |
|---|---|
| `user` | `userData` |
| `conversation` | `conversations`, `selectedConversation` |
| `message` | `messages`, `artifacts`, `isLoading` |

### Frontend API features

The `frontend/src/features/` modules are small Axios wrappers:

- Get or create conversations.
- Get or save messages.
- Send multipart agent requests.
- Update conversation titles.
- Check current user.
- Log out.
- Create and verify Razorpay orders.

The shared Axios client sets `baseURL` to `VITE_SERVER_URL` and `withCredentials: true`.

### UI layout

- Desktop sidebar: expandable/collapsible conversation list.
- Mobile sidebar: overlay drawer.
- Central chat: navigation, messages, and input.
- Artifact panel: desktop side panel or mobile overlay.
- Billing: right-side animated drawer.
- Login: full-screen modal until the session user is loaded.

### Speech and file input

- Uses Web Speech API when `SpeechRecognition` or `webkitSpeechRecognition` is available.
- Recognition runs in English with interim results.
- Files are accepted for PDF and image MIME types.
- Browser-side preview uses `URL.createObjectURL`.

## 12. Environment Variables

Create separate `.env` files for each service or set variables in the deployment environment. `.env` files are intentionally excluded by `.gitignore`.

### Gateway

| Variable | Purpose |
|---|---|
| `PORT` | Gateway listen port |
| `FRONTEND_URL` | Allowed CORS origin |
| `AUTH_SERVICE` | Auth service base URL |
| `CHAT_SERVICE` | Chat service base URL |
| `AGENT_SERVICE` | Agent service base URL |
| `BILLING_SERVICE` | Billing service base URL |
| `REDIS_URL` | Redis connection URL |

### Auth, chat, agent, and billing services

| Variable | Services | Purpose |
|---|---|---|
| `PORT` | All | Service listen port |
| `MONGODB_URI` | Auth, chat, agent, billing | MongoDB connection |
| `REDIS_URL` | Shared/gateway/auth/agent | Redis connection |
| `AUTH_SERVICE` | Agent/billing | Auth service base URL |
| `CHAT_SERVICE` | Agent | Chat service base URL |

The auth service also requires a Firebase Admin service account file at `backend/services/auth/serviceAccountKey.json`. The filename is ignored by Git.

### Agent service

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Groq models |
| `GOOGLE_API_KEY` | Gemini models and embeddings |
| `OPENROUTER_API_KEY` | OpenRouter DeepSeek coding model |
| `TAVILY_API_KEY` | Tavily web search |
| `QDRANT_URL` | Qdrant endpoint |
| `AWS_REGION` | AWS S3 region |
| `AWS_ACCESS_KEY_ID` | AWS access key |
| `AWS_SECRET_KEY` | AWS secret key |
| `AWS_BUCKET_NAME` | Generated artifact bucket |

### Billing service

| Variable | Purpose |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay API key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay API secret |
| `AUTH_SERVICE` | Auth service base URL |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_SERVER_URL` | Public API gateway URL |
| `VITE_FIREBASE_API_KEY` | Firebase Web API key |
| `VITE_RAZORPAY_KEY_ID` | Razorpay browser checkout key |

## 13. Local Development

### Primitives

- Node.js and npm.
- MongoDB.
- Redis.
- Firebase project and service account.
- Provider credentials for the enabled agent features.
- Optional AWS S3 bucket.
- Optional Qdrant instance.

### 1. Start Redis

From `backend/`:

```bash
docker compose up -d
```

Redis is exposed on port 6379.

### 2. Configure each service

Create `.env` files in the gateway and service directories. The `dotenv` configuration loads the service-local working directory.

Example shared values:

```dotenv
MONGODB_URI=mongodb://localhost:27017/agenthive
REDIS_URL=redis://localhost:6379
AUTH_SERVICE=http://localhost:8001
CHAT_SERVICE=http://localhost:8002
AGENT_SERVICE=http://localhost:8003
BILLING_SERVICE=http://localhost:8004
FRONTEND_URL=http://localhost:5173
```

Use each service's expected port:

| Component | Suggested port |
|---|---:|
| Gateway | 8000 |
| Auth | 8001 |
| Chat | 8002 |
| Agent | 8003 |
| Billing | 8004 |
| Frontend Vite server | 5173 |

### 3. Start backend services

In separate terminals:

```bash
cd backend/gateway && npm install && npm run dev
cd backend/services/auth && npm install && npm run dev
cd backend/services/chat && npm install && npm run dev
cd backend/services/agent && npm install && npm run dev
cd backend/services/billing && npm install && npm run dev
```

Production-style start:

```bash
npm start
```

### 4. Start frontend

```bash
cd frontend
npm install
npm run dev
```

Create `frontend/.env`:

```dotenv
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### 5. Verify

Open the Vite URL, sign in with Google, create a chat, and select an agent.

Each service root route can also be checked:

- `http://localhost:8000/`
- `http://localhost:8001/`
- `http://localhost:8002/`
- `http://localhost:8003/`
- `http://localhost:8004/`

## 14. Docker

Each backend service has a Dockerfile. They are built from the `backend` context so they can copy shared Redis code.

Examples:

```bash
docker build -f backend/gateway/Dockerfile -t gateway backend
docker build -f backend/services/auth/Dockerfile -t auth-service backend
docker build -f backend/services/chat/Dockerfile -t chat-service backend
docker build -f backend/services/agent/Dockerfile -t agent-service backend
docker build -f backend/services/billing/Dockerfile -t billing-service backend
```

Each Dockerfile:

- Uses `node` as the base image.
- Installs the backend root dependency and service dependency.
- Copies shared Redis code.
- Sets a working directory.
- Starts `npm start`.

Exposed container ports:

| Service | Port |
|---|---:|
| Gateway | 8000 |
| Auth | 8001 |
| Chat | 8002 |
| Agent | 8003 |
| Billing | 8004 |

## 15. AWS Deployment

The GitHub Actions workflow in `.github/workflows/deploy.yml` runs on pushes to `main`.

### Backend deployment

1. Configure AWS credentials.
2. Authenticate with Amazon ECR.
3. Build five Docker images.
4. Tag and push images to ECR.
5. Force-new-deployment each ECS service.

Required or referenced GitHub secrets:

| Secret | Purpose |
|---|---|
| `AWS_REGION` | AWS region |
| `AWS_ACCOUNT_ID` | ECR account ID |
| `AWS_ACCESS_KEY` | AWS access key |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key |
| `ECS_CLUSTER` | ECS cluster name |
| `GATEWAY_SERVICE` | ECS gateway service |
| `AUTH_SERVICE` | ECS auth service |
| `CHAT_SERVICE` | ECS chat service |
| `AGENT_SERVICE` | ECS agent service |
| `BILLING_SERVICE` | ECS billing service |

### Frontend deployment

1. Install frontend dependencies.
2. Run `npm run build`.
3. Sync `frontend/dist` to an S3 bucket.
4. Invalidate the CloudFront distribution.

Additional required secrets:

| Secret | Purpose |
|---|---|
| `S3_BUCKET` | Static website artifact bucket |
| `CLOUDFRONT_DISTRIBUTION_ID` | CloudFront distribution |

## 16. Testing and Validation

The repository does not currently contain an automated test suite.

Available built-in validation:

```bash
cd frontend
npm run build
npm run lint
```

Backend package scripts only define `dev` and `start`; each backend package currently has no test script.

Recommended manual validation:

1. Test login and logout.
2. Create and switch conversations.
3. Reload and verify persisted history.
4. Test auto routing and every explicit agent.
5. Upload one PDF and one image.
6. Verify generated PDF/PPT/image links.
7. Verify coding file artifacts and HTML preview.
8. Verify credit deduction and insufficient-credit behavior.
9. Verify rate-limit responses.
10. Complete Razorpay test payments and verify plan updates.

## 17. Security and Operational Considerations

The current implementation is suitable as an application prototype but should be hardened before production use.

- Authentication currently uses Redis session cookies; cookies are marked `httpOnly` and `sameSite=strict`.
- `secure` is hard-coded to `false` and should be environment-dependent.
- Firebase service-account credentials must remain outside Git.
- Redis is used without TLS configuration in local setup; production Redis should use secure transport.
- MongoDB credentials should be treated as secrets.
- AI, AWS, Qdrant, Tavily, and Razorpay credentials must use deployment secret management.
- S3 objects receive signed URLs but no application authorization check beyond the chat flow.
- Uploaded files are stored on the agent service filesystem.
- The Multer filename uses `Date.now()` plus the original name and could collide.
- Agent LLM responses are parsed as JSON in coding/PDF/PPT agents without schema validation.
- Credit deduction is fire-and-forget for agent utilities; failures are logged and can return `null`.
- Agent service error middleware references `error` in the fallback body, which may be undefined in some paths.
- Protected routes depend on `x-user-id`; downstream services should validate that header or authenticate service-to-service traffic in production.
- Conversation authorization is not enforced inside chat endpoints by object ownership; the gateway supplies a user ID but chat document queries mostly use the conversation ID directly.
- Logout does not currently delete `user-session-<mongoUserId>`, only `session-<sessionId>`.
- Payment status `failed` is defined but not actively set by the implementation.
- The paid flow adds credits and changes plan expiry, but does not implement subscription cancellation or renewal automation.
- There is no automated test suite or database migration system.

## 18. Known Implementation Notes

- The chat service model file is named `coversation.model.js`; it exports the normal `Conversation` model.
- A search path returns search results to the chat node before chat credit deduction.
- The PDF RAG collection is newly created for each request.
- Redis memory is loaded from MongoDB when not already cached.
- Message history uses MongoDB documents and Redis only for agent context.
- The agent route supports only multipart POST requests.
- The frontend sends `"auto"` when Auto mode is selected; the graph maps it to automatic routing.
- The chat service has no dedicated title-generation model; the title is set from the user's prompt text.
- The billing drawer does not refresh `userData` after a successful Razorpay handler; a new session lookup or reload is needed for the UI to reflect updated credits.
- The frontend uses direct browser loading of Razorpay Checkout from `index.html`.
- The frontend README is the Vite template; the root README is the concise project overview, and this file contains the detailed project documentation.

## 19. Development Checklist

Before extending AgentHive:

1. Add focused tests for routing, credit deduction, session handling, and payment verification.
2. Replace direct LLM JSON parsing with validated structured output.
3. Add authorization checks for conversations and messages.
4. Move billing credit updates to an idempotent transaction or job.
5. Add structured logging and request IDs.
6. Centralize environment configuration and validate required variables at startup.
7. Add health endpoints and graceful Redis/MongoDB shutdown.
8. Move temporary upload cleanup into consistent middleware.
9. Add CI for lint, build, Docker build, and backend tests.
