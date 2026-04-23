const Service = require('../models/Service');
const { calcDistance, getDistanceSurcharge } = require('../utils/distance');

// @desc    Create a new service
// @route   POST /api/services
exports.createService = async (req, res) => {
  try {
    req.body.provider = req.user._id;
    const service = await Service.create(req.body);
    res.status(201).json({ success: true, service });
  } catch (error) {
    console.error('Create service error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error' });
  }
};

// @desc    Get all services (with search, filters & geo-sorting)
// @route   GET /api/services
exports.getServices = async (req, res) => {
  try {
    const { search, category, city, minPrice, maxPrice, rating, sort, page = 1, limit = 12, lat, lng } = req.query;

    const userLat = lat ? Number(lat) : null;
    const userLng = lng ? Number(lng) : null;

    let query = { isActive: true };

    // Search by keyword
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by category
    if (category && category !== 'All') {
      query.category = category;
    }

    // Filter by city
    if (city) {
      query['location.city'] = { $regex: city, $options: 'i' };
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Filter by rating
    if (rating) {
      query.avgRating = { $gte: Number(rating) };
    }

    // Sorting
    let sortOption = { createdAt: -1 };
    if (sort === 'price_low') sortOption = { price: 1 };
    if (sort === 'price_high') sortOption = { price: -1 };
    if (sort === 'rating') sortOption = { avgRating: -1 };
    if (sort === 'newest') sortOption = { createdAt: -1 };

    const LOCAL_RADIUS_KM = 15;

    let services;
    if (userLat && userLng) {
      // Fetch all matching, calculate distances
      services = await Service.find(query)
        .populate('provider', 'name avatar avgRating totalReviews location');

      // Attach distance + surcharge
      services = services.map(s => {
        const sObj = s.toObject();
        const dist = calcDistance(userLat, userLng, s.location?.lat, s.location?.lng);
        sObj.distance = dist;
        sObj.distanceSurcharge = getDistanceSurcharge(dist);
        sObj._isLocal = dist !== null && dist <= LOCAL_RADIUS_KM;
        return sObj;
      });

      const totalAll = services.length;
      const localCount = services.filter(s => s._isLocal).length;

      // Sort: local first, then by user preference
      const getSortValue = (item) => {
        if (sort === 'price_low') return item.price;
        if (sort === 'price_high') return -item.price;
        if (sort === 'rating') return -(item.avgRating || 0);
        if (sort === 'nearby') return item.distance ?? 99999;
        return -(new Date(item.createdAt).getTime());
      };

      services.sort((a, b) => {
        if (a._isLocal && !b._isLocal) return -1;
        if (!a._isLocal && b._isLocal) return 1;
        if (sort === 'nearby') {
          if (a.distance === null) return 1;
          if (b.distance === null) return -1;
          return a.distance - b.distance;
        }
        return getSortValue(a) - getSortValue(b);
      });

      const total = services.length;
      const skip = (Number(page) - 1) * Number(limit);
      services = services.slice(skip, skip + Number(limit));

      return res.status(200).json({
        success: true,
        count: services.length,
        total,
        totalAll,
        localCount,
        totalPages: Math.ceil(total / Number(limit)),
        currentPage: Number(page),
        services
      });
    } else {
      // No location — standard DB sort + pagination
      const total = await Service.countDocuments(query);
      const skip = (Number(page) - 1) * Number(limit);
      services = await Service.find(query)
        .populate('provider', 'name avatar avgRating totalReviews location')
        .sort(sortOption)
        .skip(skip)
        .limit(Number(limit));

      res.status(200).json({
        success: true,
        count: services.length,
        total,
        totalAll: total,
        localCount: 0,
        totalPages: Math.ceil(total / Number(limit)),
        currentPage: Number(page),
        services
      });
    }
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single service (with optional distance from user)
// @route   GET /api/services/:id?lat=X&lng=Y
exports.getService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id)
      .populate('provider', 'name email avatar phone bio avgRating totalReviews location skills');

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    const { lat, lng } = req.query;
    let serviceData = service.toObject();

    if (lat && lng) {
      const dist = calcDistance(Number(lat), Number(lng), service.location?.lat, service.location?.lng);
      serviceData.distance = dist;
      serviceData.distanceSurcharge = getDistanceSurcharge(dist);
    }

    res.status(200).json({ success: true, service: serviceData });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Update service
// @route   PUT /api/services/:id
exports.updateService = async (req, res) => {
  try {
    let service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // Check ownership
    if (service.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this service' });
    }

    service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, service });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Delete service
// @route   DELETE /api/services/:id
exports.deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    if (service.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this service' });
    }

    await service.deleteOne();
    res.status(200).json({ success: true, message: 'Service deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get services by provider
// @route   GET /api/services/provider/:providerId
exports.getProviderServices = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.params.providerId, isActive: true })
      .populate('provider', 'name avatar avgRating');

    res.status(200).json({ success: true, count: services.length, services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get my services (for logged-in provider)
// @route   GET /api/services/my/list
exports.getMyServices = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.user._id });
    res.status(200).json({ success: true, count: services.length, services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
