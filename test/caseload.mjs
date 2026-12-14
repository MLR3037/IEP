import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
try {
  const { loadSharePointCaseload, iepFromStudent } = await server.ssrLoadModule('/src/caseload/source.js');
  const { CASELOAD } = await server.ssrLoadModule('/src/caseload/config.js');
  const { sp } = await server.ssrLoadModule('/src/storage/sharepointStore.js');
  let account = { username: 'clinician@example.test', name: 'Demo Clinician' };
  Object.defineProperty(sp, 'account', { get: () => account });

  const rows = [
    { id: '1', fields: { Title: 'Fictional One', Services: 'School Services', Teacher: 'Demo Teacher', MHProvider: 'Demo Clinician' } },
    { id: '2', fields: { Title: 'Fictional Two', Services: 'School Services', Teacher: 'Demo Clinician', MHProviderLookupValue: ' demo clinician ' } },
    { id: '3', fields: { Title: 'Fictional Three', Services: 'School Services', Teacher: 'Demo Teacher', MHProvider: 'Other Clinician' } },
    { id: '4', fields: { Title: 'Fictional Four', Services: 'Other Services', Teacher: 'Other Teacher', MHProvider: 'Demo Clinician' } },
    { id: '5', fields: { Title: 'Fictional Five', Services: 'School Services' } },
    { id: '6', fields: { Title: 'Fictional Six', Services: 'School Services', Teacher: 'Other Teacher', MHProvider: { displayName: 'Demo Clinician' } } },
  ];
  sp.graph = async path => {
    if (path === `/sites/${CASELOAD.site}`) return { id: 'site-id' };
    if (path.endsWith('?$select=id')) return { id: 'list-id' };
    if (path.includes('/columns?')) {
      return { value: Object.values(CASELOAD.columns).filter(Boolean).map(name => ({ name, displayName: name })) };
    }
    if (path.includes('/items?$expand=fields(')) {
      assert.match(path, /MHProvider/);
      return { value: rows.slice(0, 3), '@odata.nextLink': 'next-page' };
    }
    if (path === 'next-page') return { value: rows.slice(3) };
    throw new Error(`Unexpected Graph request: ${path}`);
  };

  const clinician = await loadSharePointCaseload();
  assert.deepEqual(clinician.mine.map(row => row.id), ['1', '2', '6']);
  assert.deepEqual(clinician.all.map(row => row.id), ['1', '2', '6']);
  assert.equal(iepFromStudent(clinician.mine[0]).cmName, 'Demo Teacher');

  account = { username: 'teacher@example.test', name: 'Demo Teacher' };
  assert.deepEqual((await loadSharePointCaseload()).mine.map(row => row.id), ['1', '3']);

  account = { username: 'unnamed@example.test', name: '' };
  assert.deepEqual((await loadSharePointCaseload()).mine, []);

  account = { username: CASELOAD.allAccessEmails[0], name: 'Demo Clinician' };
  const admin = await loadSharePointCaseload();
  assert.deepEqual(admin.mine.map(row => row.id), ['1', '2', '6']);
  assert.deepEqual(admin.all.map(row => row.id), ['1', '2', '3', '5', '6']);
  console.log('caseload tests ok');
} finally {
  await server.close();
}
