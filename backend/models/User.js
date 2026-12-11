import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
      match: /^[a-zA-Z0-9_-]+$/,
    },
    usernameLower: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      select: false,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatar: {
      type: String,
      default: '/covers/midnight-compile.svg',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 400,
      trim: true,
    },
    skills: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 12,
        message: 'Skills list cannot exceed 12 items.',
      },
    },
    socialLinks: {
      github: { type: String, default: '', trim: true },
      website: { type: String, default: '', trim: true },
      twitter: { type: String, default: '', trim: true },
    },
  },
  { timestamps: true }
);

userSchema.pre('validate', function syncLower(next) {
  if (this.username) {
    this.usernameLower = this.username.toLowerCase();
    if (!this.displayName) {
      this.displayName = this.username;
    }
  }
  next();
});

export const User = mongoose.model('User', userSchema);
