import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';

export const OTHER_DOCUMENT_TYPES = {
  transfer: {
    label: 'Transfer Student from Within State',
    fields: [
      { type: 'text', key: 'studentName', label: 'Legal name of student', required: true },
      { type: 'text', key: 'sasid', label: 'State Student ID (SASID)' },
      { type: 'date', key: 'dob', label: 'Date of birth' },
      { type: 'date', key: 'formDate', label: 'Date' },
      { type: 'heading', label: 'Transfer decision' },
      { type: 'radio', key: 'decision', label: 'Decision about the previous IEP', required: true, options: [
        { value: 'adopted', label: 'Adopt the IEP' }, { value: 'notAdopted', label: 'Do not adopt the IEP' },
      ] },
      { type: 'heading', label: 'Adopted IEP', showIf: d => d.decision === 'adopted' },
      { type: 'date', key: 'adoptedIepDate', label: 'Previous IEP date', showIf: d => d.decision === 'adopted' },
      { type: 'text', key: 'adoptedDistrict', label: 'Previous district', showIf: d => d.decision === 'adopted' },
      { type: 'date', key: 'servicesStartDate', label: 'Date comparable services begin', showIf: d => d.decision === 'adopted' },
      { type: 'date', key: 'nextEligibilityDate', label: 'Next eligibility determination', showIf: d => d.decision === 'adopted' },
      { type: 'date', key: 'nextAnnualReviewDate', label: 'Next annual review', showIf: d => d.decision === 'adopted' },
      { type: 'heading', label: 'IEP not adopted', showIf: d => d.decision === 'notAdopted' },
      { type: 'date', key: 'nonAdoptedIepDate', label: 'Previous IEP date', showIf: d => d.decision === 'notAdopted' },
      { type: 'text', key: 'nonAdoptedDistrict', label: 'Previous district', showIf: d => d.decision === 'notAdopted' },
      { type: 'date', key: 'iepMeetingDate', label: 'Scheduled IEP meeting date', showIf: d => d.decision === 'notAdopted' },
      { type: 'textarea', key: 'comparableServiceStatement', label: 'Comparable service delivery statement', showIf: d => d.decision === 'notAdopted' },
      { type: 'repeat', key: 'transferServices', label: 'Comparable special education and related services (up to 5)', itemLabel: 'Service', showIf: d => d.decision === 'notAdopted', fields: [
        { type: 'text', key: 'area', label: 'Area and/or related service' },
        { type: 'text', key: 'provider', label: 'Service provider' },
        { type: 'date', key: 'startDate', label: 'Start date' },
        { type: 'date', key: 'endDate', label: 'End date' },
        { type: 'number', key: 'directDay', label: 'Direct — minutes per day', min: 0, step: 1 },
        { type: 'number', key: 'directWeek', label: 'Direct — minutes per week', min: 0, step: 1 },
        { type: 'number', key: 'directMonth', label: 'Direct — minutes per month', min: 0, step: 1 },
        { type: 'number', key: 'indirectDay', label: 'Indirect — minutes per day', min: 0, step: 1 },
        { type: 'number', key: 'indirectWeek', label: 'Indirect — minutes per week', min: 0, step: 1 },
        { type: 'number', key: 'indirectMonth', label: 'Indirect — minutes per month', min: 0, step: 1 },
      ] },
      { type: 'note', label: 'The attached transfer form has five service rows. Enter no more than five services.', showIf: d => d.decision === 'notAdopted' },
      { type: 'note', label: 'Enter service frequencies in minutes. The hour totals below are calculated automatically.', showIf: d => d.decision === 'notAdopted' },
      { type: 'heading', label: 'Total amount of time (hours)', showIf: d => d.decision === 'notAdopted' },
      { type: 'calculated', key: 'totalDirectDay', label: 'Direct — hours per day (HPD)', showIf: d => d.decision === 'notAdopted' },
      { type: 'calculated', key: 'totalDirectWeek', label: 'Direct — hours per week (HPW)', showIf: d => d.decision === 'notAdopted' },
      { type: 'calculated', key: 'totalDirectMonth', label: 'Direct — hours per month (HPM)', showIf: d => d.decision === 'notAdopted' },
      { type: 'calculated', key: 'totalIndirectDay', label: 'Indirect — hours per day (HPD)', showIf: d => d.decision === 'notAdopted' },
      { type: 'calculated', key: 'totalIndirectWeek', label: 'Indirect — hours per week (HPW)', showIf: d => d.decision === 'notAdopted' },
      { type: 'calculated', key: 'totalIndirectMonth', label: 'Indirect — hours per month (HPM)', showIf: d => d.decision === 'notAdopted' },
      { type: 'textarea', key: 'annualGoals', label: 'Annual goals (or note that they are attached)', showIf: d => d.decision === 'notAdopted' },
      { type: 'date', key: 'teamNotifiedDate', label: 'IEP team notified on', showIf: d => d.decision === 'notAdopted' },
      { type: 'text', key: 'teamNotifiedBy', label: 'IEP team notified by', showIf: d => d.decision === 'notAdopted' },
      { type: 'heading', label: 'Procedural safeguards and signature', showIf: d => !!d.decision },
      { type: 'radio', key: 'safeguardsProvided', label: 'Procedural safeguards provided', showIf: d => !!d.decision, options: [
        { value: 'y', label: 'Yes' }, { value: 'n', label: 'No' },
      ] },
      { type: 'date', key: 'signatureDate', label: 'Parent/guardian signature date', showIf: d => !!d.decision },
    ],
  },
  pwn: {
    label: 'Prior Written Notice & Consent for Evaluation',
    fields: [
      { type: 'text', key: 'studentName', label: 'Legal name of student' },
      { type: 'text', key: 'sasid', label: 'State Student ID (SASID)' },
      { type: 'date', key: 'dob', label: 'Date of birth' },
      { type: 'date', key: 'formDate', label: 'Date' },
      { type: 'text', key: 'parentName', label: 'Parent/guardian name' },
      { type: 'radio', key: 'proposal', label: 'Proposal', options: [
        { value: 'evaluate', label: 'Evaluate for eligibility' }, { value: 'reevaluate', label: 'Reevaluate' },
      ] },
      { type: 'text', key: 'areasEvaluated', label: 'Areas to be evaluated' },
      { type: 'textarea', key: 'evaluationReason', label: 'Reason for evaluation or reevaluation' },
      { type: 'bool', key: 'noAdditionalData', label: 'No additional evaluation data are needed' },
      { type: 'textarea', key: 'noAdditionalDataReason', label: 'Reason no additional data are needed' },
      { type: 'textarea', key: 'procedures', label: 'Evaluation procedures, tests, records or reports' },
      { type: 'textarea', key: 'rejectedOptions', label: 'Other options considered and reasons rejected' },
      { type: 'textarea', key: 'otherFactors', label: 'Other factors considered' },
      { type: 'text', key: 'caseManager', label: 'Case manager name and title' },
      { type: 'text', key: 'caseManagerPhone', label: 'Case manager phone' },
      { type: 'radio', key: 'consentBasis', label: 'Consent request basis', options: [
        { value: 'initial', label: 'Initial evaluation' }, { value: 'reevaluation', label: 'Reevaluation' },
      ] },
      { type: 'radio', key: 'consentDecision', label: 'Parent/guardian response', options: [
        { value: 'consent', label: 'I give consent' }, { value: 'refuse', label: 'I refuse consent' },
        { value: 'noAdditionalData', label: 'I agree no additional data are needed' },
      ] },
      { type: 'date', key: 'parentSignatureDate', label: 'Parent/guardian signature date' },
      { type: 'bool', key: 'consentReceived', label: 'Date consent received by the district / AU' },
      { type: 'date', key: 'consentReceivedDate', label: 'Consent received date' },
      { type: 'bool', key: 'safeguardsCopyGiven', label: 'Procedural safeguards copy given for an initial evaluation' },
    ],
  },
  amendment: {
    label: 'IEP Amendment',
    fields: [
      { type: 'text', key: 'studentName', label: 'Legal name of student', required: true },
      { type: 'text', key: 'sasid', label: 'State Student ID (SASID)' },
      { type: 'date', key: 'dob', label: 'Date of birth' },
      { type: 'date', key: 'formDate', label: 'Date' },
      { type: 'date', key: 'amendmentDate', label: 'Amendment to IEP dated' },
      { type: 'textarea', key: 'currentIep', label: 'Current IEP summary' },
      { type: 'textarea', key: 'proposedChanges', label: 'Proposed changes' },
      { type: 'textarea', key: 'rationale', label: 'Rationale for changes, including records used' },
      { type: 'textarea', key: 'rejectedOptions', label: 'Other options considered and rationale for rejecting them' },
      { type: 'textarea', key: 'otherFactors', label: 'Other factors' },
      { type: 'bool', key: 'noMeetingAgreement', label: 'Agreement not to convene an amendment meeting' },
      { type: 'text', key: 'caseManagerName', label: 'Case manager name' },
      { type: 'text', key: 'caseManagerTitle', label: 'Case manager title' },
      { type: 'text', key: 'caseManagerPhone', label: 'Case manager phone' },
      { type: 'date', key: 'caseManagerDate', label: 'Case manager date' },
      { type: 'date', key: 'teamNotifiedDate', label: 'IEP team notified on' },
      { type: 'text', key: 'teamNotifiedBy', label: 'IEP team notified by' },
    ],
  },
};

