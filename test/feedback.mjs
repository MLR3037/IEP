import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { FEEDBACK_MAX_FILE_SIZE, submitFeedback } from '../src/feedback.js';

if (!globalThis.crypto) globalThis.crypto = webcrypto;
const calls = [];
let failSecond = true;
const sp = {
  siteId: 'site-id',
  async driveByName(name) {
    assert.equal(name, 'IEP Feedback Attachments');
    return 'drive-id';
  },
  async graph(path, options = {}) {
    calls.push({ path, ...options });
    if (path.includes('/lists?')) return { value: [{ id: 'list-id', displayName: 'IEP Feedback' }] };
    if (path.endsWith('/lists/list-id/items')) return { id: '42' };
    if (path.endsWith('/root/children')) return { id: 'folder-id' };
    if (path.includes('2-second.png') && failSecond) {
      failSecond = false;
      throw new Error('upload interrupted');
    }
    if (path.endsWith(':/content')) return { webUrl: `https://example.test/${calls.length}` };
    if (path.endsWith('/fields')) return {};
    throw new Error(`Unexpected request: ${path}`);
  },
};
const input = {
  topic: 'Bug report', details: '  A fictional request  ',
  files: [{ name: 'first.png', size: 2, type: 'image/png' }, { name: 'second.png', size: 2, type: 'image/png' }],
};
let progress = null;
await assert.rejects(submitFeedback(sp, input, progress, state => { progress = state; }), /upload interrupted/);
assert.equal(progress.itemId, '42');
assert.equal(progress.urls.length, 1);
await submitFeedback(sp, input, progress, state => { progress = state; });
assert.equal(progress.urls.length, 2);
assert.equal(calls.filter(call => call.path.endsWith('/lists/list-id/items')).length, 1);
assert.equal(calls.filter(call => call.path.includes('1-first.png')).length, 1);
const patches = calls.filter(call => call.path.endsWith('/fields')).map(call => JSON.parse(call.body));
assert.deepEqual(patches, [{ Attachment1: progress.urls[0] }, { Attachment2: progress.urls[1] }]);
assert.deepEqual(JSON.parse(calls.find(call => call.path.endsWith('/lists/list-id/items')).body),
  { fields: { Title: 'Bug report', Topic: 'Bug report', Details: 'A fictional request' } });

await assert.rejects(submitFeedback(sp, { ...input, files: [...input.files, input.files[0]] }, null, () => {}), /no more than two/);
await assert.rejects(submitFeedback(sp, {
  ...input, files: [{ name: 'large.png', size: FEEDBACK_MAX_FILE_SIZE + 1 }],
}, null, () => {}), /10 MB/);
console.log('feedback tests ok');
