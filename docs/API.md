# API Architecture & Endpoints

**Version:** 1.0.0  
**Base URL:** `http://localhost:3001/api/v1`  
**Authentication:** JWT Bearer Token

---

## 🔐 Authentication Endpoints

### POST /auth/register
Register new user account.

**Request:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string",
  "full_name": "string"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "string",
    "email": "string",
    "token": "jwt_token"
  }
}
```

---

### POST /auth/login
Login user account.

**Request:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "string",
    "email": "string",
    "token": "jwt_token"
  }
}
```

---

### POST /auth/logout
Logout user (invalidate token).

**Response:** `200 OK`
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### POST /auth/refresh
Refresh JWT token.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "token": "new_jwt_token"
  }
}
```

---

## 👤 User Endpoints

### GET /users/profile
Get current user profile.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "string",
    "email": "string",
    "full_name": "string",
    "avatar_url": "string",
    "bio": "string",
    "created_at": "2026-05-22T00:00:00Z"
  }
}
```

---

### PUT /users/profile
Update user profile.

**Request:**
```json
{
  "full_name": "string",
  "bio": "string",
  "avatar_url": "string"
}
```

**Response:** `200 OK`

---

### PUT /users/password
Change password.

**Request:**
```json
{
  "current_password": "string",
  "new_password": "string"
}
```

**Response:** `200 OK`

---

## 💰 Wallet Endpoints

### GET /wallets
List all user wallets.

**Query Parameters:**
- `chain` (optional): Filter by chain
- `is_active` (optional): Filter by active status
- `page` (optional): Pagination
- `limit` (optional): Items per page

**Response:** `200 OK`
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "address": "0x...",
      "label": "string",
      "chain": "ethereum",
      "network": "mainnet",
      "balance": "1.5",
      "is_active": true,
      "created_at": "2026-05-22T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5
  }
}
```

---

### POST /wallets
Add new wallet.

**Request:**
```json
{
  "address": "0x...",
  "label": "string",
  "chain": "ethereum",
  "network": "mainnet",
  "notes": "string"
}
```

**Response:** `201 Created`

---

### GET /wallets/:id
Get wallet details.

**Response:** `200 OK`

---

### PUT /wallets/:id
Update wallet.

**Request:**
```json
{
  "label": "string",
  "notes": "string",
  "is_active": true
}
```

**Response:** `200 OK`

---

### DELETE /wallets/:id
Delete wallet.

**Response:** `200 OK`

---

### POST /wallets/:id/sync
Sync wallet balance from blockchain.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "balance": "1.5",
    "last_synced": "2026-05-22T04:19:27Z"
  }
}
```

---

## 📊 Airdrop Project Endpoints

### GET /projects
List all projects.

**Query Parameters:**
- `status` (optional): research, farming, testnet, completed, claimable
- `priority` (optional): low, medium, high
- `search` (optional): Search by name
- `page` (optional): Pagination
- `limit` (optional): Items per page

**Response:** `200 OK`

---

### POST /projects
Create new project.

**Request:**
```json
{
  "name": "string",
  "symbol": "string",
  "description": "string",
  "logo_url": "string",
  "official_link": "string",
  "status": "research",
  "priority": "medium",
  "start_date": "2026-05-22",
  "end_date": "2026-06-22",
  "snapshot_date": "2026-06-15",
  "notes": "string",
  "strategy": "string"
}
```

**Response:** `201 Created`

---