export const RESOURCE_LINKS = [
  {
    label: 'Procedural Safeguards downloads',
    href: 'https://ed.cde.state.co.us/cdesped/iep#Procedural',
    description: 'Colorado Department of Education — Individualized Education Program (IEP)',
  },
  {
    label: 'IEP Process Procedural Guidance',
    href: 'https://resources.finalsite.net/images/v1775836345/xvcslc3kijgzmtj4jnmr/iep_proceduralguidance_0pdf.pdf',
    description: 'IEP procedural guidance PDF',
  },
];

const TRANSFER_TOTALS = [
  ['totalDirectDay', 'directDay', 'Direct minutes per day'],
  ['totalDirectWeek', 'directWeek', 'Direct minutes per week'],
  ['totalDirectMonth', 'directMonth', 'Direct minutes per month'],
  ['totalIndirectDay', 'indirectDay', 'Indirect minutes per day'],
  ['totalIndirectWeek', 'indirectWeek', 'Indirect minutes per week'],
  ['totalIndirectMonth', 'indirectMonth', 'Indirect minutes per month'],
];

export function calculateTransferTotals(data) {
  const values = Object.fromEntries(TRANSFER_TOTALS.map(([key]) => [key, '']));
  if (data.decision !== 'notAdopted') return { values, error: '' };
  for (const [totalKey, serviceKey, label] of TRANSFER_TOTALS) {
    let minutes = 0;
    let hasValue = false;
    for (const [index, service] of (data.transferServices || []).entries()) {
      const value = service[serviceKey];
      if (value === undefined || value === null || value === '') continue;
      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0) {
        return { values, error: `Service ${index + 1}: ${label} must be a non-negative number.` };
      }
      minutes += amount;
      hasValue = true;
    }
    values[totalKey] = hasValue ? String(Number((minutes / 60).toFixed(2))) : '';
  }
  return { values, error: '' };
}

