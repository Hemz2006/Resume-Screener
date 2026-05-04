const mongoose = require('mongoose');

// Raw scoring record — stores intermediate NLP scores for analytics and feedback loop
const scoreRecordSchema = new mongoose.Schema(
  {
    jobId:              { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
    resumeId:           { type: mongoose.Schema.Types.ObjectId, ref: 'Resume' },

    // Mirrors the two-pass architecture from the Python project:
    //   bi_encoder.py   → biEncoderScore  (semantic similarity, 30% weight)
    //   cross_encoder.py → crossEncoderScore (classifier confidence, 70% weight)
    biEncoderScore:     { type: Number },
    crossEncoderScore:  { type: Number },
    finalScore:         { type: Number },
    skillMatchRatio:    { type: Number },

    // Set to true when a recruiter gives positive/negative feedback
    recruiterVerified:  { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ScoreRecord', scoreRecordSchema);
