const express = require('express');
const router = express.Router();
const { validate, schemas } = require('../middleware/validation');
const walletController = require('../controllers/walletController');

// GET /api/v1/wallets
router.get('/', walletController.getWallets);

// POST /api/v1/wallets
router.post('/', validate(schemas.addWallet), walletController.addWallet);

// GET /api/v1/wallets/:id
router.get('/:id', walletController.getWallet);

// PUT /api/v1/wallets/:id
router.put('/:id', walletController.updateWallet);

// DELETE /api/v1/wallets/:id
router.delete('/:id', walletController.deleteWallet);

// POST /api/v1/wallets/:id/sync
router.post('/:id/sync', walletController.syncWallet);

module.exports = router;
