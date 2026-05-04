import { useState } from 'react';
import JobForm    from './components/JobForm';
import UploadPage from './components/UploadPage';
import ResultsPage from './components/ResultsPage';

// ─── Global styles ────────────────────────────────────────────────────────────
const css = `
@import url('https://fonts.googleapis.com/css2?family=Spectral:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Mulish:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body,#root{height:100%;background:#f4f3ef;color:#161514;font-family:'Mulish',sans-serif}

/* Layout */
.app{min-height:100vh;display:flex;flex-direction:column}
.topbar{border-bottom:1px solid #e0ddd6;padding:15px 32px;display:flex;align-items:center;justify-content:space-between;background:#f4f3ef;position:sticky;top:0;z-index:10}
.logo{font-family:'Spectral',serif;font-size:16px;letter-spacing:-0.2px}
.logo em{font-style:italic;font-weight:300;color:#999}
.stepper{display:flex;align-items:center;gap:18px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.7px}
.step{display:flex;align-items:center;gap:6px;color:#bbb;cursor:default}
.step.active{color:#161514}
.step.done{color:#888}
.step-dot{width:6px;height:6px;border-radius:50%;background:#d0cdc6;flex-shrink:0}
.step.active .step-dot{background:#161514;box-shadow:0 0 0 2px #f4f3ef,0 0 0 3px #161514}
.step.done .step-dot{background:#161514}

.main{flex:1;max-width:700px;width:100%;margin:0 auto;padding:52px 24px 80px}

/* Typography */
.page-title{font-family:'Spectral',serif;font-size:28px;font-weight:400;letter-spacing:-0.5px;line-height:1.2;margin-bottom:6px}
.page-sub{font-size:13px;color:#888;line-height:1.55;margin-bottom:36px}
.page-sub code{background:#ede9e0;padding:1px 5px;border-radius:3px;font-size:12px;font-family:'JetBrains Mono',monospace}

/* Form elements */
.field{margin-bottom:20px}
.field label{display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#777;margin-bottom:7px}
.field input,.field textarea,.field select{width:100%;border:1px solid #ddd;border-radius:5px;padding:10px 13px;font-family:'Mulish',sans-serif;font-size:14px;color:#161514;background:#fff;outline:none;transition:border-color .15s}
.field input:focus,.field textarea:focus,.field select:focus{border-color:#161514}
.field textarea{resize:vertical;min-height:96px;line-height:1.55}
.field select{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%23999'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;cursor:pointer}
.row-2{display:grid;grid-template-columns:1fr 1fr;gap:16px}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:8px;background:#161514;color:#f4f3ef;border:none;border-radius:5px;padding:11px 20px;font-family:'Mulish',sans-serif;font-size:13px;font-weight:600;cursor:pointer;letter-spacing:0.2px;transition:opacity .15s;white-space:nowrap}
.btn:hover{opacity:.82}
.btn:disabled{opacity:.3;cursor:not-allowed}
.btn-outline{background:transparent;color:#161514;border:1px solid #d5d2cb}
.btn-outline:hover{background:#edece8;opacity:1}
.actions{display:flex;gap:10px;margin-top:36px;align-items:center}

/* Drop zone */
.dropzone{border:1.5px dashed #ccc;border-radius:7px;padding:44px 32px;text-align:center;cursor:pointer;transition:all .2s;background:#fff;margin-bottom:16px}
.dropzone:hover,.dropzone.over{border-color:#161514;background:#f0efe9}
.dropzone-icon{font-size:24px;margin-bottom:10px;opacity:.5}
.dropzone p{font-size:14px;color:#666}
.dropzone strong{color:#161514;font-weight:600}
.dropzone small{display:block;margin-top:3px;font-size:12px;color:#aaa}

/* File list */
.file-list{display:flex;flex-direction:column;gap:7px;margin-bottom:8px}
.file-row{display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #e5e2da;border-radius:5px;padding:10px 14px}
.file-row-left{display:flex;align-items:center;gap:10px}
.file-icon{font-size:16px;opacity:.5}
.file-name{font-size:13px;font-weight:500}
.file-status{font-size:11px;color:#aaa;margin-top:1px}
.file-remove{background:none;border:none;color:#bbb;cursor:pointer;font-size:18px;line-height:1;padding:0 2px;transition:color .15s}
.file-remove:hover{color:#c00}

/* Processing */
.processing{text-align:center;padding:80px 24px}
.spinner{width:28px;height:28px;border:2px solid #e5e2da;border-top-color:#161514;border-radius:50%;animation:spin .75s linear infinite;margin:0 auto 20px}
@keyframes spin{to{transform:rotate(360deg)}}
.processing h3{font-family:'Spectral',serif;font-size:20px;font-weight:400;margin-bottom:6px}
.processing p{font-size:13px;color:#888;margin-top:4px}

/* Results */
.results-meta{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:24px}
.results-title{font-family:'Spectral',serif;font-size:22px;font-weight:400;letter-spacing:-0.3px}
.results-sub{font-size:13px;color:#888;margin-top:3px}
.meta-actions{display:flex;gap:8px;flex-wrap:wrap}

.card-list{display:flex;flex-direction:column;gap:8px}
.card{background:#fff;border:1px solid #e5e2da;border-radius:7px;overflow:hidden;transition:border-color .15s}
.card:hover{border-color:#c5c2ba}
.card-top{display:grid;grid-template-columns:28px 1fr 72px 40px 24px;align-items:center;gap:10px;padding:14px 16px;cursor:pointer}
.rank{font-family:'JetBrains Mono',monospace;font-size:10px;color:#bbb}
.cname{font-size:14px;font-weight:600}
.csub{font-size:11px;color:#999;margin-top:2px}
.score-wrap{}
.score-num{font-family:'JetBrains Mono',monospace;font-size:20px;font-weight:500;line-height:1}
.score-bar{height:3px;background:#ede9e0;border-radius:2px;margin-top:5px}
.score-fill{height:100%;border-radius:2px}
.grade{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;flex-shrink:0}
.chevron{color:#ccc;font-size:10px;transition:transform .2s;user-select:none}
.chevron.open{transform:rotate(180deg)}

.card-detail{border-top:1px solid #f0ede6;padding:16px;background:#faf9f6}
.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.detail-block label{display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#aaa;margin-bottom:7px}
.detail-block p{font-size:13px;color:#444;line-height:1.55}
.tags{display:flex;flex-wrap:wrap;gap:4px}
.tag{font-size:11px;padding:3px 9px;border-radius:20px}
.tag-match{background:#e6f4ec;color:#1a6b3a}
.tag-miss{background:#fce8e8;color:#b00}
.tag-none{font-size:12px;color:#bbb}

.fb-wrap{margin-top:14px;padding-top:12px;border-top:1px solid #ede9e0;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.fb-label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;color:#bbb}
.fb-btn{background:none;border:1px solid #e0ddd6;border-radius:4px;padding:4px 12px;cursor:pointer;font-size:12px;font-family:'Mulish',sans-serif;color:#888;transition:all .15s}
.fb-btn:hover{border-color:#999;color:#444}
.fb-btn.voted-up{background:#e6f4ec;border-color:#1a6b3a;color:#1a6b3a}
.fb-btn.voted-down{background:#fce8e8;border-color:#b00;color:#b00}
.fb-saved{font-size:11px;color:#bbb;font-style:italic}

/* Misc */
.empty-state{text-align:center;padding:48px 24px;font-size:13px;color:#bbb}
.notice{font-size:12px;color:#888;background:#f8f7f3;border:1px solid #e8e5de;border-radius:5px;padding:10px 14px;line-height:1.6;margin-top:12px}
.notice code{background:#ede9e0;padding:1px 5px;border-radius:3px;font-family:'JetBrains Mono',monospace}
.error-box{background:#fce8e8;border:1px solid #f5c0c0;border-radius:5px;padding:10px 14px;font-size:13px;color:#b00;margin-bottom:20px}
`;

