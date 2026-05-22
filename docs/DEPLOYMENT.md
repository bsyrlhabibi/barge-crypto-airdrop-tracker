# Deployment Guide

**Version:** 1.0.0  
**Last Updated:** 2026-05-22

---

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development](#local-development)
3. [Docker Deployment](#docker-deployment)
4. [Production Deployment](#production-deployment)
5. [Environment Configuration](#environment-configuration)
6. [Database Setup](#database-setup)
7. [Monitoring & Logging](#monitoring--logging)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- Node.js 18+
- npm 9+
- Docker & Docker Compose
- PostgreSQL 14+ (if not using Docker)
- Redis 7+ (if not using Docker)
- Git

### Required Accounts
- Alchemy API key (for RPC endpoints)
- Telegram Bot Token (for notifications)
- Discord Webhook URL (for notifications)
- SMTP credentials (for email notifications)

---

## Local Development

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/barge-crypto-airdrop-tracker.git
cd barge-crypto-airdrop-tracker
```

### 2. Setup Environment Variables

**Backend:**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

**Frontend:**
```bash
cp frontend/.env.local.example frontend/.env.local
# Edit frontend/.env.local with your values
```

**Workers:**
```bash
cp workers/.env.example workers/.env
# Edit workers/.env with your values
```

### 3. Install Dependencies

```bash
# Backend
cd backend
npm install
cd ..

# Frontend
cd frontend
npm install
cd ..

# Workers
cd workers
npm install
cd ..
```

### 4. Setup Database

```bash
# Create database
createdb barge_airdrop

# Run migrations
psql -U postgres -d barge_airdrop -f database/schema.sql

# Seed data (optional)
psql -U postgres -d barge_airdrop -f database/seeds/initial-data.sql
```

### 5. Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Server running on http://localhost:3001
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
# App running on http://localhost:3000
```

**Terminal 3 - Automation Agent:**
```bash
cd workers
npm run start
```

**Terminal 4 - Wallet Monitor:**
```bash
cd workers
npm run wallet-monitor
```

**Terminal 5 - Notification Worker:**
```bash
cd workers
npm run notification-worker
```

---

## Docker Deployment

### 1. Build Images

```bash
docker-compose build
```

### 2. Start Services

```bash
docker-compose up -d
```

### 3. Verify Services

```bash
# Check running containers
docker-compose ps

# View logs
docker-compose logs -f

# Check specific service
docker-compose logs backend
```

### 4. Database Initialization

```bash
# Run migrations
docker-compose exec backend npm run db:migrate

# Seed data
docker-compose exec backend npm run db:seed
```

### 5. Access Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001/api/v1
- Health Check: http://localhost:3001/health

---

## Production Deployment

### Option 1: AWS EC2

#### 1. Launch EC2 Instance
```bash
# Ubuntu 22.04 LTS recommended
# Instance type: t3.medium or larger
# Storage: 50GB+ SSD
```

#### 2. Install Dependencies
```bash
sudo apt update
sudo apt install -y docker.io docker-compose git curl

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

#### 3. Clone Repository
```bash
git clone https://github.com/yourusername/barge-crypto-airdrop-tracker.git
cd barge-crypto-airdrop-tracker
```

#### 4. Setup Environment
```bash
cp backend/.env.example backend/.env
cp frontend/.env.local.example frontend/.env.local
# Edit with production values
```

#### 5. Deploy with Docker Compose
```bash
docker-compose -f docker-compose.yml up -d
```

#### 6. Setup SSL with Let's Encrypt
```bash
sudo apt install -y certbot python3-certbot-nginx

sudo certbot certonly --standalone -d yourdomain.com

# Update nginx config with SSL certificates
```

---

### Option 2: Heroku

#### 1. Install Heroku CLI
```bash
curl https://cli.heroku.com/install.sh | sh
heroku login
```

#### 2. Create Heroku Apps
```bash
heroku create barge-backend
heroku create barge-frontend
```

#### 3. Add PostgreSQL & Redis
```bash
heroku addons:create heroku-postgresql:standard-0 -a barge-backend
heroku addons:create heroku-redis:premium-0 -a barge-backend
```

#### 4. Set Environment Variables
```bash
heroku config:set NODE_ENV=production -a barge-backend
heroku config:set JWT_SECRET=your_secret -a barge-backend
# Set other variables...
```

#### 5. Deploy
```bash
git push heroku main
```

---

### Option 3: DigitalOcean App Platform

#### 1. Connect Repository
- Go to DigitalOcean App Platform
- Connect your GitHub repository
- Select main branch

#### 2. Configure Services
- Backend: Node.js 18
- Frontend: Node.js 18
- Workers: Node.js 18

#### 3. Set Environment Variables
- Add all required .env variables in App Platform dashboard

#### 4. Deploy
- Click "Deploy" button

---

## Environment Configuration

### Backend (.env)

```env
NODE_ENV=production
PORT=3001
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=barge_airdrop
DB_USER=postgres
DB_PASSWORD=your_secure_password
REDIS_HOST=your-redis-host
REDIS_PORT=6379
JWT_SECRET=your_very_secure_jwt_secret_key
FRONTEND_URL=https://yourdomain.com
ETHEREUM_RPC=https://eth-mainnet.g.alchemy.com/v2/YOUR_KEY
POLYGON_RPC=https://polygon-mainnet.g.alchemy.com/v2/YOUR_KEY
# ... other RPC endpoints
TELEGRAM_BOT_TOKEN=your_telegram_token
DISCORD_WEBHOOK_URL=your_discord_webhook
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_app_password
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api/v1
NEXT_PUBLIC_SOCKET_URL=https://api.yourdomain.com
NEXT_PUBLIC_THEME_DEFAULT=dark
```

---

## Database Setup

### Backup Database

```bash
# Local backup
pg_dump -U postgres barge_airdrop > backup_$(date +%Y%m%d_%H%M%S).sql

# Docker backup
docker-compose exec postgres pg_dump -U postgres barge_airdrop > backup.sql
```

### Restore Database

```bash
# Local restore
psql -U postgres barge_airdrop < backup.sql

# Docker restore
docker-compose exec -T postgres psql -U postgres barge_airdrop < backup.sql
```

### Run Migrations

```bash
# Docker
docker-compose exec backend npm run db:migrate

# Local
cd backend && npm run db:migrate
```

---

## Monitoring & Logging

### View Logs

```bash
# Docker logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f automation-agent

# Specific service
docker-compose logs -f --tail=100 backend
```

### Monitor Performance

```bash
# CPU & Memory usage
docker stats

# Database connections
docker-compose exec postgres psql -U postgres -c "SELECT count(*) FROM pg_stat_activity;"

# Redis info
docker-compose exec redis redis-cli info
```

### Setup Monitoring Stack (Optional)

```bash
# Add Prometheus & Grafana
docker-compose -f docker-compose.monitoring.yml up -d
```

---

## Troubleshooting

### Database Connection Failed

```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Check connection
docker-compose exec postgres psql -U postgres -c "SELECT 1"

# View logs
docker-compose logs postgres
```

### Redis Connection Failed

```bash
# Check Redis is running
docker-compose ps redis

# Test connection
docker-compose exec redis redis-cli ping

# View logs
docker-compose logs redis
```

### Backend Not Starting

```bash
# Check logs
docker-compose logs backend

# Rebuild image
docker-compose build --no-cache backend

# Restart
docker-compose restart backend
```

### Frontend Build Failed

```bash
# Clear cache
docker-compose exec frontend rm -rf .next

# Rebuild
docker-compose build --no-cache frontend

# Restart
docker-compose restart frontend
```

### Workers Not Processing Jobs

```bash
# Check Redis queue
docker-compose exec redis redis-cli

# List queues
> KEYS bull:*

# Check job status
> HGETALL bull:wallet-sync:data
```

---

## Performance Optimization

### Database Optimization

```sql
-- Analyze query performance
EXPLAIN ANALYZE SELECT * FROM activities WHERE user_id = 1;

-- Create indexes
CREATE INDEX idx_activities_user_created ON activities(user_id, created_at DESC);
```

### Redis Optimization

```bash
# Monitor Redis memory
docker-compose exec redis redis-cli info memory

# Clear old data
docker-compose exec redis redis-cli FLUSHDB
```

### Frontend Optimization

```bash
# Enable compression
# Update next.config.js with compression settings

# Optimize images
# Use next/image component

# Code splitting
# Implement dynamic imports
```

---

## Security Checklist

- [ ] Change default passwords
- [ ] Enable HTTPS/SSL
- [ ] Setup firewall rules
- [ ] Enable database backups
- [ ] Setup monitoring & alerts
- [ ] Enable rate limiting
- [ ] Setup CORS properly
- [ ] Rotate JWT secret regularly
- [ ] Use environment variables for secrets
- [ ] Enable database encryption
- [ ] Setup VPN/private network
- [ ] Enable audit logging

---

## Scaling Considerations

### Horizontal Scaling

```bash
# Run multiple backend instances
docker-compose up -d --scale backend=3

# Use load balancer (nginx, HAProxy)
```

### Database Scaling

```bash
# Read replicas
# Connection pooling (PgBouncer)
# Sharding for large datasets
```

### Caching Strategy

```bash
# Redis caching
# CDN for static assets
# Browser caching headers
```

---

## Support & Resources

- Documentation: https://github.com/yourusername/barge-crypto-airdrop-tracker/wiki
- Issues: https://github.com/yourusername/barge-crypto-airdrop-tracker/issues
- Discussions: https://github.com/yourusername/barge-crypto-airdrop-tracker/discussions

---

**Last Updated:** 2026-05-22  
**Maintained by:** BARGE Agent