export function defaultOtherDocumentData() {
  const formDate = new Date().toISOString().slice(0, 10);
  return {
    transfer: { transferServices: [], formDate },
    pwn: { formDate },
    amendment: { formDate },
  };
}

function elementRanges(xml, tagName) {
  const tags = /<\/?([A-Za-z_][\w:.-]*)(?:\s[^<>]*?)?\/?>/g;
  const open = [];
  const ranges = [];
  let match;
  while ((match = tags.exec(xml))) {
    if (match[1] !== tagName) continue;
    if (match[0].startsWith('</')) {
      const start = open.pop();
      if (start !== undefined) ranges.push({ start, end: tags.lastIndex });
    } else if (!match[0].endsWith('/>')) {
      open.push(match.index);
    }
  }
  return ranges.sort((a, b) => a.start - b.start || b.end - a.end);
}

function escapeXml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function controlReplacement(control, tag) {
  const contentMatch = control.match(/<w:sdtContent\b[^>]*>([\s\S]*?)<\/w:sdtContent>/);
  if (!contentMatch) throw new Error('An attached Word template has a content control without content.');
  if (tag === null) return contentMatch[1];
  const value = `{${tag}}`;
  let inserted = false;
  let content = contentMatch[1].replace(/(<w:t\b[^>]*>)[\s\S]*?<\/w:t>/g, (element, start) => {
    if (inserted) return `${start}</w:t>`;
    inserted = true;
    return `${start}${value}</w:t>`;
  });
  if (!inserted) {
    const textTag = `<w:r><w:t xml:space="preserve">${value}</w:t></w:r>`;
    content = content.replace(/<\/w:p>/, `${textTag}</w:p>`);
    if (content === contentMatch[1]) throw new Error(`Could not insert the ${tag} field into its Word template.`);
  }
  return content;
}

