# System Architecture

**Version:** 1.0.0  
**Last Updated:** 2026-05-22

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Next.js Frontend (React 18 + TypeScript + Tailwind)     │   │
│  │  - Dashboard UI                                          │   │
│  │  - Real-time updates (Socket.io)                         │   │
│  │  - Authentication (JWT)                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        API LAYER                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Express.js REST API (Node.js 18)                        │   │
│  │  - Authentication & Authorization                        │   │
│  │  - CRUD operations                                       │   │
│  │  - Real-time WebSocket (Socket.io)                       │   │
│  │  - Rate limiting & Security                              │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BUSINESS LOGIC LAYER                          │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Controllers & Services                                  │   │
│  │  - User management                                       │   │
│  │  - Wallet operations                                     │   │
│  │  - Project tracking                                      │   │
│  │  - Activity logging                                      │   │
│  │  - Analytics & reporting                                 │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    DATA ACCESS LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  PostgreSQL Database                                     │   │
│  │  - Relational data storage                               │   │
│  │  - ACID compliance                                       │   │
│  │  - Connection pooling                                    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    CACHE LAYER                                   │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Redis                                                   │   │
│  │  - Session storage                                       │   │
│  │  - Job queue (Bull)                                      │   │
│  │  - Real-time data cache                                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    WORKER LAYER                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Background Workers (Node.js)                            │   │
│  │  - Automation Agent (Bull Queue)                         │   │
│  │  - Wallet Monitor (Web3.js)                              │   │
│  │  - Blockchain Listener (Ethers.js)                       │   │
│  │  - Notification Worker (Multi-channel)                   │   │
│  │  - Task Scheduler (Node-cron)                            │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  - Blockchain RPC (Alchemy, Infura)                      │   │
│  │  - Telegram Bot API                                      │   │
│  │  - Discord Webhooks                                      │   │
│  │  - SMTP Email Service                                    │   │
│  │  - CoinGecko API (pricing)                               │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📦 Component Architecture

### Frontend (Next.js)

```
frontend/
├── app/
│   ├── (auth)/              # Authentication pages
│   ├── (dashboard)/         # Dashboard pages
│   ├── layout.tsx           # Root layout
│   └── page.tsx             # Home page
├── components/              # Reusable components
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── Dashboard/
│   ├── Wallets/
│   ├── Projects/
│   └── Analytics/
├── lib/                     # Utilities & hooks
│   ├── api.ts               # API client
│   ├── auth.ts              # Auth utilities
│   ├── socket.ts            # Socket.io client
│   └── hooks/
├── styles/                  # Global styles
└── types/                   # TypeScript types
```

**Key Features:**
- Server-side rendering (SSR)
- Static site generation (SSG)
- API routes for backend integration
- Real-time updates via Socket.io
- Dark mode support
- Responsive design

---

### Backend (Express.js)

```
backend/
├── src/
│   ├── app.js               # Express app setup
│   ├── config/              # Configuration
│   │   ├── database.js
│   │   ├── redis.js
│   │   └── blockchain.js
│   ├── controllers/         # Route handlers
│   │   ├── authController.js
│   │   ├── walletController.js
│   │   ├── projectController.js
│   │   └── ...
│   ├── middleware/          # Middleware
│   │   ├── auth.js
│   │   ├── validation.js
│   │   └── errorHandler.js
│   ├── models/              # Data models
│   ├── routes/              # API routes
│   ├── services/            # Business logic
│   └── utils/               # Helper functions
└── server.js                # Entry point
```

**Key Features:**
- RESTful API design
- JWT authentication
- Input validation (Joi)
- Error handling
- Rate limiting
- CORS support
- Socket.io integration

---

### Workers (Node.js)

```
workers/
├── automation-agent.js      # Main agent (Bull Queue)
├── wallet-monitor.js        # Balance & transaction monitoring
├── blockchain-listener.js   # On-chain event listener
├── notification-worker.js   # Multi-channel notifications
├── scheduler.js             # Task scheduling (node-cron)
└── queue-processor.js       # Queue job processor
```

**Key Features:**
- Concurrent job processing
- Automatic retries
- Error handling & logging
- Real-time updates via Socket.io
- Scheduled tasks (cron)
- Multi-chain support

---

## 🔄 Data Flow

### User Registration Flow

```
1. User submits registration form
   ↓
2. Frontend validates input
   ↓
3. POST /api/v1/auth/register
   ↓
4. Backend validates & hashes password
   ↓
5. Create user in PostgreSQL
   ↓
6. Create notification preferences
   ↓
7. Generate JWT token
   ↓
8. Return token to frontend
   ↓
9. Frontend stores token in localStorage
   ↓
10. Redirect to dashboard
```

### Wallet Sync Flow

```
1. User clicks "Sync Wallet"
   ↓
2. Frontend emits socket event
   ↓
3. Backend queues wallet-sync job
   ↓
4. Worker picks up job from queue
   ↓
5. Call blockchain RPC (Web3.js)
   ↓
6. Get wallet balance
   ↓
7. Update PostgreSQL
   ↓
8. Record balance history
   ↓
9. Emit real-time update via Socket.io
   ↓
10. Frontend updates UI
```

### Activity Logging Flow

```
1. User performs action (swap, bridge, mint)
   ↓
2. Frontend logs activity
   ↓
3. POST /api/v1/activities
   ↓
4. Backend validates & stores in PostgreSQL
   ↓
5. Queue notification job
   ↓
6. Notification worker sends alerts
   ↓
7. Update analytics cache in Redis
   ↓
8. Emit real-time update
```

