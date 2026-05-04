const express     = require('express');
const router      = express.Router();
const Job         = require('../models/Job');
const Resume      = require('../models/Resume');
const ScoreRecord = require('../models/ScoreRecord');

/**
 * JSP-equivalent route — HTML pages rendered server-side using EJS.
 *
 * JSP (Java Server Pages) renders HTML from the Java server at request time.
 * EJS (Embedded JavaScript Templates) is the Node.js equivalent:
 *   - Same concept: server inserts data into HTML template before sending to browser
 *   - Same role: read-only report pages for recruiter review sessions
 *   - Access: http://localhost:5000/reports/comparison/<jobId>
 */

// GET /reports/comparison/:jobId — candidate comparison report
router.get('/comparison/:jobId', async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).send('<h2>Job not found</h2>');

    const resumes      = await Resume.find({ jobId: req.params.jobId }).sort({ score: -1 });
    const scoreRecords = await ScoreRecord.find({ jobId: req.params.jobId });

    const avgScore = resumes.length
      ? Math.round(resumes.reduce((s, r) => s + r.score, 0) / resumes.length)
      : 0;

    const feedbackStats = {
      positive: resumes.filter(r => r.recruiterFeedback === 'positive').length,
      negative: resumes.filter(r => r.recruiterFeedback === 'negative').length,
      pending:  resumes.filter(r => !r.recruiterFeedback).length,
    };

    const gradeDistribution = ['A', 'B', 'C', 'D', 'F'].reduce((acc, g) => {
      acc[g] = resumes.filter(r => r.grade === g).length;
      return acc;
    }, {});

    res.render('comparison', {
      job,
      resumes,
      top5: resumes.slice(0, 5),
      avgScore,
      feedbackStats,
      gradeDistribution,
      scoreRecords,
      generatedAt: new Date().toLocaleString(),
    });
  } catch (err) {
    res.status(500).send(`<h2>Error</h2><pre>${err.message}</pre>`);
  }
});

module.exports = router;
