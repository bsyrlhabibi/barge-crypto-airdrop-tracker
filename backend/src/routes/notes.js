const express = require('express');
const router = express.Router();

// GET /api/v1/notes
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: [],
    pagination: { page: 1, limit: 10, total: 0 }
  });
});

// POST /api/v1/notes
router.post('/', (req, res) => {
  res.status(201).json({
    success: true,
    data: { id: 1, ...req.body }
  });
});

// PUT /api/v1/notes/:id
router.put('/:id', (req, res) => {
  res.json({
    success: true,
    data: { id: req.params.id, ...req.body }
  });
});

// DELETE /api/v1/notes/:id
router.delete('/:id', (req, res) => {
  res.json({
    success: true,
    message: 'Note deleted'
  });
});

module.exports = router;
