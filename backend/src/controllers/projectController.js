const db = require('../config/database');

// Get all projects
const getProjects = async (req, res) => {
  const userId = req.user.id;
  const { status, priority, search, page = 1, limit = 10 } = req.query;

  let query = `
    SELECT ap.*, 
           COUNT(DISTINCT pw.wallet_id) as participating_wallets,
           COALESCE(SUM(pw.points), 0) as total_points
    FROM airdrop_projects ap
    LEFT JOIN project_wallets pw ON ap.id = pw.project_id
    WHERE ap.user_id = $1 AND ap.deleted_at IS NULL
  `;
  
  const params = [userId];
  let paramIndex = 2;

  if (status) {
    query += ` AND ap.status = $${paramIndex}`;
    params.push(status);
    paramIndex++;
  }

  if (priority) {
    query += ` AND ap.priority = $${paramIndex}`;
    params.push(priority);
    paramIndex++;
  }

  if (search) {
    query += ` AND ap.name ILIKE $${paramIndex}`;
    params.push(`%${search}%`);
    paramIndex++;
  }

  query += ` GROUP BY ap.id ORDER BY ap.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
  
  const offset = (page - 1) * limit;
  params.push(limit, offset);

  const projects = await db.manyOrNone(query, params);

  // Get total count
  let countQuery = `
    SELECT COUNT(DISTINCT ap.id) as count 
    FROM airdrop_projects ap
    WHERE ap.user_id = $1 AND ap.deleted_at IS NULL
  `;
  const countParams = [userId];

  if (status) {
    countQuery += ` AND ap.status = $2`;
    countParams.push(status);
  }

  const { count } = await db.one(countQuery, countParams);

  res.json({
    success: true,
    data: projects,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(count)
    }
  });
};

// Create project
const createProject = async (req, res) => {
  const userId = req.user.id;
  const {
    name, symbol, description, logo_url, official_link,
    status, priority, start_date, end_date, snapshot_date,
    notes, strategy
  } = req.validatedBody;

  const project = await db.one(
    `INSERT INTO airdrop_projects 
     (user_id, name, symbol, description, logo_url, official_link, status, priority, 
      start_date, end_date, snapshot_date, notes, strategy)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING *`,
    [userId, name, symbol, description, logo_url, official_link, status || 'research',
     priority || 'medium', start_date, end_date, snapshot_date, notes, strategy]
  );

  res.status(201).json({
    success: true,
    data: project
  });
};

// Get project details
const getProject = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const project = await db.one(
    `SELECT ap.*, 
            COUNT(DISTINCT pw.wallet_id) as participating_wallets,
            COALESCE(SUM(pw.points), 0) as total_points,
            COUNT(DISTINCT a.id) as total_activities,
            COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_activities
     FROM airdrop_projects ap
     LEFT JOIN project_wallets pw ON ap.id = pw.project_id
     LEFT JOIN activities a ON ap.id = a.project_id
     WHERE ap.id = $1 AND ap.user_id = $2 AND ap.deleted_at IS NULL
     GROUP BY ap.id`,
    [id, userId]
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Project not found'
      }
    });
  }

  res.json({
    success: true,
    data: project
  });
};

// Update project
const updateProject = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const updates = req.body;

  const project = await db.oneOrNone(
    'SELECT * FROM airdrop_projects WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId]
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Project not found'
      }
    });
  }

  const updated = await db.one(
    `UPDATE airdrop_projects 
     SET name = COALESCE($1, name),
         symbol = COALESCE($2, symbol),
         description = COALESCE($3, description),
         logo_url = COALESCE($4, logo_url),
         official_link = COALESCE($5, official_link),
         status = COALESCE($6, status),
         priority = COALESCE($7, priority),
         start_date = COALESCE($8, start_date),
         end_date = COALESCE($9, end_date),
         snapshot_date = COALESCE($10, snapshot_date),
         notes = COALESCE($11, notes),
         strategy = COALESCE($12, strategy),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $13
     RETURNING *`,
    [updates.name, updates.symbol, updates.description, updates.logo_url,
     updates.official_link, updates.status, updates.priority, updates.start_date,
     updates.end_date, updates.snapshot_date, updates.notes, updates.strategy, id]
  );

  res.json({
    success: true,
    data: updated
  });
};

// Delete project
const deleteProject = async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;

  const project = await db.oneOrNone(
    'SELECT * FROM airdrop_projects WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [id, userId]
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Project not found'
      }
    });
  }

  await db.none(
    'UPDATE airdrop_projects SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1',
    [id]
  );

  res.json({
    success: true,
    message: 'Project deleted successfully'
  });
};

// Add wallet to project
const addWalletToProject = async (req, res) => {
  const userId = req.user.id;
  const { id: projectId } = req.params;
  const { wallet_id } = req.body;

  // Verify project exists and belongs to user
  const project = await db.oneOrNone(
    'SELECT * FROM airdrop_projects WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [projectId, userId]
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Project not found'
      }
    });
  }

  // Verify wallet exists and belongs to user
  const wallet = await db.oneOrNone(
    'SELECT * FROM wallets WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [wallet_id, userId]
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

  // Check if already added
  const existing = await db.oneOrNone(
    'SELECT * FROM project_wallets WHERE project_id = $1 AND wallet_id = $2',
    [projectId, wallet_id]
  );

  if (existing) {
    return res.status(409).json({
      success: false,
      error: {
        code: 'ALREADY_EXISTS',
        message: 'Wallet already added to this project'
      }
    });
  }

  const projectWallet = await db.one(
    `INSERT INTO project_wallets (project_id, wallet_id)
     VALUES ($1, $2)
     RETURNING *`,
    [projectId, wallet_id]
  );

  res.status(201).json({
    success: true,
    data: projectWallet
  });
};

// Remove wallet from project
const removeWalletFromProject = async (req, res) => {
  const userId = req.user.id;
  const { id: projectId, wallet_id: walletId } = req.params;

  // Verify project exists and belongs to user
  const project = await db.oneOrNone(
    'SELECT * FROM airdrop_projects WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [projectId, userId]
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Project not found'
      }
    });
  }

  await db.none(
    'DELETE FROM project_wallets WHERE project_id = $1 AND wallet_id = $2',
    [projectId, walletId]
  );

  res.json({
    success: true,
    message: 'Wallet removed from project'
  });
};

module.exports = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addWalletToProject,
  removeWalletFromProject
};
