const express = require('express');
const router = express.Router();

// GET /api/v1/users/profile
router.get('/profile', (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.user.id,
      email: req.user.email
    }
  });
});

// PUT /api/v1/users/profile
router.put('/profile', (req, res) => {
  res.json({
    success: true,
    message: 'Profile updated'
  });
});

// PUT /api/v1/users/password
router.put('/password', (req, res) => {
  res.json({
    success: true,
    message: 'Password changed'
  });
});

module.exports = router;
