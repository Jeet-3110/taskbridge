const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  provider: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  service: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Please give a rating'],
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: [true, 'Please write a review'],
    maxlength: [500, 'Review cannot exceed 500 characters']
  }
}, {
  timestamps: true
});

// Prevent duplicate reviews for same booking
reviewSchema.index({ customer: 1, booking: 1 }, { unique: true });

// Static method to calculate average rating for a provider
reviewSchema.statics.calcAverageRating = async function(providerId) {
  const stats = await this.aggregate([
    { $match: { provider: providerId } },
    {
      $group: {
        _id: '$provider',
        avgRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  if (stats.length > 0) {
    await mongoose.model('User').findByIdAndUpdate(providerId, {
      avgRating: Math.round(stats[0].avgRating * 10) / 10,
      totalReviews: stats[0].totalReviews
    });
  } else {
    await mongoose.model('User').findByIdAndUpdate(providerId, {
      avgRating: 0,
      totalReviews: 0
    });
  }
};

// Update average after save
reviewSchema.post('save', async function() {
  await this.constructor.calcAverageRating(this.provider);
});

module.exports = mongoose.model('Review', reviewSchema);
