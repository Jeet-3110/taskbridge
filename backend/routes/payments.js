const express = require('express');
const router = express.Router();
const {
  createPayment,
  getPaymentHistory,
  getProviderEarnings
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

router.post('/create', createPayment);
router.get('/history', getPaymentHistory);
router.get('/earnings', authorize('provider'), getProviderEarnings);

module.exports = router;
