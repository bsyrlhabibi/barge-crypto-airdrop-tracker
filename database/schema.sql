-- ============================================================================
-- BARGE CRYPTO AIRDROP TRACKER - DATABASE SCHEMA
-- ============================================================================
-- Complete relational database schema for production
-- PostgreSQL 14+
-- ============================================================================

-- ============================================================================
-- USERS TABLE
-- ============================================================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  avatar_url VARCHAR(255),
  bio TEXT,
  is_active BOOLEAN DEFAULT true,
  is_verified BOOLEAN DEFAULT false,
  verification_token VARCHAR(255),
  verification_token_expires TIMESTAMP,
  reset_token VARCHAR(255),
  reset_token_expires TIMESTAMP,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_is_active ON users(is_active);

-- ============================================================================
-- WALLETS TABLE
-- ============================================================================
CREATE TABLE wallets (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  address VARCHAR(255) NOT NULL,
  label VARCHAR(100),
  chain VARCHAR(50) NOT NULL, -- ethereum, polygon, arbitrum, optimism, etc
  network VARCHAR(50), -- mainnet, testnet
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  balance DECIMAL(30, 18) DEFAULT 0,
  last_synced TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP,
  UNIQUE(user_id, address, chain)
);

CREATE INDEX idx_wallets_user_id ON wallets(user_id);
CREATE INDEX idx_wallets_address ON wallets(address);
CREATE INDEX idx_wallets_chain ON wallets(chain);
CREATE INDEX idx_wallets_is_active ON wallets(is_active);

-- ============================================================================
-- WALLET GROUPS TABLE
-- ============================================================================
CREATE TABLE wallet_groups (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  color VARCHAR(7), -- hex color
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, name)
);

CREATE INDEX idx_wallet_groups_user_id ON wallet_groups(user_id);

-- ============================================================================
-- WALLET GROUP MEMBERS TABLE
-- ============================================================================
CREATE TABLE wallet_group_members (
  id SERIAL PRIMARY KEY,
  group_id INTEGER NOT NULL REFERENCES wallet_groups(id) ON DELETE CASCADE,
  wallet_id INTEGER NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(group_id, wallet_id)
);

CREATE INDEX idx_wallet_group_members_group_id ON wallet_group_members(group_id);
CREATE INDEX idx_wallet_group_members_wallet_id ON wallet_group_members(wallet_id);

-- ============================================================================
-- AIRDROP PROJECTS TABLE
-- ============================================================================
CREATE TABLE airdrop_projects (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  symbol VARCHAR(20),
  description TEXT,
  logo_url VARCHAR(255),
  official_link VARCHAR(255),
  status VARCHAR(50) NOT NULL DEFAULT 'research', -- research, farming, testnet, completed, claimable
  priority VARCHAR(20) NOT NULL DEFAULT 'medium', -- low, medium, high
  start_date DATE,
  end_date DATE,
  snapshot_date DATE,
  estimated_reward DECIMAL(30, 18),
  actual_reward DECIMAL(30, 18),
  notes TEXT,
  strategy TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP
);

CREATE INDEX idx_airdrop_projects_user_id ON airdrop_projects(user_id);
CREATE INDEX idx_airdrop_projects_status ON airdrop_projects(status);
CREATE INDEX idx_airdrop_projects_priority ON airdrop_projects(priority);
CREATE INDEX idx_airdrop_projects_is_active ON airdrop_projects(is_active);

-- ============================================================================
-- PROJECT WALLETS TABLE (Many-to-Many)
-- ============================================================================
CREATE TABLE project_wallets (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES airdrop_projects(id) ON DELETE CASCADE,
  wallet_id INTEGER NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  farming_status VARCHAR(50) DEFAULT 'active', -- active, paused, completed
  points DECIMAL(20, 8) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id, wallet_id)
);

CREATE INDEX idx_project_wallets_project_id ON project_wallets(project_id);
CREATE INDEX idx_project_wallets_wallet_id ON project_wallets(wallet_id);

