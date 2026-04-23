const Booking = require('../models/Booking');
const Service = require('../models/Service');
const { calcDistance, getDistanceSurcharge } = require('../utils/distance');

// @desc    Create a booking
// @route   POST /api/bookings
exports.createBooking = async (req, res) => {
  try {
    const { serviceId, date, timeSlot, notes, address, userLat, userLng } = req.body;

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Prevent self-booking
    if (service.provider.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot book your own service' });
    }

    // Calculate distance-based surcharge
    let distance = null;
    let distanceSurcharge = 0;
    if (userLat && userLng && service.location?.lat && service.location?.lng) {
      distance = calcDistance(Number(userLat), Number(userLng), service.location.lat, service.location.lng);
      distanceSurcharge = getDistanceSurcharge(distance);
    }

    const totalPrice = service.price + distanceSurcharge;

    const booking = await Booking.create({
      customer: req.user._id,
      provider: service.provider,
      service: serviceId,
      date,
      timeSlot,
      totalPrice,
      notes: notes || '',
      address: address || '',
      distance,
      distanceSurcharge
    });

    const populated = await Booking.findById(booking._id)
      .populate('service', 'title category price image')
      .populate('provider', 'name phone')
      .populate('customer', 'name phone');

    res.status(201).json({ success: true, booking: populated });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get my bookings (as customer)
// @route   GET /api/bookings/my-bookings
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id })
      .populate('service', 'title category price image')
      .populate('provider', 'name phone avatar avgRating')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get provider bookings (requests received)
// @route   GET /api/bookings/provider-bookings
exports.getProviderBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ provider: req.user._id })
      .populate('service', 'title category price image')
      .populate('customer', 'name phone avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Only provider can confirm/complete, customer or provider can cancel
    const isProvider = booking.provider.toString() === req.user._id.toString();
    const isCustomer = booking.customer.toString() === req.user._id.toString();

    if (!isProvider && !isCustomer) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (status === 'cancelled' && !isCustomer && !isProvider) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel' });
    }

    if (['confirmed', 'in_progress', 'completed'].includes(status) && !isProvider) {
      return res.status(403).json({ success: false, message: 'Only provider can update this status' });
    }

    booking.status = status;
    await booking.save();

    const updated = await Booking.findById(booking._id)
      .populate('service', 'title category price image')
      .populate('provider', 'name phone avatar')
      .populate('customer', 'name phone avatar');

    res.status(200).json({ success: true, booking: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('service', 'title category price image description')
      .populate('provider', 'name phone avatar email avgRating')
      .populate('customer', 'name phone avatar email');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    // Check authorization
    const isProvider = booking.provider._id.toString() === req.user._id.toString();
    const isCustomer = booking.customer._id.toString() === req.user._id.toString();

    if (!isProvider && !isCustomer) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    res.status(200).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
