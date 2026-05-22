require('dotenv').config();
const pgPromise = require('pg-promise');
const nodemailer = require('nodemailer');
const TelegramBot = require('telegram');
const { WebhookClient } = require('discord.js');
const winston = require('winston');

// ============================================================================
// LOGGER SETUP
// ============================================================================
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'notification-worker' },
  transports: [
    new winston.transports.File({ filename: 'logs/notifications.log' }),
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
});

// ============================================================================
// EMAIL SETUP
// ============================================================================
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD
  }
});

// ============================================================================
// TELEGRAM SETUP
// ============================================================================
const telegramBot = new TelegramBot({
  token: process.env.TELEGRAM_BOT_TOKEN
});

// ============================================================================
// DISCORD SETUP
// ============================================================================
const discordWebhook = new WebhookClient({
  url: process.env.DISCORD_WEBHOOK_URL
});

// ============================================================================
// NOTIFICATION HANDLERS
// ============================================================================

// Send Email Notification
async function sendEmailNotification(user, notification) {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: notification.title,
      html: `
        <h2>${notification.title}</h2>
        <p>${notification.message}</p>
        <p style="color: #999; font-size: 12px;">
          Sent at ${new Date().toISOString()}
        </p>
      `
    };

    await emailTransporter.sendMail(mailOptions);
    logger.info(`📧 Email sent to ${user.email}`);
    return true;
  } catch (error) {
    logger.error(`❌ Email failed for ${user.email}: ${error.message}`);
    return false;
  }
}

// Send Telegram Notification
async function sendTelegramNotification(chatId, notification) {
  try {
    const message = `
*${notification.title}*

${notification.message}

_${new Date().toISOString()}_
    `;

    await telegramBot.sendMessage(chatId, message, {
      parse_mode: 'Markdown'
    });

    logger.info(`📱 Telegram sent to ${chatId}`);
    return true;
  } catch (error) {
    logger.error(`❌ Telegram failed for ${chatId}: ${error.message}`);
    return false;
  }
}

// Send Discord Notification
async function sendDiscordNotification(notification) {
  try {
    await discordWebhook.send({
      embeds: [{
        title: notification.title,
        description: notification.message,
        color: 0x0ea5e9,
        timestamp: new Date().toISOString(),
        footer: {
          text: 'BARGE Airdrop Tracker'
        }
      }]
    });

    logger.info(`💬 Discord notification sent`);
    return true;
  } catch (error) {
    logger.error(`❌ Discord failed: ${error.message}`);
    return false;
  }
}

// ============================================================================
// PROCESS NOTIFICATIONS
// ============================================================================
async function processNotifications() {
  try {
    // Get pending notifications
    const notifications = await db.manyOrNone(
      `SELECT n.*, u.email, np.telegram_chat_id, np.telegram_enabled, 
              np.discord_enabled, np.email_enabled
       FROM notifications n
       JOIN users u ON n.user_id = u.id
       LEFT JOIN notification_preferences np ON u.id = np.user_id
       WHERE n.is_read = false
       LIMIT 50`
    );

    logger.info(`📬 Processing ${notifications.length} notifications...`);

    for (const notification of notifications) {
      let sent = false;

      // Send via Telegram
      if (notification.telegram_enabled && notification.telegram_chat_id) {
        const telegramSent = await sendTelegramNotification(
          notification.telegram_chat_id,
          notification
        );
        sent = sent || telegramSent;
      }

      // Send via Discord
      if (notification.discord_enabled) {
        const discordSent = await sendDiscordNotification(notification);
        sent = sent || discordSent;
      }

      // Send via Email
      if (notification.email_enabled) {
        const emailSent = await sendEmailNotification(
          { email: notification.email },
          notification
        );
        sent = sent || emailSent;
      }

      // Mark as read if sent
      if (sent) {
        await db.none(
          `UPDATE notifications 
           SET is_read = true, read_at = CURRENT_TIMESTAMP 
           WHERE id = $1`,
          [notification.id]
        );
      }
    }

    logger.info(`✅ Notification processing completed`);
  } catch (error) {
    logger.error(`❌ Notification processing failed: ${error.message}`);
  }
}

// ============================================================================
// SCHEDULED NOTIFICATIONS
// ============================================================================
const cron = require('node-cron');

// Process notifications every minute
cron.schedule('* * * * *', processNotifications);

// Daily summary at 8 PM
cron.schedule('0 20 * * *', async () => {
  try {
    logger.info('📊 Generating daily summaries...');

    const users = await db.manyOrNone(
      `SELECT DISTINCT u.id, u.email FROM users u
       JOIN airdrop_projects ap ON u.id = ap.user_id
       WHERE ap.deleted_at IS NULL`
    );

    for (const user of users) {
      const stats = await db.one(
        `SELECT 
          COUNT(DISTINCT ap.id) as total_projects,
          COUNT(DISTINCT CASE WHEN ap.status = 'farming' THEN ap.id END) as active_projects,
          COUNT(DISTINCT a.id) as total_activities,
          COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_activities
         FROM airdrop_projects ap
         LEFT JOIN activities a ON ap.id = a.project_id
         WHERE ap.user_id = $1 AND ap.deleted_at IS NULL`,
        [user.id]
      );

      const message = `
Daily Summary:
- Total Projects: ${stats.total_projects}
- Active Projects: ${stats.active_projects}
- Total Activities: ${stats.total_activities}
- Completed: ${stats.completed_activities}
      `;

      await db.none(
        `INSERT INTO notifications (user_id, title, message, notification_type, channel)
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, 'Daily Summary', message, 'info', 'in_app']
      );
    }

    logger.info(`✅ Daily summaries created for ${users.length} users`);
  } catch (error) {
    logger.error(`❌ Daily summary failed: ${error.message}`);
  }
});

// ============================================================================
// GRACEFUL SHUTDOWN
// ============================================================================
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  await db.$pool.end();
  logger.info('✅ Shutdown complete');
  process.exit(0);
});

// ============================================================================
// START WORKER
// ============================================================================
logger.info(`
╔════════════════════════════════════════════════════════════════╗
║  🔔 BARGE Notification Worker Started                          ║
║  📧 Email: ${process.env.SMTP_HOST ? '✅' : '❌'}                                          ║
║  📱 Telegram: ${process.env.TELEGRAM_BOT_TOKEN ? '✅' : '❌'}                                       ║
║  💬 Discord: ${process.env.DISCORD_WEBHOOK_URL ? '✅' : '❌'}                                        ║
║  🔄 Check Interval: Every minute                               ║
║  📊 Daily Summary: 8 PM                                        ║
╚════════════════════════════════════════════════════════════════╝
`);

module.exports = {
  sendEmailNotification,
  sendTelegramNotification,
  sendDiscordNotification,
  processNotifications
};
