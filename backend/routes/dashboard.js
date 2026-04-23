const express = require('express');
const router = express.Router();
const {
  getUserStats,
  getProviderStats,
  getPlatformStats
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// Public
router.get('/platform-stats', getPlatformStats);

// Protected
router.get('/user-stats', protect, getUserStats);
router.get('/provider-stats', protect, authorize('provider'), getProviderStats);

module.exports = router;