-- ============================================================================
-- ACTIVITIES TABLE
-- ============================================================================
CREATE TABLE activities (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  wallet_id INTEGER NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  project_id INTEGER REFERENCES airdrop_projects(id) ON DELETE SET NULL,
  activity_type VARCHAR(50) NOT NULL, -- bridge, swap, mint, staking, quest, testnet, daily_task
  amount DECIMAL(30, 18),
  value_usd DECIMAL(20, 8),
  tx_hash VARCHAR(255),
  status VARCHAR(50) DEFAULT 'pending', -- pending, completed, failed
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activities_user_id ON activities(user_id);
CREATE INDEX idx_activities_wallet_id ON activities(wallet_id);
CREATE INDEX idx_activities_project_id ON activities(project_id);
CREATE INDEX idx_activities_activity_type ON activities(activity_type);
CREATE INDEX idx_activities_status ON activities(status);
CREATE INDEX idx_activities_created_at ON activities(created_at);

-- ============================================================================
-- TASKS TABLE
-- ============================================================================
CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id INTEGER REFERENCES airdrop_projects(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  task_type VARCHAR(50) DEFAULT 'daily', -- daily, weekly, one_time, repeat
  status VARCHAR(50) DEFAULT 'pending', -- pending, in_progress, completed
  priority VARCHAR(20) DEFAULT 'medium', -- low, medium, high
  due_date TIMESTAMP,
  repeat_interval VARCHAR(50), -- daily, weekly, monthly
  repeat_end_date DATE,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_project_id ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

-- ============================================================================
-- NOTES TABLE
-- ============================================================================
CREATE TABLE notes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id INTEGER REFERENCES airdrop_projects(id) ON DELETE SET NULL,
  title VARCHAR(200) NOT NULL,
  content TEXT NOT NULL,
  note_type VARCHAR(50) DEFAULT 'general', -- strategy, alpha, research, analysis, snapshot
  is_pinned BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_project_id ON notes(project_id);
CREATE INDEX idx_notes_is_pinned ON notes(is_pinned);

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  notification_type VARCHAR(50), -- reminder, alert, info, success
  channel VARCHAR(50), -- in_app, telegram, discord, email
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at);

-- ============================================================================
-- NOTIFICATION PREFERENCES TABLE
-- ============================================================================
CREATE TABLE notification_preferences (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  telegram_enabled BOOLEAN DEFAULT true,
  telegram_chat_id VARCHAR(255),
  discord_enabled BOOLEAN DEFAULT true,
  discord_webhook_url VARCHAR(255),
  email_enabled BOOLEAN DEFAULT true,
  in_app_enabled BOOLEAN DEFAULT true,
  reminder_snapshot BOOLEAN DEFAULT true,
  reminder_daily_task BOOLEAN DEFAULT true,
  reminder_project_update BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notification_preferences_user_id ON notification_preferences(user_id);

-- ============================================================================
-- AGENT JOBS TABLE
-- ============================================================================
CREATE TABLE agent_jobs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_type VARCHAR(50) NOT NULL, -- wallet_monitor, blockchain_listener, snapshot_reminder, task_reminder
  status VARCHAR(50) DEFAULT 'pending', -- pending, running, completed, failed
  wallet_id INTEGER REFERENCES wallets(id) ON DELETE SET NULL,
  project_id INTEGER REFERENCES airdrop_projects(id) ON DELETE SET NULL,
  payload JSONB,
  result JSONB,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 3,
  scheduled_at TIMESTAMP,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_agent_jobs_user_id ON agent_jobs(user_id);
CREATE INDEX idx_agent_jobs_status ON agent_jobs(status);
CREATE INDEX idx_agent_jobs_job_type ON agent_jobs(job_type);
CREATE INDEX idx_agent_jobs_scheduled_at ON agent_jobs(scheduled_at);

-- ============================================================================
-- ACTIVITY LOGS TABLE
-- ============================================================================
CREATE TABLE activity_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(50),
  resource_id INTEGER,
  details JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);

-- ============================================================================
-- WALLET BALANCES HISTORY TABLE
-- ============================================================================
CREATE TABLE wallet_balance_history (
  id SERIAL PRIMARY KEY,
  wallet_id INTEGER NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  balance DECIMAL(30, 18) NOT NULL,
  balance_usd DECIMAL(20, 8),
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wallet_balance_history_wallet_id ON wallet_balance_history(wallet_id);
CREATE INDEX idx_wallet_balance_history_recorded_at ON wallet_balance_history(recorded_at);

-- ============================================================================
-- SNAPSHOTS TABLE
-- ============================================================================
CREATE TABLE snapshots (
  id SERIAL PRIMARY KEY,
  project_id INTEGER NOT NULL REFERENCES airdrop_projects(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL,
  total_wallets INTEGER,
  total_points DECIMAL(30, 18),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id, snapshot_date)
);

CREATE INDEX idx_snapshots_project_id ON snapshots(project_id);
CREATE INDEX idx_snapshots_snapshot_date ON snapshots(snapshot_date);

-- ============================================================================
-- SNAPSHOT WALLETS TABLE
-- ============================================================================
CREATE TABLE snapshot_wallets (
  id SERIAL PRIMARY KEY,
  snapshot_id INTEGER NOT NULL REFERENCES snapshots(id) ON DELETE CASCADE,
  wallet_id INTEGER NOT NULL REFERENCES wallets(id) ON DELETE CASCADE,
  points DECIMAL(30, 18),
  rank INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(snapshot_id, wallet_id)
);

CREATE INDEX idx_snapshot_wallets_snapshot_id ON snapshot_wallets(snapshot_id);
CREATE INDEX idx_snapshot_wallets_wallet_id ON snapshot_wallets(wallet_id);

-- ============================================================================
-- VIEWS FOR ANALYTICS
-- ============================================================================

-- User Dashboard Summary
CREATE VIEW user_dashboard_summary AS
SELECT 
  u.id as user_id,
  COUNT(DISTINCT w.id) as total_wallets,
  COUNT(DISTINCT ap.id) as total_projects,
  COUNT(DISTINCT CASE WHEN ap.status = 'farming' THEN ap.id END) as active_projects,
  COUNT(DISTINCT a.id) as total_activities,
  COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_activities,
  COUNT(DISTINCT CASE WHEN t.status = 'completed' THEN t.id END) as completed_tasks,
  COUNT(DISTINCT CASE WHEN t.status = 'pending' THEN t.id END) as pending_tasks
FROM users u
LEFT JOIN wallets w ON u.id = w.user_id AND w.deleted_at IS NULL
LEFT JOIN airdrop_projects ap ON u.id = ap.user_id AND ap.deleted_at IS NULL
LEFT JOIN activities a ON u.id = a.user_id
LEFT JOIN tasks t ON u.id = t.user_id
GROUP BY u.id;

-- Wallet Performance
CREATE VIEW wallet_performance AS
SELECT 
  w.id,
  w.user_id,
  w.address,
  w.chain,
  COUNT(DISTINCT a.id) as activity_count,
  COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_activities,
  SUM(CASE WHEN a.activity_type = 'swap' THEN 1 ELSE 0 END) as swap_count,
  SUM(CASE WHEN a.activity_type = 'bridge' THEN 1 ELSE 0 END) as bridge_count,
  SUM(CASE WHEN a.activity_type = 'mint' THEN 1 ELSE 0 END) as mint_count,
  SUM(CASE WHEN a.activity_type = 'staking' THEN 1 ELSE 0 END) as staking_count,
  MAX(a.created_at) as last_activity
FROM wallets w
LEFT JOIN activities a ON w.id = a.wallet_id
WHERE w.deleted_at IS NULL
GROUP BY w.id, w.user_id, w.address, w.chain;

-- Project Progress
CREATE VIEW project_progress AS
SELECT 
  ap.id,
  ap.user_id,
  ap.name,
  ap.status,
  COUNT(DISTINCT pw.wallet_id) as participating_wallets,
  SUM(pw.points) as total_points,
  AVG(pw.points) as avg_points_per_wallet,
  COUNT(DISTINCT a.id) as total_activities,
  COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_activities
FROM airdrop_projects ap
LEFT JOIN project_wallets pw ON ap.id = pw.project_id
LEFT JOIN activities a ON ap.id = a.project_id
WHERE ap.deleted_at IS NULL
GROUP BY ap.id, ap.user_id, ap.name, ap.status;

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Composite indexes for common queries
CREATE INDEX idx_activities_user_wallet_date ON activities(user_id, wallet_id, created_at);
CREATE INDEX idx_project_wallets_project_status ON project_wallets(project_id, farming_status);
CREATE INDEX idx_tasks_user_status_due ON tasks(user_id, status, due_date);
CREATE INDEX idx_agent_jobs_user_status_type ON agent_jobs(user_id, status, job_type);

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
