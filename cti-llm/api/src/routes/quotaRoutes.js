const express = require('express');
const router = express.Router();
const quotaController = require('../controllers/quotaController');
const auth = require('../middleware/auth'); // Changed from authMiddleware

// Apply authentication middleware to all routes
router.use(auth);

router.get('/status', quotaController.getStatus);

module.exports = router;