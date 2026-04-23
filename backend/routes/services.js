const express = require('express');
const router = express.Router();
const {
  createService,
  getServices,
  getService,
  updateService,
  deleteService,
  getProviderServices,
  getMyServices
} = require('../controllers/serviceController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// Public routes
router.get('/', getServices);
router.get('/provider/:providerId', getProviderServices);

// Protected routes
router.get('/my/list', protect, authorize('provider'), getMyServices);
router.post('/', protect, authorize('provider'), createService);

// Single service (public)
router.get('/:id', getService);

// Update & Delete (provider only)
router.put('/:id', protect, authorize('provider'), updateService);
router.delete('/:id', protect, authorize('provider'), deleteService);

module.exports = router;
