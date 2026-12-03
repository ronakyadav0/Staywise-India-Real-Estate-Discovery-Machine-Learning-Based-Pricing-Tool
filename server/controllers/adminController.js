const User = require('../models/User');
const Listing = require('../models/Listing');

const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    res.json({ count: users.length, users });
  } catch (e) {
    next(e);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      res.status(400);
      return next(new Error('Invalid role'));
    }
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }
    res.json(user);
  } catch (e) {
    next(e);
  }
};

const listingsAdmin = async (req, res, next) => {
  try {
    const listings = await Listing.find()
      .populate('host', 'name email')
      .sort({ updatedAt: -1 })
      .lean();
    res.json({ count: listings.length, listings });
  } catch (e) {
    next(e);
  }
};

const analytics = async (req, res, next) => {
  try {
    const [userCount, listingCount, adminCount] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments(),
      User.countDocuments({ role: 'admin' })
    ]);

    const byNeighbourhood = await Listing.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: {
            $ifNull: ['$neighbourhoodGroup', '$location']
          },
          count: { $sum: 1 },
          avgPrice: { $avg: '$price' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 15 }
    ]);

    res.json({
      users: userCount,
      admins: adminCount,
      listings: listingCount,
      topNeighbourhoods: byNeighbourhood.map((x) => ({
        name: x._id || 'Unknown',
        count: x.count,
        avgPrice: Number(x.avgPrice.toFixed(2))
      }))
    });
  } catch (e) {
    next(e);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user._id.toString()) {
      res.status(400);
      return next(new Error('Cannot delete yourself'));
    }
    await User.findByIdAndDelete(id);
    res.json({ message: 'User removed' });
  } catch (e) {
    next(e);
  }
};

const deleteListing = async (req, res, next) => {
  try {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    res.json({ message: 'Listing removed' });
  } catch (e) {
    next(e);
  }
};

module.exports = {
  listUsers,
  updateUserRole,
  listingsAdmin,
  analytics,
  deleteUser,
  deleteListing
};
