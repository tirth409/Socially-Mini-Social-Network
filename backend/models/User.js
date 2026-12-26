const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      trim: true,
      minlength: [2, 'Username must be at least 2 characters'],
      maxlength: [40, 'Username cannot exceed 40 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [emailRegex, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    avatar: {
      type: String,
      default: '',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      trim: true,
      maxlength: [220, 'Bio cannot exceed 220 characters'],
    },
    location: {
      type: String,
      default: '',
      trim: true,
      maxlength: [80, 'Location cannot exceed 80 characters'],
    },
    website: {
      type: String,
      default: '',
      trim: true,
      maxlength: [160, 'Website cannot exceed 160 characters'],
    },
    role: {
      type: String,
      default: 'Community Member',
      trim: true,
      maxlength: [60, 'Role cannot exceed 60 characters'],
    },
  },
  {
    collection: 'users',
    timestamps: true,
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = function matchPassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    _id: this._id,
    id: this._id.toString(),
    username: this.username,
    email: this.email,
    avatar: this.avatar || '',
    bio: this.bio || '',
    location: this.location || '',
    website: this.website || '',
    role: this.role || 'Community Member',
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

userSchema.methods.toPublicObject = function toPublicObject() {
  return {
    _id: this._id,
    id: this._id.toString(),
    username: this.username,
    avatar: this.avatar || '',
    bio: this.bio || '',
    location: this.location || '',
    website: this.website || '',
    role: this.role || 'Community Member',
    createdAt: this.createdAt,
  };
};

userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('User', userSchema);