function replaceStudentHeader(zip) {
  const header = zip.file('word/header1.xml');
  if (!header) throw new Error('The supplemental document is missing its student information header.');
  zip.file('word/header1.xml', replaceContentControls(
    header.asText(), ['studentName', 'sasid', 'dob', 'formDate'], 4,
  ));
}

function replaceAmendmentHeader(zip) {
  const file = zip.file('word/header1.xml');
  if (!file) throw new Error('The amendment template is missing its student information header.');
  let xml = file.asText();
  const rows = elementRanges(xml, 'w:tr');
  if (rows.length !== 2) throw new Error('The amendment student header has changed and could not be filled.');
  let valueRow = xml.slice(rows[0].start, rows[0].end);
  const labelRow = xml.slice(rows[1].start, rows[1].end);
  const valueCells = elementRanges(valueRow, 'w:tc');
  const labelCells = elementRanges(labelRow, 'w:tc');
  if (valueCells.length !== 8 || labelCells.length !== 7) {
    throw new Error('The amendment student header fields have changed and could not be matched.');
  }
  const positions = [1, 3, 5, 7];
  const labelPositions = [1, 2, 4, 6];
  const expectedLabels = ['Legal Name of Student', 'DOB', 'State Student ID (SASID)', 'Date'];
  const actualLabels = labelPositions.map(index => labelRow.slice(labelCells[index].start, labelCells[index].end)
    .replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim());
  if (expectedLabels.some((label, index) => !actualLabels[index].includes(label))) {
    throw new Error('The amendment student header fields have changed and could not be matched.');
  }
  const tags = ['studentName', 'dob', 'sasid', 'formDate'];
  for (let index = positions.length - 1; index >= 0; index--) {
    const cellIndex = positions[index];
    const cell = valueRow.slice(valueCells[cellIndex].start, valueCells[cellIndex].end);
    const paragraph = elementRanges(cell, 'w:p')[0];
    if (!paragraph) throw new Error('The amendment student header has an empty field without a paragraph.');
    const paragraphXml = cell.slice(paragraph.start, paragraph.end);
    const openingTag = paragraphXml.match(/^<w:p\b[^>]*>/)?.[0];
    if (!openingTag) throw new Error('The amendment student header field could not be filled.');
    const properties = paragraphXml.match(/<w:pPr\b[\s\S]*?<\/w:pPr>/)?.[0] || '';
    const replacement = `${openingTag}${properties}<w:r><w:t>{${tags[index]}}</w:t></w:r></w:p>`;
    const updatedCell = cell.slice(0, paragraph.start) + replacement + cell.slice(paragraph.end);
    valueRow = valueRow.slice(0, valueCells[cellIndex].start)
      + updatedCell + valueRow.slice(valueCells[cellIndex].end);
  }
  xml = xml.slice(0, rows[0].start) + valueRow + xml.slice(rows[0].end);
  zip.file('word/header1.xml', xml);
}

const TRANSFER_DATE_TAG = /^(?:dob|formDate|adoptedIepDate|servicesStartDate|nextEligibilityDate|nextAnnualReviewDate|nonAdoptedIepDate|iepMeetingDate|teamNotifiedDate|signatureDate|transferService\d+_(?:startDate|endDate))$/;

