import { useState } from 'react';
import { createJob } from '../services/api';

export default function JobForm({ onCreated }) {
  const [form, setForm] = useState({
    title: '', description: '', skills: '', experienceLevel: 'Mid-level', location: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.skills.trim()) return;
    setLoading(true);
    setError('');
    try {
      const job = await createJob(form);
      onCreated(job);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Define the Role</h1>
      <p className="page-sub">Describe the position. The more detail you provide, the more accurate the screening.</p>

      {error && <div className="error-box">{error}</div>}

      <div className="field">
        <label>Job Title *</label>
        <input
          placeholder="e.g. Senior Full-Stack Engineer"
          value={form.title}
          onChange={e => set('title', e.target.value)}
        />
      </div>

      <div className="field">
        <label>Description</label>
        <textarea
          placeholder="Describe the responsibilities and what success looks like…"
          value={form.description}
          onChange={e => set('description', e.target.value)}
          style={{ minHeight: 104 }}
        />
      </div>

      <div className="field">
        <label>Required Skills *</label>
        <input
          placeholder="React, Node.js, PostgreSQL, Docker, Git…"
          value={form.skills}
          onChange={e => set('skills', e.target.value)}
        />
      </div>

      <div className="row-2">
        <div className="field">
          <label>Experience Level</label>
          <select value={form.experienceLevel} onChange={e => set('experienceLevel', e.target.value)}>
            {['Entry-level', 'Mid-level', 'Senior', 'Lead/Staff', 'Principal/Director'].map(o => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Location (optional)</label>
          <input
            placeholder="Remote / New York, NY"
            value={form.location}
            onChange={e => set('location', e.target.value)}
          />
        </div>
      </div>

      <div className="actions">
        <button
          className="btn"
          onClick={handleSubmit}
          disabled={loading || !form.title.trim() || !form.skills.trim()}
        >
          {loading ? 'Saving…' : 'Continue →'}
        </button>
      </div>
    </div>
  );
}
