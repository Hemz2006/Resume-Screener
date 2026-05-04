const mongoose = require('mongoose');

// Stores parsed resume data and NLP scoring results per candidate per job
const resumeSchema = new mongoose.Schema(
  {
    jobId:             { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    candidateName:     { type: String, required: true },
    originalFilename:  { type: String, default: '' },
    extractedText:     { type: String, default: '' },

    // NLP scoring results
    score:            { type: Number, min: 0, max: 100, default: 0 },
    grade:            { type: String, default: '–' },
    matchedSkills:    { type: [String], default: [] },
    missingSkills:    { type: [String], default: [] },
    experienceYears:  { type: String, default: '–' },
    summary:          { type: String, default: '' },
    gaps:             { type: String, default: '' },

    // Recruiter feedback — used to improve future rankings
    recruiterFeedback: {
      type: String,
      enum: ['positive', 'negative', null],
      default: null,
    },
    feedbackNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Resume', resumeSchema);
