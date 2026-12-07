import assert from 'node:assert/strict';
import fs from 'node:fs';
import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import {
  calculateTransferTotals, OTHER_DOCUMENT_TYPES, otherDocumentBlankFileName, otherDocumentFileName,
  renderOtherDocument,
} from '../src/otherDocuments.js';

const templates = {
  transfer: fs.readFileSync('src/assets/Transfer_Student_From_Within_State.docx'),
  pwn: fs.readFileSync('src/assets/PWN_Consent_Template.docx'),
  amendment: fs.readFileSync('src/assets/IEP_Amendment_Template.docx'),
};

function documentXml(kind, data) {
  const output = renderOtherDocument(kind, templates[kind], data);
  const zip = new PizZip(output);
  const xml = zip.file('word/document.xml').asText();
  assert.doesNotThrow(() => new Docxtemplater(zip, { nullGetter: () => '' }));
  assert.doesNotMatch(xml, /\{[A-Za-z][^{}]*\}/);
  return xml;
}

function textContent(xml) {
  return [...xml.matchAll(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g)]
    .map(match => match[1]).join(' ')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

const transferData = {
  studentName: 'Jordan Sample',
  sasid: '1234567890',
  dob: '2012-03-14',
  formDate: '2025-01-01',
  decision: 'adopted',
  adoptedIepDate: '2025-01-02',
  adoptedDistrict: 'North District',
  servicesStartDate: '2025-01-03',
  nextEligibilityDate: '2026-01-04',
  nextAnnualReviewDate: '2026-01-05',
  nonAdoptedIepDate: '2025-01-06',
  nonAdoptedDistrict: 'South District',
  iepMeetingDate: '2025-01-07',
  comparableServiceStatement: 'Comparable support.',
  transferServices: [{
    area: 'Reading', provider: 'Teacher', startDate: '2025-02-03', endDate: '2025-12-01',
    directDay: '30', directWeek: '150', directMonth: '600',
    indirectDay: '10', indirectWeek: '50', indirectMonth: '200',
  }],
  totalDirectDay: '1', totalDirectWeek: '5', totalDirectMonth: '20',
  totalIndirectDay: '1', totalIndirectWeek: '2', totalIndirectMonth: '8',
  annualGoals: 'Read 20 words.',
  teamNotifiedDate: '2025-01-08', teamNotifiedBy: 'M. Case Manager',
  safeguardsProvided: 'y', signatureDate: '2025-01-09',
};
const transferFields = OTHER_DOCUMENT_TYPES.transfer.fields;
const adoptedFormFields = transferFields.filter(field => !field.showIf || field.showIf({ decision: 'adopted' }));
const notAdoptedFormFields = transferFields.filter(field => !field.showIf || field.showIf({ decision: 'notAdopted' }));
assert.ok(adoptedFormFields.some(field => field.key === 'adoptedIepDate'));
assert.ok(!adoptedFormFields.some(field => field.key === 'nonAdoptedIepDate' || field.key === 'transferServices'));
assert.ok(notAdoptedFormFields.some(field => field.key === 'nonAdoptedIepDate'));
assert.ok(!notAdoptedFormFields.some(field => field.key === 'adoptedIepDate'));
const adoptedXml = documentXml('transfer', { ...transferData, decision: 'adopted' });
const adoptedText = textContent(adoptedXml);
for (const value of ['☒', '☐', '01/02/2025', 'North District', '01/03/2025',
  '01/04/2026', '01/05/2026', '01/09/2025']) {
  assert.ok(adoptedText.includes(value), `Adopted transfer output should include ${value}`);
}
for (const value of ['South District', 'Comparable support.', 'Reading', 'Read 20 words.', '01/08/2025']) {
  assert.ok(!adoptedText.includes(value), `Adopted transfer output should omit ${value}`);
}
const adoptedZip = new PizZip(renderOtherDocument('transfer', templates.transfer, {
  ...transferData, decision: 'adopted',
}));
const headerXml = adoptedZip.file('word/header1.xml').asText();
const headerText = textContent(headerXml);
for (const value of ['Jordan Sample', '1234567890', '03/14/2012', '01/01/2025']) {
  assert.ok(headerText.includes(value), `Transfer header should include ${value}`);
}
assert.doesNotMatch(headerXml, /<w:sdt\b/);
const headerStudentRun = [...headerXml.matchAll(/<w:r\b[\s\S]*?<\/w:r>/g)]
  .map(match => match[0]).find(run => run.includes('Jordan Sample'));
assert.match(headerStudentRun, /<w:color w:val="000000"\/>/);
assert.match(headerStudentRun, /<w:highlight w:val="none"\/>/);
const blackDateRun = [...adoptedXml.matchAll(/<w:r\b[\s\S]*?<\/w:r>/g)]
  .map(match => match[0]).find(run => run.includes('01/02/2025'));
assert.ok(blackDateRun);
assert.match(blackDateRun, /<w:color w:val="000000"\/>/);
assert.match(blackDateRun, /<w:highlight w:val="none"\/>/);
assert.match(blackDateRun, /<w:sz w:val="14"\/>/);

const notAdoptedXml = documentXml('transfer', { ...transferData, decision: 'notAdopted' });
const notAdoptedText = textContent(notAdoptedXml);
for (const value of ['☒', '☐', '01/06/2025', 'South District', '01/07/2025',
  'Comparable support.', 'Reading', '150', '0.5', '2.5', '10', '0.17',
  '0.83', '3.33', 'Read 20 words.', '01/08/2025', 'M. Case Manager', '01/09/2025']) {
  assert.ok(notAdoptedText.includes(value), `Not-adopted transfer output should include ${value}`);
}
for (const value of ['North District', '01/02/2025', '01/03/2025', '01/04/2026', '01/05/2026']) {
  assert.ok(!notAdoptedText.includes(value), `Not-adopted transfer output should omit ${value}`);
}
assert.deepEqual(calculateTransferTotals({ decision: 'notAdopted', transferServices: transferData.transferServices }).values, {
  totalDirectDay: '0.5', totalDirectWeek: '2.5', totalDirectMonth: '10',
  totalIndirectDay: '0.17', totalIndirectWeek: '0.83', totalIndirectMonth: '3.33',
});
assert.match(calculateTransferTotals({
  decision: 'notAdopted', transferServices: [{ directDay: 'invalid' }],
}).error, /must be a non-negative number/);
assert.throws(() => renderOtherDocument('transfer', templates.transfer, {
  decision: 'notAdopted',
  transferServices: Array.from({ length: 6 }, () => ({})),
}), /up to five services/);

const pwnData = {
  studentName: 'Jordan Sample', sasid: '1234567890', dob: '2012-03-14', formDate: '2025-01-01',
  parentName: 'Pat Sample', proposal: 'evaluate', areasEvaluated: 'Reading',
  evaluationReason: 'Review data.', noAdditionalData: true,
  noAdditionalDataReason: 'Sufficient data.', procedures: 'Tests.',
  rejectedOptions: 'Option X.', otherFactors: 'Family input.',
  caseManager: 'M. Manager', caseManagerPhone: '303-555-0101',
  consentBasis: 'initial', consentDecision: 'consent',
  parentSignatureDate: '2025-01-10', consentReceived: true,
  consentReceivedDate: '2025-01-11', safeguardsCopyGiven: true,
};
const pwnText = textContent(documentXml('pwn', pwnData));
for (const value of ['Pat Sample', '☒', '☐', 'Reading', 'Review data.',
  'Sufficient data.', 'Tests.', 'Option X.', 'Family input.',
  'M. Manager', '303-555-0101', '01/10/2025', '01/11/2025']) {
  assert.ok(pwnText.includes(value), `PWN output should include ${value}`);
}
const pwnZip = new PizZip(renderOtherDocument('pwn', templates.pwn, pwnData));
const pwnHeader = textContent(pwnZip.file('word/header1.xml').asText());
for (const value of ['Jordan Sample', '1234567890', '03/14/2012', '01/01/2025']) {
  assert.ok(pwnHeader.includes(value), `PWN header should include ${value}`);
}

const amendmentData = {
  studentName: 'Jordan Sample', sasid: '1234567890', dob: '2012-03-14', formDate: '2025-01-01',
  amendmentDate: '2025-01-12', currentIep: 'Current summary.',
  proposedChanges: 'Change goals.', rationale: 'Data support change.',
  rejectedOptions: 'No other options.', otherFactors: 'Family input.',
  noMeetingAgreement: true,
  caseManagerName: 'M. Manager', caseManagerTitle: 'Special Education Teacher',
  caseManagerPhone: '303-555-0101', caseManagerDate: '2025-01-12',
  teamNotifiedDate: '2025-01-13', teamNotifiedBy: 'M. Manager',
};
const amendmentZip = new PizZip(renderOtherDocument('amendment', templates.amendment, amendmentData));
const amendmentXml = amendmentZip.file('word/document.xml').asText();
const amendmentText = textContent(amendmentXml);
for (const value of ['01/12/2025', 'Current summary.', 'Change goals.',
  'Data support change.', 'No other options.', 'Family input.',
  'M. Manager', 'Special Education Teacher', '303-555-0101', '01/13/2025', '☒']) {
  assert.ok(amendmentText.includes(value), `Amendment output should include ${value}`);
}
const amendmentHeader = textContent(amendmentZip.file('word/header1.xml').asText());
for (const value of ['Jordan Sample', '1234567890', '03/14/2012', '01/01/2025']) {
  assert.ok(amendmentHeader.includes(value), `Amendment header should include ${value}`);
}
const paragraphs = [...amendmentXml.matchAll(/<w:p\b[\s\S]*?<\/w:p>/g)]
  .map(match => textContent(match[0]).trim()).filter(Boolean);
const proposedHeading = paragraphs.indexOf('Proposed Changes');
assert.equal(paragraphs[proposedHeading + 1], 'Change goals.');
const caseManagerHeading = paragraphs.findIndex(paragraph => paragraph.includes('Case Manager:'));
assert.deepEqual(paragraphs.slice(caseManagerHeading + 1, caseManagerHeading + 5), [
  'M. Manager', 'Special Education Teacher', '303-555-0101', '01/12/2025',
]);
const teamNotificationHeading = paragraphs.indexOf('IEP Team notified (300.324(a)(4)(ii)):');
assert.deepEqual(paragraphs.slice(teamNotificationHeading + 1, teamNotificationHeading + 5), [
  '01/13/2025', 'M. Manager', 'Date', 'Name',
]);
assert.equal(otherDocumentFileName('amendment', { studentName: 'Jordan Sample' }),
  `IEP_Amendment_Jordan_Sample_${new Date().toISOString().slice(0, 10)}.docx`);
assert.equal(otherDocumentBlankFileName('transfer'), 'Transfer_Student_From_Within_State_Blank.docx');
assert.equal(otherDocumentBlankFileName('pwn'), 'Prior_Written_Notice_Consent_Blank.docx');
assert.equal(otherDocumentBlankFileName('amendment'), 'IEP_Amendment_Blank.docx');
console.log('other document templates ok');
