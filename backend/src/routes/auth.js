const express = require('express');
const router = express.Router();
const { validate, schemas } = require('../middleware/validation');
const authController = require('../controllers/authController');

// POST /api/v1/auth/register
router.post('/register', validate(schemas.register), authController.register);

// POST /api/v1/auth/login
router.post('/login', validate(schemas.login), authController.login);

// POST /api/v1/auth/logout
router.post('/logout', authController.logout);

// POST /api/v1/auth/refresh
router.post('/refresh', authController.refreshToken);

module.exports = router;
