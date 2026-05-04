const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title:          { type: String, required: true, trim: true },
    description:    { type: String, default: '' },
    requiredSkills: { type: [String], default: [] },
    experienceLevel: {
      type: String,
      enum: ['Entry-level', 'Mid-level', 'Senior', 'Lead/Staff', 'Principal/Director'],
      default: 'Mid-level',
    },
    location: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
