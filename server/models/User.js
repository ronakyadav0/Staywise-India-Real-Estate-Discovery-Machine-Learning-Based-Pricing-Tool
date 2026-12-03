const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

/**
 * Application users. `role` gates admin-only routes (JWT + adminMiddleware).
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: ''
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    preferences: {
      budgetMin: { type: Number, default: 0 },
      budgetMax: { type: Number, default: 1000000 },
      preferredLocations: [String],
      preferredRoomTypes: [String]
    },
    searchHistory: [{
      query: String,
      timestamp: { type: Date, default: Date.now }
    }]
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
