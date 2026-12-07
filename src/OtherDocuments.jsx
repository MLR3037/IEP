import { saveAs } from 'file-saver';
import { Field } from './Fields.jsx';
import transferTemplateUrl from './assets/Transfer_Student_From_Within_State.docx?url';
import pwnTemplateUrl from './assets/PWN_Consent_Template.docx?url';
import amendmentTemplateUrl from './assets/IEP_Amendment_Template.docx?url';
import {
  calculateTransferTotals, OTHER_DOCUMENT_TYPES, otherDocumentBlankFileName, otherDocumentFileName,
  renderOtherDocument, RESOURCE_LINKS,
} from './otherDocuments.js';

const templateUrls = {
  transfer: transferTemplateUrl,
  pwn: pwnTemplateUrl,
  amendment: amendmentTemplateUrl,
};

export function OtherDocuments({
  forms, setForms, kind, setKind, busy, setBusy, error, setError, notice, setNotice,
  students = [], studentLoading = false, studentError = '',
}) {
  const spec = OTHER_DOCUMENT_TYPES[kind];
  const data = forms[kind] || {};
  const transferTotals = kind === 'transfer' ? calculateTransferTotals(data) : null;

  function setField(key, value) {
    setForms(current => ({ ...current, [kind]: { ...current[kind], [key]: value } }));
  }

  function selectCurrentStudent(id) {
    const student = students.find(item => item.id === id);
    setForms(current => ({
      ...current,
      [kind]: {
        ...current[kind],
        caseloadId: student?.id || '',
        ...(student ? {
          studentName: student.legalName || '',
          sasid: student.sasid || '',
          dob: student.dob || '',
        } : {}),
      },
    }));
  }

  async function generate() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const missing = spec.fields.find(field => field.required && !String(data[field.key] || '').trim());
      if (missing) throw new Error(`${missing.label} is required.`);
      if (transferTotals?.error) throw new Error(transferTotals.error);
      const response = await fetch(templateUrls[kind]);
      if (!response.ok) throw new Error(`Could not load the ${spec.label} template (${response.status}).`);
      const template = await response.arrayBuffer();
      const blob = renderOtherDocument(kind, template, data);
      const filename = otherDocumentFileName(kind, data);
      saveAs(blob, filename);
      setNotice(`Downloaded ${filename}.`);
    } catch (e) {
      const detail = e.properties?.errors?.map(item => item.properties?.explanation).join('; ');
      setError(detail || e.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  async function downloadBlankTemplate() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(templateUrls[kind]);
      if (!response.ok) throw new Error(`Could not load the blank ${spec.label} template (${response.status}).`);
      const filename = otherDocumentBlankFileName(kind);
      saveAs(await response.blob(), filename);
      setNotice(`Downloaded blank template ${filename}.`);
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setBusy(false);
    }
  }

  return <main className="utility-page">
    <div className="utility-head">
      <div>
        <h1>Other documents</h1>
        <p>Fill out a form in the app to generate a completed Word document, or download a blank Word template.</p>
      </div>
    </div>
    <div className="msg warn" role="note">
      Form entries are held only in this browser tab and are not saved to SharePoint. Refreshing or closing the tab will clear them. Download the completed Word document to keep a copy.
    </div>
    <div className="document-picker">
      <label htmlFor="other-document-type">Document type</label>
      <select id="other-document-type" value={kind} onChange={event => { setKind(event.target.value); setError(''); setNotice(''); }}>
        {Object.entries(OTHER_DOCUMENT_TYPES).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
      </select>
    </div>
    <div className="document-picker">
      <label htmlFor="supplemental-student">Current Client (optional)</label>
      <select id="supplemental-student" value={data.caseloadId || ''} onChange={event => selectCurrentStudent(event.target.value)}>
        <option value="">{studentLoading ? 'Loading Current Clients…' : 'Select a Current Client'}</option>
        {students.map(student => <option key={student.id} value={student.id}>
          {student.legalName}{student.district ? ` — ${student.district}` : ''}
        </option>)}
      </select>
      {studentError && <span className="date-error" role="alert">Current Clients could not be loaded: {studentError}</span>}
      {!studentLoading && !studentError && students.length === 0 && <span className="help">No Current Clients are available; enter the student details below.</span>}
      <span className="help">Selecting a client fills in the student name, DOB, and SASID when available.</span>
    </div>
    <fieldset className="fields utility-fields">
      {spec.fields.map((field, index) => {
        const renderedField = field.type === 'calculated'
          ? { ...field, type: 'static', value: transferTotals?.values[field.key] || '' }
          : field;
        return <Field key={field.key || `${kind}-${index}`} f={renderedField} data={data} set={setField} />;
      })}
    </fieldset>
    <div className="utility-actions">
      <button className="primary" onClick={generate} disabled={busy}>{busy ? 'Working…' : 'Generate completed Word document'}</button>
      <button onClick={downloadBlankTemplate} disabled={busy}>Download blank Word template</button>
      {error && <span className="date-error" role="alert">{error}</span>}
      {!error && transferTotals?.error && <span className="date-error" role="alert">{transferTotals.error}</span>}
      {notice && <span className="utility-success" role="status">{notice}</span>}
    </div>
  </main>;
}

export function Resources() {
  return <main className="utility-page">
    <div className="utility-head">
      <div>
        <h1>Resources</h1>
        <p>Colorado IEP guidance and procedural safeguards resources.</p>
      </div>
    </div>
    <div className="resource-list">
      {RESOURCE_LINKS.map(resource => <a className="resource-card" key={resource.href} href={resource.href} target="_blank" rel="noreferrer">
        <strong>{resource.label}</strong><span>{resource.description}</span>
      </a>)}
    </div>
  </main>;
}