---

## 🗄️ Database Schema

### Core Tables

**users**
- User accounts & authentication
- Profile information
- Last login tracking

**wallets**
- Multi-chain wallet addresses
- Balance tracking
- Sync history

**airdrop_projects**
- Project information
- Status & priority
- Estimated rewards

**activities**
- User actions (swap, bridge, mint, etc)
- Transaction tracking
- Status management

**tasks**
- Daily/weekly/recurring tasks
- Due dates & reminders
- Completion tracking

**notifications**
- In-app notifications
- Multi-channel delivery
- Read status

### Supporting Tables

- `wallet_groups` - Organize wallets
- `project_wallets` - Many-to-many relationship
- `wallet_balance_history` - Historical data
- `snapshots` - Project snapshots
- `agent_jobs` - Background job tracking
- `activity_logs` - Audit trail

---

## 🔐 Security Architecture

### Authentication

```
┌─────────────────┐
│  User Login     │
└────────┬────────┘
         ↓
┌─────────────────────────────────────┐
│  Verify email & password            │
│  - Hash comparison (bcryptjs)       │
│  - Rate limiting                    │
└────────┬────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  Generate JWT Token                 │
│  - Payload: user_id, email          │
│  - Expiry: 7 days                   │
│  - Secret: environment variable     │
└────────┬────────────────────────────┘
         ↓
┌─────────────────────────────────────┐
│  Return token to client             │
│  - Store in localStorage            │
│  - Include in Authorization header  │
└─────────────────────────────────────┘
```

### Authorization

```
Protected Route
    ↓
Extract JWT from header
    ↓
Verify signature & expiry
    ↓
Extract user_id from payload
    ↓
Attach user to request object
    ↓
Proceed to controller
```

### Data Protection

- **Passwords:** bcryptjs hashing (10 rounds)
- **Secrets:** Environment variables
- **API Keys:** Encrypted storage
- **Sensitive Data:** Never logged
- **HTTPS:** Required in production
- **CORS:** Whitelist frontend domain

---

## 📊 Scalability Strategy

### Horizontal Scaling

```
Load Balancer (nginx/HAProxy)
    ↓
┌───────────────────────────────────┐
│  Backend Instance 1               │
│  Backend Instance 2               │
│  Backend Instance 3               │
└───────────────────────────────────┘
    ↓
PostgreSQL (Primary)
    ↓
┌───────────────────────────────────┐
│  Read Replica 1                   │
│  Read Replica 2                   │
└───────────────────────────────────┘
```

### Caching Strategy

```
Request
    ↓
Check Redis cache
    ↓
If hit: Return cached data
If miss: Query database
    ↓
Cache result in Redis
    ↓
Return to client
```

### Worker Scaling

```
Job Queue (Redis)
    ↓
┌───────────────────────────────────┐
│  Worker 1 (5 concurrent jobs)     │
│  Worker 2 (5 concurrent jobs)     │
│  Worker 3 (5 concurrent jobs)     │
└───────────────────────────────────┘
```

---

## 🔄 Real-time Communication

### Socket.io Events

**Client → Server:**
- `join-user` - Join user room
- `wallet-sync-request` - Request wallet sync
- `activity-log` - Log activity

**Server → Client:**
- `wallet-synced` - Wallet balance updated
- `notification-sent` - New notification
- `task-started` - Task started
- `activity-recorded` - Activity logged

---

## 📈 Performance Optimization

### Database Optimization

- Connection pooling (pg-promise)
- Query optimization with indexes
- Prepared statements
- Batch operations

### Caching Strategy

- Redis for session storage
- Cache frequently accessed data
- Invalidate cache on updates
- TTL-based expiration

### Frontend Optimization

- Code splitting
- Image optimization
- CSS minification
- JavaScript bundling

### API Optimization

- Pagination for large datasets
- Field selection (sparse fieldsets)
- Compression (gzip)
- CDN for static assets

---

## 🚀 Deployment Architecture

### Development

```
Local Machine
├── Backend (localhost:3001)
├── Frontend (localhost:3000)
├── PostgreSQL (localhost:5432)
├── Redis (localhost:6379)
└── Workers (local processes)
```

### Production

```
Docker Compose / Kubernetes
├── Backend Container
├── Frontend Container
├── PostgreSQL Container
├── Redis Container
├── Automation Agent Container
├── Wallet Monitor Container
└── Notification Worker Container
```

---

## 📋 Technology Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 14 | Web framework |
| Frontend | React 18 | UI library |
| Frontend | TypeScript | Type safety |
| Frontend | Tailwind CSS | Styling |
| Frontend | Socket.io | Real-time |
| Backend | Express.js | API framework |
| Backend | Node.js 18 | Runtime |
| Backend | PostgreSQL | Database |
| Backend | Redis | Cache & Queue |
| Backend | Bull | Job queue |
| Backend | Web3.js | Blockchain |
| Backend | JWT | Authentication |
| Workers | Node.js | Runtime |
| Workers | Bull | Queue processing |
| Workers | node-cron | Scheduling |
| DevOps | Docker | Containerization |
| DevOps | Docker Compose | Orchestration |

---

**Architecture Version:** 1.0.0  
**Last Updated:** 2026-05-22  
**Maintained by:** BARGE Agent
