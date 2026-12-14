import { useState } from 'react';
import { FEEDBACK_MAX_FILE_SIZE, FEEDBACK_TOPICS, submitFeedback } from './feedback.js';
import { sp } from './storage/sharepointStore.js';

export default function Feedback({ enabled }) {
  const [topic, setTopic] = useState('');
  const [details, setDetails] = useState('');
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function addFiles(incoming) {
    if (files.length + incoming.length > 2) {
      setError('Choose no more than two attachments.');
    } else if (incoming.some(file => file.size > FEEDBACK_MAX_FILE_SIZE)) {
      setError('Each attachment must be 10 MB or smaller.');
    } else {
      setFiles([...files, ...incoming]);
      setError('');
    }
  }

  function reset() {
    setTopic('');
    setDetails('');
    setFiles([]);
    setProgress(null);
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await submitFeedback(sp, { topic, details, files }, progress, setProgress);
      reset();
      setNotice('Feedback submitted. Thank you!');
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  return <main className="utility-page">
    <div className="utility-head"><div><h1>Feedback</h1>
      <p>Send a request, report a problem, or ask a question.</p></div></div>
    {!enabled && <p className="msg warn">Feedback submission is unavailable in demo mode. Sign in to the SharePoint-connected app to submit.</p>}
    <p className="note">Please do not include student names, other identifying information, or student records in feedback or attachments.</p>
    <form className="feedback-form" onSubmit={submit}>
      <fieldset disabled={!enabled || busy || !!progress} className="feedback-fields">
        <label className="field" htmlFor="feedback-topic"><span className="lbl">Topic *</span>
          <select id="feedback-topic" required value={topic} onChange={event => setTopic(event.target.value)}>
            <option value="">Select…</option>
            {FEEDBACK_TOPICS.map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="field" htmlFor="feedback-details"><span className="lbl">Feedback *</span>
          <textarea id="feedback-details" required maxLength={60000} rows={8} value={details} onChange={event => setDetails(event.target.value)}
            onPaste={event => {
              const pasted = [...(event.clipboardData?.files || [])];
              if (pasted.length) { event.preventDefault(); addFiles(pasted); }
            }} />
        </label>
        <label className="field" htmlFor="feedback-files"><span className="lbl">Attachments (optional)</span>
          <input id="feedback-files" type="file" multiple onChange={event => {
            addFiles([...event.target.files]);
            event.target.value = '';
          }} />
          <span className="help">Up to 2 files, 10 MB each. You can also paste screenshots into the feedback box.</span>
        </label>
        {files.length > 0 && <ul>{files.map((file, index) => <li key={`${file.name}-${index}`}>
          {file.name} <button type="button" className="mini" onClick={() => setFiles(files.filter((_, i) => i !== index))}>Remove</button>
        </li>)}</ul>}
      </fieldset>
      <p className="help">Submitted as {enabled ? (sp.account?.name || sp.account?.username) : 'the signed-in user'}.</p>
      <div className="utility-actions">
        <button className="primary" type="submit" disabled={!enabled || busy || progress?.creating}>
          {busy ? 'Submitting…' : progress ? 'Retry attachments' : 'Submit feedback'}
        </button>
        {progress && !busy && <button type="button" onClick={() => {
          if (confirm('Check the feedback list before starting over. A request may already have been created. Start a new request?')) reset();
        }}>Start over</button>}
      </div>
      {error && <p className="date-error" role="alert">{progress?.itemId ? `Feedback #${progress.itemId} was saved, but attachments may be incomplete. Retry attachments. ` : ''}{error}</p>}
      {notice && <p className="utility-success" role="status">{notice}</p>}
    </form>
  </main>;
}
