const Review = require('../models/Review');
const Listing = require('../models/Listing');

const createReview = async (req, res, next) => {
  try {
    const { listingId, rating, comment } = req.body;
    const userId = req.user._id;

    const listing = await Listing.findById(listingId);
    if (!listing) {
      res.status(404);
      return next(new Error('Listing not found'));
    }

    const existingReview = await Review.findOne({ user: userId, listing: listingId });
    if (existingReview) {
      res.status(400);
      return next(new Error('You have already reviewed this listing'));
    }

    const review = await Review.create({
      user: userId,
      listing: listingId,
      rating,
      comment
    });

    // Update listing rating and number of reviews
    const reviews = await Review.find({ listing: listingId });
    const numberOfReviews = reviews.length;
    const averageRating = reviews.reduce((acc, item) => item.rating + acc, 0) / numberOfReviews;

    await Listing.findByIdAndUpdate(listingId, {
      numberOfReviews,
      averageRating
    });

    const populated = await Review.findById(review._id).populate('user', 'name email').lean();
    return res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

const getListingReviews = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const reviews = await Review.find({ listing: listingId })
      .populate('user', 'name email')
      .sort('-createdAt')
      .lean();

    return res.status(200).json(reviews);
  } catch (error) {
    next(error);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const review = await Review.findById(id);

    if (!review) {
      res.status(404);
      return next(new Error('Review not found'));
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      return next(new Error('Not allowed to delete this review'));
    }

    const listingId = review.listing;
    await Review.deleteOne({ _id: id });

    // Update listing rating and number of reviews
    const reviews = await Review.find({ listing: listingId });
    const numberOfReviews = reviews.length;
    const averageRating = numberOfReviews > 0 
      ? reviews.reduce((acc, item) => item.rating + acc, 0) / numberOfReviews 
      : 0;

    await Listing.findByIdAndUpdate(listingId, {
      numberOfReviews,
      averageRating
    });

    return res.status(200).json({ message: 'Review removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getListingReviews,
  deleteReview
};
