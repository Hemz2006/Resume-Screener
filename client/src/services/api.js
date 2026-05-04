import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// ── Jobs ──────────────────────────────────────────────────────────────────────
export const getJobs = () =>
  api.get('/jobs').then(r => r.data);

export const createJob = (data) =>
  api.post('/jobs', data).then(r => r.data);

export const deleteJob = (id) =>
  api.delete(`/jobs/${id}`).then(r => r.data);

// ── Resumes ───────────────────────────────────────────────────────────────────

/** Upload a batch of PDF/TXT files and receive scored + ranked results */
export const uploadResumes = (jobId, files) => {
  const form = new FormData();
  form.append('jobId', jobId);
  files.forEach(f => form.append('resumes', f));
  return api.post('/resumes/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};

/** Fetch ranked resumes for a job (already saved in MongoDB) */
export const getResumes = (jobId) =>
  api.get(`/resumes/job/${jobId}`).then(r => r.data);

/** Send recruiter feedback — stored in MongoDB to improve future rankings */
export const sendFeedback = (resumeId, feedback) =>
  api.patch(`/resumes/${resumeId}/feedback`, { feedback }).then(r => r.data);

// ── Reports (JSP-equivalent EJS pages, open in new tab) ──────────────────────
export const openComparisonReport = (jobId) => {
  window.open(`/reports/comparison/${jobId}`, '_blank');
};
