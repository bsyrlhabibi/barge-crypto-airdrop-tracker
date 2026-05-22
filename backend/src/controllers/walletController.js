const db = require('../config/database');
const Web3 = require('web3');

const web3 = new Web3();

// Get all wallets
const getWallets = async (req, res) => {
  const userId = req.user.id;
  const { chain, is_active, page = 1, limit = 10 } = req.query;

  let query = 'SELECT * FROM wallets WHERE user_id = $1 AND deleted_at IS NULL';
  const params = [userId];
  let paramIndex = 2;

  if (chain) {
    query += ` AND chain = $${paramIndex}`;
    params.push(chain);
    paramIndex++;
  }

  if (is_active !== undefined) {
    query += ` AND is_active = $${paramIndex}`;
    params.push(is_active === 'true');
    paramIndex++;
  }

  // Pagination
  const offset = (page - 1) * limit;
  query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  params.push(limit, offset);

  const wallets = await db.manyOrNone(query, params);

  // Get total count
  let countQuery = 'SELECT COUNT(*) as count FROM wallets WHERE user_id = $1 AND deleted_at IS NULL';
  const countParams = [userId];

  if (chain) {
    countQuery += ` AND chain = $2`;
    countParams.push(chain);
  }

  const { count } = await db.one(countQuery, countParams);

  res.json({
    success: true,
    data: wallets,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(count)
    }
  });
};

// Add wallet
const addWallet = async (req, res) => {
  const userId = req.user.id;
  const { address, label, chain, network, notes } = req.validatedBody;

  // Validate address format
  if (!web3.utils.isAddress(address)) {
    return res.status(422).json({
      success: false,
      error: {
        code: 'INVALID_ADDRESS',
        message: 'Invalid wallet address'
      }
    });
  }

  const checksumAddress = web3.utils.toChecksumAddress(address);

  // Check if wallet already exists
  const existing = await db.oneOrNone(
    'SELECT id FROM wallets WHERE user_id = $1 AND address = $2 AND chain = $3',
    [userId, checksumAddress, chain]
  );

  if (existing) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'WALLET_EXISTS',
        message: 'This wallet is already added'
      }
    });
  }

  // Add wallet
  const wallet = await db.one(
    `INSERT INTO wallets (user_id, address, label, chain, network, notes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [userId, checksumAddress, label, chain, network, notes]
  );

  res.status(201).json({
    success: true,
    data: wallet
  });
};

// Get wallet details
const getWallet = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const wallet = await db.oneOrNone(
    'SELECT * FROM wallets WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId]
  );

  if (!wallet) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Wallet not found'
      }
    });
  }

  res.json({
    success: true,
    data: wallet
  });
};

// Update wallet
const updateWallet = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const { label, notes, is_active } = req.body;

  const wallet = await db.oneOrNone(
    'SELECT * FROM wallets WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId]
  );

  if (!wallet) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Wallet not found'
      }
    });
  }

  const updated = await db.one(
    `UPDATE wallets 
     SET label = COALESCE($1, label), 
         notes = COALESCE($2, notes),
         is_active = COALESCE($3, is_active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4
     RETURNING *`,
    [label, notes, is_active, id]
  );

  res.json({
    success: true,
    data: updated
  });
};

// Delete wallet
const deleteWallet = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const wallet = await db.oneOrNone(
    'SELECT * FROM wallets WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId]
  );

  if (!wallet) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Wallet not found'
      }
    });
  }

  await db.none(
    'UPDATE wallets SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
    [id]
  );

  res.json({
    success: true,
    message: 'Wallet deleted successfully'
  });
};

// Sync wallet balance
const syncWallet = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const wallet = await db.oneOrNone(
    'SELECT * FROM wallets WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId]
  );

  if (!wallet) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Wallet not found'
      }
    });
  }

  // Queue sync job for background worker
  const io = req.app.get('io');
  io.to(`user-${userId}`).emit('wallet-sync-started', { wallet_id: id });

  res.json({
    success: true,
    message: 'Wallet sync queued',
    data: {
      wallet_id: id,
      status: 'syncing'
    }
  });
};

module.exports = {
  getWallets,
  addWallet,
  getWallet,
  updateWallet,
  deleteWallet,
  syncWallet
};