export default function App() {
  const [step,    setStep]    = useState(1); // 1=job 2=upload 3=results
  const [job,     setJob]     = useState(null);
  const [results, setResults] = useState([]);

  const handleJobCreated = (newJob) => { setJob(newJob); setStep(2); };
  const handleResults    = (res)    => { setResults(res); setStep(3); };
  const handleReset      = ()       => { setJob(null); setResults([]); setStep(1); };
  const handleUploadMore = ()       => setStep(2);

  const steps = ['Job Setup', 'Upload', 'Results'];

  return (
    <>
      <style>{css}</style>
      <div className="app">

        <header className="topbar">
          <div className="logo">ResumeScreen <em>/ ai screener</em></div>
          <nav className="stepper">
            {steps.map((s, i) => (
              <div
                key={i}
                className={`step${step === i+1 ? ' active' : step > i+1 ? ' done' : ''}`}
              >
                <div className="step-dot" />
                {s}
              </div>
            ))}
          </nav>
        </header>

        <main className="main">
          {step === 1 && <JobForm onCreated={handleJobCreated} />}
          {step === 2 && (
            <UploadPage
              job={job}
              onResults={handleResults}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <ResultsPage
              job={job}
              results={results}
              onReset={handleReset}
              onUploadMore={handleUploadMore}
            />
          )}
        </main>

      </div>
    </>
  );
}