function blackPlaceholderRuns(xml, smallTransferDates = false) {
  const normalizeProperties = (properties, attributes = '') => {
    const body = properties.replace(/<w:(?:color|highlight|shd)\b[^>]*(?:\/>|>[\s\S]*?<\/w:(?:color|highlight|shd)>)/g, '');
    return `<w:rPr${attributes}><w:color w:val="000000"/><w:highlight w:val="none"/>${body}</w:rPr>`;
  };
  return xml.replace(/<w:r\b[^>]*>[\s\S]*?<\/w:r>/g, run => {
    if (!/\{[^{}]+\}/.test(run)) return run;
    const hasDate = smallTransferDates && [...run.matchAll(/\{([^{}]+)\}/g)]
      .some(([, key]) => TRANSFER_DATE_TAG.test(key));
    const formatDate = properties => {
      if (!hasDate) return normalizeProperties(properties);
      const body = properties.replace(/<w:(?:color|highlight|shd|sz|szCs|rFonts)\b[^>]*(?:\/>|>[\s\S]*?<\/w:(?:color|highlight|shd|sz|szCs|rFonts)>)/g, '');
      return `<w:rPr><w:rFonts w:ascii="Arial Narrow" w:hAnsi="Arial Narrow"/><w:color w:val="000000"/><w:highlight w:val="none"/><w:sz w:val="14"/><w:szCs w:val="14"/>${body}</w:rPr>`;
    };
    const properties = run.match(/<w:rPr\b([^>]*)>([\s\S]*?)<\/w:rPr>/);
    if (properties) {
      return run.replace(properties[0], formatDate(properties[2]).replace('<w:rPr>', `<w:rPr${properties[1]}>`));
    }
    const emptyProperties = run.match(/<w:rPr\b([^>]*)\/>/);
    if (emptyProperties) {
      return run.replace(emptyProperties[0], formatDate('').replace('<w:rPr>', `<w:rPr${emptyProperties[1]}>`));
    }
    return run.replace(/(<w:r\b[^>]*>)/, `$1${formatDate('')}`);
  });
}

function replaceContentControls(xml, mappings, expectedCount) {
  const ranges = elementRanges(xml, 'w:sdt');
  if (ranges.length !== expectedCount) throw new Error('The attached Word template has changed; its fields could not be matched.');
  for (let index = ranges.length - 1; index >= 0; index--) {
    const range = ranges[index];
    const control = xml.slice(range.start, range.end);
    const tag = mappings[index] ?? null;
    const replacement = controlReplacement(control, tag);
    const delta = replacement.length - (range.end - range.start);
    xml = xml.slice(0, range.start) + replacement + xml.slice(range.end);
    for (let outer = 0; outer < index; outer++) {
      if (ranges[outer].end >= range.end) ranges[outer].end += delta;
    }
  }
  return xml;
}

function checkbox(value) {
  return value ? '☒' : '☐';
}

