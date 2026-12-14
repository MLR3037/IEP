export const FEEDBACK_TOPICS = ['Feature request', 'Bug report', 'Question', 'Other'];
export const FEEDBACK_MAX_FILE_SIZE = 10 * 1024 * 1024;
export const FEEDBACK_LIST = 'IEP Feedback';
export const FEEDBACK_LIBRARY = 'IEP Feedback Attachments';

export async function submitFeedback(sp, { topic, details, files }, progress, updateProgress) {
  if (!FEEDBACK_TOPICS.includes(topic)) throw new Error('Choose a feedback topic.');
  if (!details.trim()) throw new Error('Enter your feedback.');
  if (files.length > 2) throw new Error('Choose no more than two attachments.');
  if (files.some(file => file.size > FEEDBACK_MAX_FILE_SIZE)) {
    throw new Error('Each attachment must be 10 MB or smaller.');
  }
  const site = `/sites/${encodeURIComponent(sp.siteId)}`;
  let list;
  let next = `${site}/lists?$select=id,name,displayName`;
  while (next && !list) {
    const page = await sp.graph(next);
    list = page.value.find(item => item.name === FEEDBACK_LIST || item.displayName === FEEDBACK_LIST);
    next = page['@odata.nextLink'];
  }
  if (!list) throw new Error(`The "${FEEDBACK_LIST}" list was not found. Ask an administrator to finish feedback setup.`);
  const listPath = `${site}/lists/${encodeURIComponent(list.id)}`;
  let state = progress;
  if (!state) {
    let driveId = '';
    if (files.length) {
      try {
        driveId = await sp.driveByName(FEEDBACK_LIBRARY);
      } catch (error) {
        throw new Error(`Could not access the "${FEEDBACK_LIBRARY}" library: ${error.message || String(error)}`);
      }
    }
    state = { driveId, itemId: '', folder: `feedback-${crypto.randomUUID()}`, urls: [], creating: true };
    updateProgress(state);
    let item;
    try {
      item = await sp.graph(`${listPath}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { Title: topic, Topic: topic, Details: details.trim() } }),
      });
    } catch (error) {
      throw new Error(`Could not confirm whether the feedback was created. Check the "${FEEDBACK_LIST}" list before starting over. ${error.message || String(error)}`);
    }
    if (!item?.id) throw new Error(`SharePoint did not return a feedback ID. Check the "${FEEDBACK_LIST}" list before starting over.`);
    state = { ...state, itemId: item.id, creating: false };
    updateProgress(state);
  }
  if (state.creating) {
    throw new Error(`The previous submission could not be confirmed. Check the "${FEEDBACK_LIST}" list before starting over.`);
  }
  for (let index = 0; index < files.length; index++) {
    if (state.urls[index]) continue;
    const file = files[index];
    const fileName = `${index + 1}-${file.name.replace(/["*:<>?/\\|#%]/g, '_')}`;
    const root = `/drives/${encodeURIComponent(state.driveId)}/root`;
    if (!state.folderReady) {
      try {
        await sp.graph(`${root}/children`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: state.folder, folder: {}, '@microsoft.graph.conflictBehavior': 'fail' }),
        });
      } catch (error) {
        if (error.status !== 409) throw error;
      }
      state = { ...state, folderReady: true };
      updateProgress(state);
    }
    const item = await sp.graph(`${root}:/${encodeURIComponent(state.folder)}/${encodeURIComponent(fileName)}:/content`, {
      method: 'PUT', body: file, headers: { 'Content-Type': file.type || 'application/octet-stream' },
    });
    if (!item.webUrl) throw new Error('SharePoint did not return an attachment URL.');
    await sp.graph(`${listPath}/items/${encodeURIComponent(state.itemId)}/fields`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [`Attachment${index + 1}`]: item.webUrl }),
    });
    const urls = [...state.urls];
    urls[index] = item.webUrl;
    state = { ...state, urls };
    updateProgress(state);
  }
  return state;
}
