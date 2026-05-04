const express = require('express');
const router  = express.Router();
const Job     = require('../models/Job');
const Resume  = require('../models/Resume');

// GET /api/jobs — list all jobs
router.get('/', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/jobs/:id — single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/jobs — create job posting
router.post('/', async (req, res) => {
  try {
    const { title, description, skills, requiredSkills, experienceLevel, location } = req.body;
    const skillsArray =
      requiredSkills && requiredSkills.length
        ? requiredSkills
        : skills
          ? skills.split(',').map(s => s.trim()).filter(Boolean)
          : [];

    const job = new Job({ title, description, requiredSkills: skillsArray, experienceLevel, location });
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/jobs/:id — delete job and its resumes
router.delete('/:id', async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    await Resume.deleteMany({ jobId: req.params.id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