function date(value) {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[2]}/${match[3]}/${match[1]}` : value;
}

function transferMappings() {
  const mappings = Array(76).fill(null);
  Object.assign(mappings, {
    1: 'transferAdopted',
    2: 'adoptedIepDate',
    3: 'adoptedDistrict',
    4: 'servicesStartDate',
    5: 'nextEligibilityDate',
    6: 'nextAnnualReviewDate',
    7: 'transferNotAdopted',
    8: 'nonAdoptedIepDate',
    9: 'nonAdoptedDistrict',
    10: 'iepMeetingDate',
    12: 'comparableServiceStatement',
  });
  const serviceKeys = ['area', 'provider', 'startDate', 'endDate', 'directDay', 'directWeek', 'directMonth',
    'indirectDay', 'indirectWeek', 'indirectMonth'];
  for (let service = 0; service < 5; service++) {
    for (let field = 0; field < serviceKeys.length; field++) mappings[13 + service * 10 + field] = `transferService${service}_${serviceKeys[field]}`;
  }
  ['totalDirectDay', 'totalDirectWeek', 'totalDirectMonth', 'totalIndirectDay', 'totalIndirectWeek', 'totalIndirectMonth']
    .forEach((key, index) => { mappings[63 + index] = key; });
  mappings[69] = 'annualGoals';
  mappings[70] = 'teamNotifiedDate';
  mappings[71] = 'teamNotifiedBy';
  mappings[73] = 'safeguardsYes';
  mappings[74] = 'safeguardsNo';
  mappings[75] = 'signatureDate';
  return mappings;
}

const PWN_MAPPINGS = [
  null, 'parentName', 'proposalEvaluate', 'proposalReevaluate', 'areasEvaluated', 'evaluationReason',
  'noAdditionalData', 'noAdditionalDataReason', 'procedures', 'rejectedOptions', 'otherFactors', 'caseManager',
  'caseManagerPhone', 'consentInitial', 'consentReevaluation', 'consentYes', 'consentRefused',
  'consentNoAdditionalData', 'parentSignatureDate', null, 'consentReceived', 'consentReceivedDate',
  'safeguardsCopyGiven',
];

function templateValues(kind, data) {
  if (kind === 'pwn') {
    return {
      ...data,
      dob: date(data.dob),
      formDate: date(data.formDate),
      proposalEvaluate: checkbox(data.proposal === 'evaluate'),
      proposalReevaluate: checkbox(data.proposal === 'reevaluate'),
      noAdditionalData: checkbox(data.noAdditionalData),
      consentInitial: checkbox(data.consentBasis === 'initial'),
      consentReevaluation: checkbox(data.consentBasis === 'reevaluation'),
      consentYes: checkbox(data.consentDecision === 'consent'),
      consentRefused: checkbox(data.consentDecision === 'refuse'),
      consentNoAdditionalData: checkbox(data.consentDecision === 'noAdditionalData'),
      parentSignatureDate: date(data.parentSignatureDate),
      consentReceived: checkbox(data.consentReceived),
      consentReceivedDate: date(data.consentReceivedDate),
      safeguardsCopyGiven: checkbox(data.safeguardsCopyGiven),
    };
  }
  if (kind === 'transfer') {
    const adopted = data.decision === 'adopted';
    const notAdopted = data.decision === 'notAdopted';
    const calculated = calculateTransferTotals(data);
    if (calculated.error) throw new Error(calculated.error);
    const values = {
      ...data,
      dob: date(data.dob),
      formDate: date(data.formDate),
      transferAdopted: checkbox(adopted),
      transferNotAdopted: checkbox(notAdopted),
      adoptedIepDate: adopted ? date(data.adoptedIepDate) : '',
      adoptedDistrict: adopted ? data.adoptedDistrict || '' : '',
      servicesStartDate: adopted ? date(data.servicesStartDate) : '',
      nextEligibilityDate: adopted ? date(data.nextEligibilityDate) : '',
      nextAnnualReviewDate: adopted ? date(data.nextAnnualReviewDate) : '',
      nonAdoptedIepDate: notAdopted ? date(data.nonAdoptedIepDate) : '',
      nonAdoptedDistrict: notAdopted ? data.nonAdoptedDistrict || '' : '',
      iepMeetingDate: notAdopted ? date(data.iepMeetingDate) : '',
      comparableServiceStatement: notAdopted ? data.comparableServiceStatement || '' : '',
      ...calculated.values,
      annualGoals: notAdopted ? data.annualGoals || '' : '',
      teamNotifiedDate: notAdopted ? date(data.teamNotifiedDate) : '',
      teamNotifiedBy: notAdopted ? data.teamNotifiedBy || '' : '',
    };
    (notAdopted ? data.transferServices || [] : []).slice(0, 5).forEach((service, index) => {
      for (const key of ['area', 'provider', 'directDay', 'directWeek', 'directMonth', 'indirectDay', 'indirectWeek', 'indirectMonth']) {
        values[`transferService${index}_${key}`] = service[key] ?? '';
      }
      values[`transferService${index}_startDate`] = date(service.startDate);
      values[`transferService${index}_endDate`] = date(service.endDate);
    });
    values.signatureDate = date(data.signatureDate);
    const safeguarded = data.safeguardsProvided === 'y';
    values.safeguardsYes = checkbox(safeguarded);
    values.safeguardsNo = checkbox(data.safeguardsProvided === 'n');
    return values;
  }
  return {
    ...data,
    dob: date(data.dob),
    formDate: date(data.formDate),
    noMeetingAgreement: checkbox(data.noMeetingAgreement),
    amendmentDate: date(data.amendmentDate),
    caseManagerDate: date(data.caseManagerDate),
    teamNotifiedDate: date(data.teamNotifiedDate),
  };
}

function amendmentTemplate(zip) {
  const file = zip.file('word/document.xml');
  if (!file) throw new Error('The amendment template is missing its document body.');
  let xml = file.asText();
  const replaceText = (oldText, newText) => {
    const paragraphs = elementRanges(xml, 'w:p');
    let replaced = false;
    for (const range of paragraphs) {
      if (replaced) break;
      const paragraph = xml.slice(range.start, range.end);
      const texts = [...paragraph.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)];
      const fullText = texts.map(match => match[1]
        .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')).join('');
      if (!fullText.includes(oldText)) continue;
      let first = true;
      const replacement = paragraph.replace(/(<w:t\b[^>]*>)[\s\S]*?<\/w:t>/g, (element, start) => {
        if (!first) return `${start}</w:t>`;
        first = false;
        const remaining = fullText.replace(oldText, newText);
        return `${start}${escapeXml(remaining)}</w:t>`;
      });
      xml = xml.slice(0, range.start) + replacement + xml.slice(range.end);
      replaced = true;
    }
    if (!replaced) throw new Error(`The amendment template is missing “${oldText}”.`);
  };
  const insertInNextBlankParagraph = (heading, tag) => {
    const paragraphs = elementRanges(xml, 'w:p');
    const texts = paragraphs.map(range => xml.slice(range.start, range.end)
      .replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim());
    const headingIndex = texts.findIndex(text => text.includes(heading));
    if (headingIndex < 0) throw new Error(`The amendment template is missing “${heading}”.`);
    let blank = headingIndex + 1;
    while (blank < texts.length && texts[blank]) blank++;
    const range = paragraphs[blank];
    if (!range) throw new Error(`The amendment template has no response area after “${heading}”.`);
    const part = xml.slice(range.start, range.end);
    const properties = part.match(/<w:pPr\b[\s\S]*?<\/w:pPr>/)?.[0] || '';
    const replacement = `<w:p>${properties}<w:r><w:t xml:space="preserve">{${tag}}</w:t></w:r></w:p>`;
    xml = xml.slice(0, range.start) + replacement + xml.slice(range.end);
  };
  const insertImmediatelyAfter = (heading, tag) => {
    const paragraphs = elementRanges(xml, 'w:p');
    const index = paragraphs.findIndex(range => xml.slice(range.start, range.end)
      .replace(/<[^>]+>/g, '').includes(heading));
    if (index < 0) throw new Error(`The amendment template is missing “${heading}”.`);
    const range = paragraphs[index];
    const replacement = `<w:p><w:r><w:t xml:space="preserve">{${tag}}</w:t></w:r></w:p>`;
    xml = xml.slice(0, range.end) + replacement + xml.slice(range.end);
  };
  const fillCaseManagerLine = () => {
    const paragraphs = elementRanges(xml, 'w:p');
    const headingIndex = paragraphs.findIndex(range => xml.slice(range.start, range.end)
      .replace(/<[^>]+>/g, '').includes('Case Manager:'));
    const lineRange = paragraphs[headingIndex + 1];
    const labelsRange = paragraphs[headingIndex + 2];
    if (headingIndex < 0 || !lineRange || !labelsRange) throw new Error('The amendment template is missing its case manager line.');
    const labels = xml.slice(labelsRange.start, labelsRange.end).replace(/<[^>]+>/g, '');
    if (!['Name', 'Title', 'Phone', 'Date'].every(label => labels.includes(label))) {
      throw new Error('The amendment case manager labels have changed and could not be matched.');
    }
    const fields = [
      ['caseManagerName', 'Name'],
      ['caseManagerTitle', 'Title'],
      ['caseManagerPhone', 'Phone'],
      ['caseManagerDate', 'Date'],
    ];
    const cells = (row, label) => fields.map(([key, title]) => {
      const width = 2500;
      const borders = row === 'values'
        ? '<w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="nil"/></w:tcBorders>'
        : '';
      const content = label ? title : `{${key}}`;
      const size = label ? 14 : 16;
      return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${borders}<w:vAlign w:val="bottom"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial Narrow" w:hAnsi="Arial Narrow"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${content}</w:t></w:r></w:p></w:tc>`;
    }).join('');
    const table = `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="20" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="2500"/><w:gridCol w:w="2500"/><w:gridCol w:w="2500"/><w:gridCol w:w="2500"/></w:tblGrid><w:tr>${cells('values', false)}</w:tr><w:tr>${cells('labels', true)}</w:tr></w:tbl>`;
    xml = xml.slice(0, lineRange.start) + table + xml.slice(labelsRange.end);
  };
  const fillTeamNotificationLine = () => {
    const paragraphs = elementRanges(xml, 'w:p');
    const range = paragraphs.find(item => {
      const text = xml.slice(item.start, item.end).replace(/<[^>]+>/g, '');
      return text.includes('300.324(a)(4)(ii)') && text.includes('Date') && text.includes('Name');
    });
    if (!range) throw new Error('The amendment template is missing its team notification line.');
    const paragraph = xml.slice(range.start, range.end);
    const labels = paragraph.replace(/<[^>]+>/g, '');
    if (!labels.includes('Date') || !labels.includes('Name')) {
      throw new Error('The amendment team notification fields have changed and could not be matched.');
    }
    const fields = [['teamNotifiedDate', 'Date'], ['teamNotifiedBy', 'Name']];
    const cells = (isLabelRow) => fields.map(([key, label]) => {
      const border = isLabelRow ? '' : '<w:tcBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="nil"/></w:tcBorders>';
      const value = isLabelRow ? label : `{${key}}`;
      const size = isLabelRow ? 16 : 18;
      return `<w:tc><w:tcPr><w:tcW w:w="5544" w:type="dxa"/>${border}<w:vAlign w:val="bottom"/></w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial Narrow" w:hAnsi="Arial Narrow"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/></w:rPr><w:t xml:space="preserve">${value}</w:t></w:r></w:p></w:tc>`;
    }).join('');
    const table = `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="20" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar><w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="5544"/><w:gridCol w:w="5544"/></w:tblGrid><w:tr>${cells(false)}</w:tr><w:tr>${cells(true)}</w:tr></w:tbl><w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>`;
    xml = xml.slice(0, range.start) + table + xml.slice(range.end);
  };

  replaceText('Amendment to IEP Dated: __________', 'Amendment to IEP Dated: {amendmentDate}');
  insertInNextBlankParagraph('Current IEP:', 'currentIep');
  insertImmediatelyAfter('Proposed Changes', 'proposedChanges');
  insertInNextBlankParagraph('Include evaluation procedures, tests, records or reports used as the basis for the changes.', 'rationale');
  insertInNextBlankParagraph('Other options considered and rationale for rejecting those options:', 'rejectedOptions');
  insertInNextBlankParagraph('Other factors:', 'otherFactors');
  fillCaseManagerLine();
  replaceText('We agree not to convene an IEP Team meeting in order to make the changes proposed above to the student’s IEP.',
    '{noMeetingAgreement} We agree not to convene an IEP Team meeting in order to make the changes proposed above to the student’s IEP.');
  replaceText('IEP Team notified on _______________ by ________________________________.',
    'IEP Team notified (300.324(a)(4)(ii)):');
  fillTeamNotificationLine();
  zip.file('word/document.xml', xml);
}

