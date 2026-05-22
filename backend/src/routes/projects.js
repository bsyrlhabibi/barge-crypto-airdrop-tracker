const express = require('express');
const router = express.Router();
const { validate, schemas } = require('../middleware/validation');
const projectController = require('../controllers/projectController');

// GET /api/v1/projects
router.get('/', projectController.getProjects);

// POST /api/v1/projects
router.post('/', validate(schemas.createProject), projectController.createProject);

// GET /api/v1/projects/:id
router.get('/:id', projectController.getProject);

// PUT /api/v1/projects/:id
router.put('/:id', projectController.updateProject);

// DELETE /api/v1/projects/:id
router.delete('/:id', projectController.deleteProject);

// POST /api/v1/projects/:id/wallets
router.post('/:id/wallets', projectController.addWalletToProject);

// DELETE /api/v1/projects/:id/wallets/:wallet_id
router.delete('/:id/wallets/:wallet_id', projectController.removeWalletFromProject);

module.exports = router;
