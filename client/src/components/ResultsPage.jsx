import { useState } from 'react';
import { sendFeedback, openComparisonReport } from '../services/api';

const gradeColors = {
  A: '#1a6b3a', B: '#1a4d8a', C: '#7a5200', D: '#9c1a1a', F: '#888', '–': '#bbb',
};
const scoreColor = s =>
  s >= 80 ? '#1a6b3a' : s >= 60 ? '#1a4d8a' : s >= 40 ? '#7a5200' : s >= 20 ? '#9c1a1a' : '#bbb';

export default function ResultsPage({ job, results: initial, onReset, onUploadMore }) {
  const [results,  setResults]  = useState(initial);
  const [expanded, setExpanded] = useState(null);
  const [feedback, setFeedback] = useState({});

  const toggle = (id) => setExpanded(p => p === id ? null : id);

  const handleFeedback = async (resumeId, value) => {
    const newVal = feedback[resumeId] === value ? null : value;
    setFeedback(p => ({ ...p, [resumeId]: newVal }));
    try {
      await sendFeedback(resumeId, newVal);
      // Update local state
      setResults(prev =>
        prev.map(r => r._id === resumeId ? { ...r, recruiterFeedback: newVal } : r)
      );
    } catch (err) {
      console.error('Feedback error:', err);
    }
  };

  return (
    <div>
      <div className="results-meta">
        <div>
          <h2 className="results-title">{job.title}</h2>
          <p className="results-sub">
            {results.length} candidate{results.length !== 1 ? 's' : ''} · ranked by match score
          </p>
        </div>
        <div className="meta-actions">
          <button className="btn btn-outline" onClick={() => openComparisonReport(job._id)}>
            📊 Full Report
          </button>
          <button className="btn btn-outline" onClick={onUploadMore}>Add more</button>
          <button className="btn btn-outline" onClick={onReset}>New search</button>
        </div>
      </div>

      <div className="card-list">
        {results.map((r, i) => {
          const gc   = (r.grade || 'F').toLowerCase();
          const col  = scoreColor(r.score);
          const gCol = gradeColors[r.grade] || '#bbb';
          const isOpen = expanded === r._id;
          const fb   = feedback[r._id] ?? r.recruiterFeedback;

          return (
            <div key={r._id} className="card">
              <div className="card-top" onClick={() => toggle(r._id)}>
                <span className="rank">#{i + 1}</span>
                <div>
                  <div className="cname">{r.candidateName}</div>
                  <div className="csub">
                    {r.experienceYears} · {(r.summary || '').split('.')[0]}
                  </div>
                </div>
                <div className="score-wrap">
                  <div className="score-num" style={{ color: col }}>{r.score}</div>
                  <div className="score-bar">
                    <div className="score-fill" style={{ width: r.score + '%', background: col }} />
                  </div>
                </div>
                <div className="grade" style={{ background: gCol }}>{r.grade}</div>
                <span className={`chevron${isOpen ? ' open' : ''}`}>▼</span>
              </div>

              {isOpen && (
                <div className="card-detail">
                  <div className="detail-grid">
                    <div className="detail-block">
                      <label>Assessment</label>
                      <p>{r.summary}</p>
                    </div>
                    <div className="detail-block">
                      <label>Gaps</label>
                      <p>{r.gaps || 'None identified'}</p>
                    </div>
                    <div className="detail-block">
                      <label>Matched Skills</label>
                      <div className="tags">
                        {(r.matchedSkills || []).length
                          ? r.matchedSkills.map(s => <span key={s} className="tag tag-match">{s}</span>)
                          : <span className="tag-none">None identified</span>}
                      </div>
                    </div>
                    <div className="detail-block">
                      <label>Missing Skills</label>
                      <div className="tags">
                        {(r.missingSkills || []).length
                          ? r.missingSkills.map(s => <span key={s} className="tag tag-miss">{s}</span>)
                          : <span className="tag-none">No gaps</span>}
                      </div>
                    </div>
                  </div>

                  <div className="fb-wrap">
                    <span className="fb-label">Feedback</span>
                    <button
                      className={`fb-btn${fb === 'positive' ? ' voted-up' : ''}`}
                      onClick={() => handleFeedback(r._id, 'positive')}
                    >
                      👍 Good match
                    </button>
                    <button
                      className={`fb-btn${fb === 'negative' ? ' voted-down' : ''}`}
                      onClick={() => handleFeedback(r._id, 'negative')}
                    >
                      👎 Poor match
                    </button>
                    {fb && (
                      <span className="fb-saved">
                        Saved to MongoDB · improves future rankings
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
