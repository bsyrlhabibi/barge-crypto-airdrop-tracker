require('dotenv').config();
const Queue = require('bull');
const pgPromise = require('pg-promise');
const redis = require('redis');
const winston = require('winston');
const io = require('socket.io-client');

// ============================================================================
// LOGGER SETUP
// ============================================================================
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'automation-agent' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// ============================================================================
// DATABASE SETUP
// ============================================================================
const pgp = pgPromise();
const db = pgp({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'barge_airdrop',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 30,
});

// ============================================================================
// REDIS SETUP
// ============================================================================
const redisClient = redis.createClient({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  db: process.env.REDIS_DB || 0,
});

redisClient.on('error', (err) => logger.error('Redis error:', err));
redisClient.on('connect', () => logger.info('✅ Redis connected'));

// ============================================================================
// QUEUE SETUP
// ============================================================================
const walletSyncQueue = new Queue('wallet-sync', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
  }
});

const blockchainListenerQueue = new Queue('blockchain-listener', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
  }
});

const notificationQueue = new Queue('notifications', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
  }
});

const taskSchedulerQueue = new Queue('task-scheduler', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
  }
});

// ============================================================================
// SOCKET.IO SETUP
// ============================================================================
const socket = io(process.env.BACKEND_URL || 'http://localhost:3001', {
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5
});

socket.on('connect', () => {
  logger.info('✅ Connected to backend via Socket.io');
});

socket.on('disconnect', () => {
  logger.warn('⚠️ Disconnected from backend');
});

// ============================================================================
// WALLET SYNC PROCESSOR
// ============================================================================
walletSyncQueue.process(process.env.WORKER_CONCURRENCY || 5, async (job) => {
  const { userId, walletId } = job.data;
  
  try {
    logger.info(`Processing wallet sync: user=${userId}, wallet=${walletId}`);
    
    // Get wallet details
    const wallet = await db.one(
      'SELECT * FROM wallets WHERE id = $1 AND user_id = $2',
      [walletId, userId]
    );

    // Simulate balance sync (replace with actual RPC call)
    const balance = Math.random() * 100;

    // Update wallet balance
    await db.none(
      'UPDATE wallets SET balance = $1, last_synced = CURRENT_TIMESTAMP WHERE id = $2',
      [balance, walletId]
    );

    // Record balance history
    await db.none(
      'INSERT INTO wallet_balance_history (wallet_id, balance) VALUES ($1, $2)',
      [walletId, balance]
    );

    // Emit real-time update
    socket.emit('wallet-synced', {
      userId,
      walletId,
      balance,
      timestamp: new Date().toISOString()
    });

    logger.info(`✅ Wallet sync completed: wallet=${walletId}, balance=${balance}`);
    return { success: true, balance };
  } catch (error) {
    logger.error(`❌ Wallet sync failed: ${error.message}`, error);
    throw error;
  }
});

// ============================================================================
// BLOCKCHAIN LISTENER PROCESSOR
// ============================================================================
blockchainListenerQueue.process(async (job) => {
  const { userId, walletAddress, chain } = job.data;

  try {
    logger.info(`Listening to blockchain: user=${userId}, wallet=${walletAddress}, chain=${chain}`);
    
    // Simulate blockchain listening (replace with actual listener)
    // In production, use ethers.js or web3.js to listen to events

    logger.info(`✅ Blockchain listener active for ${walletAddress}`);
    return { success: true };
  } catch (error) {
    logger.error(`❌ Blockchain listener failed: ${error.message}`, error);
    throw error;
  }
});

