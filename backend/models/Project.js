import mongoose from 'mongoose';

export const ALLOWED_CATEGORIES = [
  'Portfolio',
  'Experiments',
  'Creative Websites',
  'Tools',
  'Games',
  'Others',
];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    developerUsername: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 15,
      maxlength: 600,
    },
    websiteUrl: {
      type: String,
      required: true,
      trim: true,
    },
    githubUrl: {
      type: String,
      default: '',
      trim: true,
    },
    thumbnail: {
      type: String,
      default: '/projects/synthscape-os.svg',
      trim: true,
    },
    technologies: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 8,
        message: 'Provide between 1 and 8 technologies.',
      },
    },
    category: {
      type: String,
      required: true,
      enum: ALLOWED_CATEGORIES,
      index: true,
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
      index: true,
    },
    likedBy: {
      type: [String],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

projectSchema.index({ createdAt: -1 });

export const Project = mongoose.model('Project', projectSchema);
