const express = require('express');
const router = express.Router();

// GET /api/v1/notifications
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: [],
    pagination: { page: 1, limit: 10, total: 0 }
  });
});

// PUT /api/v1/notifications/:id/read
router.put('/:id/read', (req, res) => {
  res.json({
    success: true,
    data: { id: req.params.id, is_read: true }
  });
});

// PUT /api/v1/notifications/read-all
router.put('/read-all', (req, res) => {
  res.json({
    success: true,
    message: 'All notifications marked as read'
  });
});

// DELETE /api/v1/notifications/:id
router.delete('/:id', (req, res) => {
  res.json({
    success: true,
    message: 'Notification deleted'
  });
});

// GET /api/v1/notification-preferences
router.get('/preferences', (req, res) => {
  res.json({
    success: true,
    data: {
      telegram_enabled: true,
      discord_enabled: true,
      email_enabled: true,
      in_app_enabled: true
    }
  });
});

// PUT /api/v1/notification-preferences
router.put('/preferences', (req, res) => {
  res.json({
    success: true,
    data: req.body
  });
});

module.exports = router;
