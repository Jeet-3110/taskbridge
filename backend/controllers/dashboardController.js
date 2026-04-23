const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Service = require('../models/Service');
const Review = require('../models/Review');
const User = require('../models/User');

// @desc    Get user dashboard stats
// @route   GET /api/dashboard/user-stats
exports.getUserStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ customer: req.user._id });
    const activeBookings = await Booking.countDocuments({
      customer: req.user._id,
      status: { $in: ['pending', 'confirmed', 'in_progress'] }
    });
    const completedBookings = await Booking.countDocuments({
      customer: req.user._id,
      status: 'completed'
    });
    const totalSpent = await Payment.aggregate([
      { $match: { customer: req.user._id, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalBookings,
        activeBookings,
        completedBookings,
        totalSpent: totalSpent.length > 0 ? totalSpent[0].total : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get provider dashboard stats
// @route   GET /api/dashboard/provider-stats
exports.getProviderStats = async (req, res) => {
  try {
    const totalServices = await Service.countDocuments({ provider: req.user._id });
    const totalBookings = await Booking.countDocuments({ provider: req.user._id });
    const pendingRequests = await Booking.countDocuments({
      provider: req.user._id,
      status: 'pending'
    });
    const completedJobs = await Booking.countDocuments({
      provider: req.user._id,
      status: 'completed'
    });

    const bookingIds = (await Booking.find({ provider: req.user._id, isPaid: true })).map(b => b._id);
    const earningsAgg = await Payment.aggregate([
      { $match: { booking: { $in: bookingIds }, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalReviews = await Review.countDocuments({ provider: req.user._id });
    const ratingAgg = await Review.aggregate([
      { $match: { provider: req.user._id } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalServices,
        totalBookings,
        pendingRequests,
        completedJobs,
        totalEarnings: earningsAgg.length > 0 ? earningsAgg[0].total : 0,
        totalReviews,
        avgRating: ratingAgg.length > 0 ? Math.round(ratingAgg[0].avgRating * 10) / 10 : 0
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get platform stats (for home page)
// @route   GET /api/dashboard/platform-stats
exports.getPlatformStats = async (req, res) => {
  try {
    const totalProviders = await User.countDocuments({ role: 'provider' });
    const totalServices = await Service.countDocuments({ isActive: true });
    const totalBookings = await Booking.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });

    res.status(200).json({
      success: true,
      stats: {
        totalProviders,
        totalServices,
        totalBookings,
        totalUsers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