export function renderOtherDocument(kind, templateArrayBuffer, data) {
  const zip = new PizZip(templateArrayBuffer);
  if (kind === 'transfer') {
    const file = zip.file('word/document.xml');
    if (!file) throw new Error('The transfer template is missing its document body.');
    const mappings = transferMappings();
    zip.file('word/document.xml', replaceContentControls(file.asText(), mappings, 76));
    replaceStudentHeader(zip);
    if (data.decision === 'notAdopted' && (data.transferServices || []).length > 5) {
      throw new Error('The transfer form supports up to five services.');
    }
  } else if (kind === 'pwn') {
    const file = zip.file('word/document.xml');
    if (!file) throw new Error('The PWN template is missing its document body.');
    zip.file('word/document.xml', replaceContentControls(file.asText(), PWN_MAPPINGS, 23));
    replaceStudentHeader(zip);
  } else if (kind === 'amendment') {
    amendmentTemplate(zip);
    replaceAmendmentHeader(zip);
  } else {
    throw new Error('Choose a supported document type.');
  }
  for (const name of Object.keys(zip.files).filter(path => /^word\/(?:document|header\d+|footer\d+)\.xml$/.test(path))) {
    const file = zip.file(name);
    zip.file(name, blackPlaceholderRuns(file.asText(), kind === 'transfer'));
  }
  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true, nullGetter: () => '' });
  doc.render(templateValues(kind, data));
  return doc.getZip().generate({
    type: typeof window === 'undefined' ? 'nodebuffer' : 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    compression: 'DEFLATE',
  });
}

export function otherDocumentFileName(kind, data) {
  const name = (data.studentName || data.parentName || 'Student')
    .replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_');
  const datePart = data.formDate || data.meetingDate || data.amendmentDate || new Date().toISOString().slice(0, 10);
  const labels = { transfer: 'Transfer_Student', pwn: 'Prior_Written_Notice_Consent', amendment: 'IEP_Amendment' };
  return `${labels[kind]}_${name}_${datePart}.docx`;
}

export function otherDocumentBlankFileName(kind) {
  const labels = {
    transfer: 'Transfer_Student_From_Within_State_Blank',
    pwn: 'Prior_Written_Notice_Consent_Blank',
    amendment: 'IEP_Amendment_Blank',
  };
  if (!labels[kind]) throw new Error('Choose a supported document type.');
  return `${labels[kind]}.docx`;
}