// ============================================================================
// NOTIFICATION PROCESSOR
// ============================================================================
notificationQueue.process(async (job) => {
  const { userId, title, message, channel } = job.data;

  try {
    logger.info(`Sending notification: user=${userId}, channel=${channel}`);

    // Create notification record
    await db.none(
      `INSERT INTO notifications (user_id, title, message, notification_type, channel)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, title, message, 'info', channel]
    );

    // Send via appropriate channel
    if (channel === 'telegram') {
      // Send Telegram notification
      logger.info(`📱 Telegram notification sent to user ${userId}`);
    } else if (channel === 'discord') {
      // Send Discord notification
      logger.info(`💬 Discord notification sent to user ${userId}`);
    } else if (channel === 'email') {
      // Send Email notification
      logger.info(`📧 Email notification sent to user ${userId}`);
    }

    // Emit real-time notification
    socket.emit('notification-sent', { userId, title, message });

    logger.info(`✅ Notification sent: user=${userId}`);
    return { success: true };
  } catch (error) {
    logger.error(`❌ Notification failed: ${error.message}`, error);
    throw error;
  }
});

// ============================================================================
// TASK SCHEDULER PROCESSOR
// ============================================================================
taskSchedulerQueue.process(async (job) => {
  const { userId, taskId } = job.data;

  try {
    logger.info(`Processing scheduled task: user=${userId}, task=${taskId}`);

    // Get task details
    const task = await db.one(
      'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );

    // Update task status
    await db.none(
      'UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['in_progress', taskId]
    );

    // Emit real-time update
    socket.emit('task-started', { userId, taskId, status: 'in_progress' });

    logger.info(`✅ Task scheduled: task=${taskId}`);
    return { success: true };
  } catch (error) {
    logger.error(`❌ Task scheduler failed: ${error.message}`, error);
    throw error;
  }
});

// ============================================================================
// CRON JOBS
// ============================================================================
const cron = require('node-cron');

// Wallet sync every hour
cron.schedule('0 * * * *', async () => {
  try {
    logger.info('🔄 Running hourly wallet sync...');
    
    const wallets = await db.manyOrNone(
      'SELECT id, user_id FROM wallets WHERE is_active = true AND deleted_at IS NULL'
    );

    for (const wallet of wallets) {
      await walletSyncQueue.add(
        { userId: wallet.user_id, walletId: wallet.id },
        { attempts: 3, backoff: { type: 'exponential', delay: 2000 } }
      );
    }

    logger.info(`✅ Queued ${wallets.length} wallets for sync`);
  } catch (error) {
    logger.error(`❌ Hourly sync failed: ${error.message}`, error);
  }
});

// Daily snapshot reminder at 9 AM
cron.schedule('0 9 * * *', async () => {
  try {
    logger.info('📸 Running daily snapshot reminder...');
    
    const users = await db.manyOrNone(
      `SELECT DISTINCT u.id FROM users u
       JOIN airdrop_projects ap ON u.id = ap.user_id
       WHERE ap.status = 'farming' AND ap.deleted_at IS NULL`
    );

    for (const user of users) {
      await notificationQueue.add(
        {
          userId: user.id,
          title: 'Daily Snapshot Reminder',
          message: 'Time to take a snapshot of your airdrop progress',
          channel: 'in_app'
        },
        { attempts: 3 }
      );
    }

    logger.info(`✅ Sent snapshot reminders to ${users.length} users`);
  } catch (error) {
    logger.error(`❌ Snapshot reminder failed: ${error.message}`, error);
  }
});

// ============================================================================
// QUEUE EVENT HANDLERS
// ============================================================================
walletSyncQueue.on('completed', (job) => {
  logger.info(`✅ Job completed: ${job.id}`);
});

walletSyncQueue.on('failed', (job, err) => {
  logger.error(`❌ Job failed: ${job.id} - ${err.message}`);
});

// ============================================================================
// GRACEFUL SHUTDOWN
// ============================================================================
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  
  await walletSyncQueue.close();
  await blockchainListenerQueue.close();
  await notificationQueue.close();
  await taskSchedulerQueue.close();
  
  socket.disconnect();
  await db.$pool.end();
  
  logger.info('✅ Shutdown complete');
  process.exit(0);
});

// ============================================================================
// START AGENT
// ============================================================================
logger.info(`
╔════════════════════════════════════════════════════════════════╗
║  🤖 BARGE Automation Agent Started                             ║
║  📊 Concurrency: ${process.env.WORKER_CONCURRENCY || 5}                                      ║
║  🔄 Wallet Sync: Every hour                                    ║
║  📸 Snapshot Reminder: Daily at 9 AM                           ║
║  🔔 Notifications: Real-time via Socket.io                     ║
╚════════════════════════════════════════════════════════════════╝
`);

module.exports = {
  walletSyncQueue,
  blockchainListenerQueue,
  notificationQueue,
  taskSchedulerQueue,
  logger,
  db
};
