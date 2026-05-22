require('dotenv').config();
const pgPromise = require('pg-promise');
const Web3 = require('web3');
const winston = require('winston');
const io = require('socket.io-client');

// ============================================================================
// LOGGER SETUP
// ============================================================================
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'wallet-monitor' },
  transports: [
    new winston.transports.File({ filename: 'logs/wallet-monitor.log' }),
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
// WEB3 SETUP
// ============================================================================
const web3Instances = {
  ethereum: new Web3(process.env.ETHEREUM_RPC),
  polygon: new Web3(process.env.POLYGON_RPC),
  arbitrum: new Web3(process.env.ARBITRUM_RPC),
  optimism: new Web3(process.env.OPTIMISM_RPC),
  base: new Web3(process.env.BASE_RPC),
  avalanche: new Web3(process.env.AVALANCHE_RPC),
};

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

// ============================================================================
// WALLET BALANCE MONITOR
// ============================================================================
async function monitorWalletBalance(wallet) {
  try {
    const web3 = web3Instances[wallet.chain];
    
    if (!web3) {
      logger.warn(`⚠️ No RPC configured for chain: ${wallet.chain}`);
      return;
    }

    // Get balance in Wei
    const balanceWei = await web3.eth.getBalance(wallet.address);
    
    // Convert to Ether
    const balanceEther = web3.utils.fromWei(balanceWei, 'ether');

    // Update wallet balance
    await db.none(
      `UPDATE wallets 
       SET balance = $1, last_synced = CURRENT_TIMESTAMP 
       WHERE id = $2`,
      [balanceEther, wallet.id]
    );

    // Record balance history
    await db.none(
      `INSERT INTO wallet_balance_history (wallet_id, balance, recorded_at)
       VALUES ($1, $2, CURRENT_TIMESTAMP)`,
      [wallet.id, balanceEther]
    );

    logger.info(`✅ Balance updated: ${wallet.address} = ${balanceEther} ${wallet.chain.toUpperCase()}`);

    // Emit real-time update
    socket.emit('wallet-balance-updated', {
      wallet_id: wallet.id,
      user_id: wallet.user_id,
      balance: balanceEther,
      chain: wallet.chain,
      timestamp: new Date().toISOString()
    });

    return balanceEther;
  } catch (error) {
    logger.error(`❌ Balance monitor failed for wallet ${wallet.address}: ${error.message}`);
  }
}

// ============================================================================
// WALLET TRANSACTION MONITOR
// ============================================================================
async function monitorWalletTransactions(wallet) {
  try {
    const web3 = web3Instances[wallet.chain];
    
    if (!web3) {
      logger.warn(`⚠️ No RPC configured for chain: ${wallet.chain}`);
      return;
    }

    // Get latest block
    const latestBlock = await web3.eth.getBlockNumber();

    // Get transactions from last 100 blocks
    const startBlock = Math.max(0, latestBlock - 100);

    logger.info(`🔍 Scanning blocks ${startBlock} to ${latestBlock} for wallet ${wallet.address}`);

    // In production, use etherscan API or event listeners for better performance
    // This is a simplified version

    return { scanned: true, latestBlock };
  } catch (error) {
    logger.error(`❌ Transaction monitor failed for wallet ${wallet.address}: ${error.message}`);
  }
}

// ============================================================================
// MAIN MONITORING LOOP
// ============================================================================
async function startMonitoring() {
  logger.info('🚀 Starting wallet monitor...');

  // Monitor every 5 minutes
  setInterval(async () => {
    try {
      // Get all active wallets
      const wallets = await db.manyOrNone(
        `SELECT * FROM wallets 
         WHERE is_active = true AND deleted_at IS NULL
         ORDER BY last_synced ASC NULLS FIRST
         LIMIT 10`
      );

      logger.info(`📊 Monitoring ${wallets.length} wallets...`);

      for (const wallet of wallets) {
        await monitorWalletBalance(wallet);
        await monitorWalletTransactions(wallet);
      }

      logger.info('✅ Monitoring cycle completed');
    } catch (error) {
      logger.error(`❌ Monitoring cycle failed: ${error.message}`);
    }
  }, 5 * 60 * 1000); // 5 minutes
}

// ============================================================================
// GRACEFUL SHUTDOWN
// ============================================================================
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  socket.disconnect();
  await db.$pool.end();
  logger.info('✅ Shutdown complete');
  process.exit(0);
});

// ============================================================================
// START MONITOR
// ============================================================================
startMonitoring();

logger.info(`
╔════════════════════════════════════════════════════════════════╗
║  💰 BARGE Wallet Monitor Started                               ║
║  🔄 Update Interval: Every 5 minutes                           ║
║  📊 Monitoring: Balance & Transactions                         ║
║  🌐 Chains: Ethereum, Polygon, Arbitrum, Optimism, Base, Avax  ║
╚════════════════════════════════════════════════════════════════╝
`);

module.exports = {
  monitorWalletBalance,
  monitorWalletTransactions,
  startMonitoring
};