### GET /projects/:id
Get project details with statistics.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "string",
    "status": "farming",
    "priority": "high",
    "participating_wallets": 5,
    "total_points": "1000.5",
    "total_activities": 25,
    "completed_activities": 20,
    "estimated_reward": "100",
    "actual_reward": null,
    "created_at": "2026-05-22T00:00:00Z"
  }
}
```

---

### PUT /projects/:id
Update project.

**Response:** `200 OK`

---

### DELETE /projects/:id
Delete project.

**Response:** `200 OK`

---

### POST /projects/:id/wallets
Add wallet to project.

**Request:**
```json
{
  "wallet_id": 1
}
```

**Response:** `201 Created`

---

### DELETE /projects/:id/wallets/:wallet_id
Remove wallet from project.

**Response:** `200 OK`

---

## 📝 Activity Endpoints

### GET /activities
List all activities.

**Query Parameters:**
- `wallet_id` (optional): Filter by wallet
- `project_id` (optional): Filter by project
- `activity_type` (optional): bridge, swap, mint, staking, quest, testnet, daily_task
- `status` (optional): pending, completed, failed
- `date_from` (optional): Start date
- `date_to` (optional): End date
- `page` (optional): Pagination

**Response:** `200 OK`

---

### POST /activities
Create new activity.

**Request:**
```json
{
  "wallet_id": 1,
  "project_id": 1,
  "activity_type": "swap",
  "amount": "1.5",
  "value_usd": "3000",
  "tx_hash": "0x...",
  "status": "completed",
  "notes": "string"
}
```

**Response:** `201 Created`

---

### GET /activities/:id
Get activity details.

**Response:** `200 OK`

---

### PUT /activities/:id
Update activity.

**Response:** `200 OK`

---

### DELETE /activities/:id
Delete activity.

**Response:** `200 OK`

---

## ✅ Task Endpoints

### GET /tasks
List all tasks.

**Query Parameters:**
- `status` (optional): pending, in_progress, completed
- `priority` (optional): low, medium, high
- `project_id` (optional): Filter by project
- `page` (optional): Pagination

**Response:** `200 OK`

---

### POST /tasks
Create new task.

**Request:**
```json
{
  "title": "string",
  "description": "string",
  "task_type": "daily",
  "priority": "medium",
  "due_date": "2026-05-25T10:00:00Z",
  "project_id": 1,
  "repeat_interval": "daily",
  "repeat_end_date": "2026-06-22"
}
```

**Response:** `201 Created`

---

### PUT /tasks/:id
Update task.

**Response:** `200 OK`

---

### PUT /tasks/:id/complete
Mark task as completed.

**Response:** `200 OK`

---

### DELETE /tasks/:id
Delete task.

**Response:** `200 OK`

---

## 📌 Notes Endpoints

### GET /notes
List all notes.

**Query Parameters:**
- `project_id` (optional): Filter by project
- `note_type` (optional): strategy, alpha, research, analysis, snapshot
- `is_pinned` (optional): Filter pinned notes
- `page` (optional): Pagination

**Response:** `200 OK`

---

### POST /notes
Create new note.

**Request:**
```json
{
  "title": "string",
  "content": "markdown content",
  "note_type": "strategy",
  "project_id": 1,
  "is_pinned": false
}
```

**Response:** `201 Created`

---

### PUT /notes/:id
Update note.

**Response:** `200 OK`

---

### DELETE /notes/:id
Delete note.

**Response:** `200 OK`

---

## 📊 Analytics Endpoints

### GET /analytics/dashboard
Get dashboard analytics summary.

**Response:** `200 OK`
```json
{
  "success": true,
  "data": {
    "total_wallets": 5,
    "total_projects": 10,
    "active_projects": 7,
    "total_activities": 150,
    "completed_activities": 120,
    "completed_tasks": 45,
    "pending_tasks": 12,
    "wallet_performance": [...],
    "project_progress": [...],
    "activity_chart": [...],
    "weekly_progress": [...]
  }
}
```

---

### GET /analytics/wallet/:id
Get wallet performance analytics.

**Response:** `200 OK`

---

### GET /analytics/project/:id
Get project progress analytics.

**Response:** `200 OK`

---

### GET /analytics/activity-summary
Get activity summary by type.

**Response:** `200 OK`

---

## 🔔 Notification Endpoints

### GET /notifications
List user notifications.

**Query Parameters:**
- `is_read` (optional): Filter by read status
- `page` (optional): Pagination

**Response:** `200 OK`

---

### PUT /notifications/:id/read
Mark notification as read.

**Response:** `200 OK`

---

### PUT /notifications/read-all
Mark all notifications as read.

**Response:** `200 OK`

---

### DELETE /notifications/:id
Delete notification.

**Response:** `200 OK`

---

### GET /notification-preferences
Get notification preferences.

**Response:** `200 OK`

---

### PUT /notification-preferences
Update notification preferences.

**Request:**
```json
{
  "telegram_enabled": true,
  "telegram_chat_id": "string",
  "discord_enabled": true,
  "discord_webhook_url": "string",
  "email_enabled": true,
  "reminder_snapshot": true,
  "reminder_daily_task": true,
  "reminder_project_update": true
}
```

**Response:** `200 OK`

---

## 🔄 Export/Import Endpoints

### GET /export/csv
Export data as CSV.

**Query Parameters:**
- `type` (optional): wallets, projects, activities, tasks

**Response:** `200 OK` (CSV file)

---

### GET /export/excel
Export data as Excel.

**Query Parameters:**
- `type` (optional): wallets, projects, activities, tasks

**Response:** `200 OK` (Excel file)

---

### POST /import/wallets
Import wallets from CSV/Excel.

**Request:** Form data with file

**Response:** `200 OK`

---

## ⚠️ Error Responses

All endpoints return error responses in this format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

**Common Status Codes:**
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity
- `429` - Too Many Requests
- `500` - Internal Server Error

---

## 🔐 Authentication

All endpoints (except `/auth/*`) require JWT token in header:

```
Authorization: Bearer <jwt_token>
```

---

## 📈 Rate Limiting

- **Default:** 100 requests per 15 minutes per user
- **Auth endpoints:** 5 requests per 15 minutes per IP
- **Export endpoints:** 10 requests per hour per user

---

**API Documentation Complete**
