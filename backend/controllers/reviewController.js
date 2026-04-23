const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Service = require('../models/Service');

// @desc    Create a review
// @route   POST /api/reviews
exports.createReview = async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;

    // Verify booking exists and belongs to user
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the customer can review this booking' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ success: false, message: 'Can only review completed bookings' });
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({ customer: req.user._id, booking: bookingId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this booking' });
    }

    const review = await Review.create({
      customer: req.user._id,
      provider: booking.provider,
      service: booking.service,
      booking: bookingId,
      rating,
      comment
    });

    // Also update service average rating
    const serviceReviews = await Review.aggregate([
      { $match: { service: booking.service } },
      { $group: { _id: '$service', avgRating: { $avg: '$rating' }, total: { $sum: 1 } } }
    ]);

    if (serviceReviews.length > 0) {
      await Service.findByIdAndUpdate(booking.service, {
        avgRating: Math.round(serviceReviews[0].avgRating * 10) / 10,
        totalReviews: serviceReviews[0].total
      });
    }

    const populated = await Review.findById(review._id)
      .populate('customer', 'name avatar');

    res.status(201).json({ success: true, review: populated });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get reviews for a provider
// @route   GET /api/reviews/provider/:providerId
exports.getProviderReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ provider: req.params.providerId })
      .populate('customer', 'name avatar')
      .populate('service', 'title category')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get reviews for a service
// @route   GET /api/reviews/service/:serviceId
exports.getServiceReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ service: req.params.serviceId })
      .populate('customer', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
