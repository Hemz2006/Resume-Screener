import { useState, useRef, useCallback } from 'react';
import { uploadResumes } from '../services/api';

export default function UploadPage({ job, onResults, onBack }) {
  const [files,    setFiles]    = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error,    setError]    = useState('');
  const fileRef = useRef();

  const addFiles = useCallback((incoming) => {
    const valid = Array.from(incoming).filter(f => /\.(pdf|txt)$/i.test(f.name));
    setFiles(prev => {
      const names = new Set(prev.map(f => f.name));
      return [...prev, ...valid.filter(f => !names.has(f.name))];
    });
  }, []);

  const remove = (name) => setFiles(p => p.filter(f => f.name !== name));

  const handleScreen = async () => {
    if (!files.length) return;
    setLoading(true);
    setError('');
    try {
      // Sends files to Express → pdf-parse → NLP scoring → MongoDB
      const results = await uploadResumes(job._id, files);
      onResults(results);
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed — is the server running?');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="processing">
        <div className="spinner" />
        <h3>Screening Candidates</h3>
        <p>Extracting text with pdf-parse · scoring with NLP pipeline…</p>
        <p style={{ marginTop: 6, fontSize: 12, color: '#bbb' }}>
          This takes a few seconds per resume.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Upload Resumes</h1>
      <p className="page-sub">
        Upload PDFs for <strong>{job.title}</strong>. The server extracts text with{' '}
        <code>pdf-parse</code>, then scores each candidate through the NLP pipeline.
      </p>

      {error && <div className="error-box">{error}</div>}

      <div
        className={`dropzone${dragOver ? ' over' : ''}`}
        onClick={() => fileRef.current.click()}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
      >
        <div className="dropzone-icon">📄</div>
        <p><strong>Drop files here</strong> or click to browse</p>
        <small>PDF and TXT files · multiple files supported</small>
      </div>
      <input
        ref={fileRef}
        type="file"
        multiple
        accept=".pdf,.txt"
        style={{ display: 'none' }}
        onChange={e => addFiles(e.target.files)}
      />

      {files.length > 0 && (
        <div className="file-list">
          {files.map(f => (
            <div key={f.name} className="file-row">
              <div className="file-row-left">
                <span className="file-icon">📋</span>
                <div>
                  <div className="file-name">
                    {f.name.replace(/\.(pdf|txt)$/i, '').replace(/[-_]/g, ' ')}
                  </div>
                  <div className="file-status">
                    {(f.size / 1024).toFixed(0)} KB · {f.name.endsWith('.pdf') ? 'PDF' : 'TXT'}
                  </div>
                </div>
              </div>
              <button className="file-remove" onClick={() => remove(f.name)}>×</button>
            </div>
          ))}
        </div>
      )}

      {files.length === 0 && <div className="empty-state">No resumes added yet</div>}

      <div className="notice">
        Files are sent to the Express server where <code>pdf-parse</code> extracts the text. 
        Extracted text is then scored by the two-pass NLP pipeline and stored in MongoDB.
      </div>

      <div className="actions">
        <button className="btn btn-outline" onClick={onBack}>← Back</button>
        <button className="btn" onClick={handleScreen} disabled={!files.length}>
          Screen {files.length || ''} candidate{files.length !== 1 ? 's' : ''}
        </button>
      </div>
    </div>
  );
}
