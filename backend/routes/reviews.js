const express = require('express');
const router = express.Router();
const {
  createReview,
  getProviderReviews,
  getServiceReviews
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

// Public routes
router.get('/provider/:providerId', getProviderReviews);
router.get('/service/:serviceId', getServiceReviews);

// Protected routes
router.post('/', protect, createReview);

module.exports = router;
