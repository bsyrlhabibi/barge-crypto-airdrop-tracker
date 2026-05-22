const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const details = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(422).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details
        }
      });
    }

    req.validatedBody = value;
    next();
  };
};

// Common validation schemas
const schemas = {
  register: Joi.object({
    username: Joi.string().alphanum().min(3).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    full_name: Joi.string().max(100)
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  addWallet: Joi.object({
    address: Joi.string().required(),
    label: Joi.string().max(100),
    chain: Joi.string().valid('ethereum', 'polygon', 'arbitrum', 'optimism', 'base', 'avalanche').required(),
    network: Joi.string().valid('mainnet', 'testnet').required(),
    notes: Joi.string()
  }),

  createProject: Joi.object({
    name: Joi.string().max(100).required(),
    symbol: Joi.string().max(20),
    description: Joi.string(),
    logo_url: Joi.string().uri(),
    official_link: Joi.string().uri(),
    status: Joi.string().valid('research', 'farming', 'testnet', 'completed', 'claimable'),
    priority: Joi.string().valid('low', 'medium', 'high'),
    start_date: Joi.date(),
    end_date: Joi.date(),
    snapshot_date: Joi.date(),
    notes: Joi.string(),
    strategy: Joi.string()
  }),

  createActivity: Joi.object({
    wallet_id: Joi.number().integer().required(),
    project_id: Joi.number().integer(),
    activity_type: Joi.string().valid('bridge', 'swap', 'mint', 'staking', 'quest', 'testnet', 'daily_task').required(),
    amount: Joi.number(),
    value_usd: Joi.number(),
    tx_hash: Joi.string(),
    status: Joi.string().valid('pending', 'completed', 'failed'),
    notes: Joi.string()
  }),

  createTask: Joi.object({
    title: Joi.string().max(200).required(),
    description: Joi.string(),
    task_type: Joi.string().valid('daily', 'weekly', 'one_time', 'repeat'),
    priority: Joi.string().valid('low', 'medium', 'high'),
    due_date: Joi.date(),
    project_id: Joi.number().integer(),
    repeat_interval: Joi.string().valid('daily', 'weekly', 'monthly'),
    repeat_end_date: Joi.date()
  }),

  createNote: Joi.object({
    title: Joi.string().max(200).required(),
    content: Joi.string().required(),
    note_type: Joi.string().valid('strategy', 'alpha', 'research', 'analysis', 'snapshot'),
    project_id: Joi.number().integer(),
    is_pinned: Joi.boolean()
  })
};

module.exports = {
  validate,
  schemas
};
