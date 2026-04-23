const Payment = require('../models/Payment');
const Booking = require('../models/Booking');

// @desc    Create a payment (simulated)
// @route   POST /api/payments/create
exports.createPayment = async (req, res) => {
  try {
    const { bookingId, method } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (booking.isPaid) {
      return res.status(400).json({ success: false, message: 'Booking is already paid' });
    }

    // Simulate payment processing (always succeeds in demo mode)
    const payment = await Payment.create({
      booking: bookingId,
      customer: req.user._id,
      amount: booking.totalPrice,
      method: method || 'card',
      status: 'completed'
    });

    // Update booking payment status
    booking.isPaid = true;
    await booking.save();

    res.status(201).json({
      success: true,
      payment,
      message: 'Payment completed successfully!'
    });
  } catch (error) {
    console.error('Payment error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get payment history
// @route   GET /api/payments/history
exports.getPaymentHistory = async (req, res) => {
  try {
    const payments = await Payment.find({ customer: req.user._id })
      .populate({
        path: 'booking',
        populate: [
          { path: 'service', select: 'title category' },
          { path: 'provider', select: 'name' }
        ]
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: payments.length, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get provider earnings
// @route   GET /api/payments/earnings
exports.getProviderEarnings = async (req, res) => {
  try {
    const bookings = await Booking.find({ provider: req.user._id, isPaid: true });
    const bookingIds = bookings.map(b => b._id);

    const payments = await Payment.find({
      booking: { $in: bookingIds },
      status: 'completed'
    })
      .populate({
        path: 'booking',
        populate: [
          { path: 'service', select: 'title category' },
          { path: 'customer', select: 'name' }
        ]
      })
      .sort({ createdAt: -1 });

    const totalEarnings = payments.reduce((sum, p) => sum + p.amount, 0);

    res.status(200).json({
      success: true,
      totalEarnings,
      count: payments.length,
      payments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
