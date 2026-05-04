const express     = require('express');
const router      = express.Router();
const multer      = require('multer');
const pdfParse    = require('pdf-parse');
const Resume      = require('../models/Resume');
const ScoreRecord = require('../models/ScoreRecord');
const Job         = require('../models/Job');
const { scoreResume } = require('../services/nlpService');

// Multer: memory storage so pdf-parse can read the buffer directly
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    const ok = ['application/pdf', 'text/plain'].includes(file.mimetype);
    cb(ok ? null : new Error('Only PDF and TXT files accepted'), ok);
  },
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
});

// GET /api/resumes/job/:jobId — ranked resumes for a job
router.get('/job/:jobId', async (req, res) => {
  try {
    const resumes = await Resume.find({ jobId: req.params.jobId }).sort({ score: -1 });
    res.json(resumes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/resumes/upload — upload, pdf-parse, and NLP-score a batch
router.post('/upload', upload.array('resumes', 50), async (req, res) => {
  try {
    const { jobId } = req.body;
    if (!jobId) return res.status(400).json({ error: 'jobId is required' });

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    const saved = [];

    for (const file of req.files) {
      // ── Extract text with pdf-parse (Node.js) ─────────────────────────────
      let extractedText = '';
      try {
        if (file.mimetype === 'application/pdf') {
          const data = await pdfParse(file.buffer);
          extractedText = data.text;
        } else {
          extractedText = file.buffer.toString('utf-8');
        }
      } catch (parseErr) {
        console.warn(`pdf-parse failed for ${file.originalname}:`, parseErr.message);
      }

      const candidateName = file.originalname
        .replace(/\.(pdf|txt)$/i, '')
        .replace(/[-_]/g, ' ')
        .split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');

      // ── NLP scoring (bi-encoder + cross-encoder pipeline) ─────────────────
      let scoreData = {
        score: 0, grade: '–',
        biEncoderScore: 0, crossEncoderScore: 0, skillMatchRatio: 0,
        matchedSkills: [], missingSkills: [],
        experienceYears: '–', summary: 'Text extraction failed.', gaps: '–',
      };

      if (extractedText.trim().length > 50) {
        try {
          scoreData = await scoreResume(extractedText, job);
        } catch (nlpErr) {
          console.error(`NLP error for ${candidateName}:`, nlpErr.message);
          scoreData.summary = 'NLP scoring error.';
        }
      }

      // ── Save parsed resume + scores to MongoDB ─────────────────────────────
      const resume = await Resume.create({
        jobId,
        candidateName,
        originalFilename: file.originalname,
        extractedText,
        score:           scoreData.score,
        grade:           scoreData.grade,
        matchedSkills:   scoreData.matchedSkills,
        missingSkills:   scoreData.missingSkills,
        experienceYears: scoreData.experienceYears,
        summary:         scoreData.summary,
        gaps:            scoreData.gaps,
      });

      // ── Save detailed score record for analytics ───────────────────────────
      await ScoreRecord.create({
        jobId,
        resumeId:         resume._id,
        biEncoderScore:   scoreData.biEncoderScore,
        crossEncoderScore:scoreData.crossEncoderScore,
        finalScore:       scoreData.score,
        skillMatchRatio:  scoreData.skillMatchRatio,
      });

      saved.push(resume);
    }

    saved.sort((a, b) => b.score - a.score);
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/resumes/:id/feedback — recruiter feedback (drives future ranking)
router.patch('/:id/feedback', async (req, res) => {
  try {
    const { feedback, note } = req.body;
    const resume = await Resume.findByIdAndUpdate(
      req.params.id,
      { recruiterFeedback: feedback, feedbackNote: note || '' },
      { new: true }
    );
    if (!resume) return res.status(404).json({ error: 'Not found' });

    await ScoreRecord.findOneAndUpdate(
      { resumeId: resume._id },
      { recruiterVerified: true }
    );
    res.json(resume);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
