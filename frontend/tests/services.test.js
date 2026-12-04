import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCaptionsAsJson,
  formatCaptionsAsCsv,
  formatCaptionsAsMarkdown,
  formatCaptionsAsTxt,
} from '../src/services/exportClient.js';
import {
  savePreferences,
  loadPreferences,
  saveCaptionEdit,
  loadCaptionEdits,
  clearCaptionEdits,
} from '../src/services/offlineCache.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

test('exportClient formats JSON, CSV, Markdown, and TXT cleanly', () => {
  const data = {
    analysis: { description: 'Lake view, calm skies' },
    captions: [
      { id: 1, style: 'Aesthetic', text: 'Golden hour, calm water', hashtags: ['#Nature', '#Calm'] },
    ],
  };
  const meta = { filename: 'lake.jpg', category: 'Nature', tone: 'Aesthetic' };

  const jsonParsed = JSON.parse(formatCaptionsAsJson(data, meta));
  assert.equal(jsonParsed.filename, 'lake.jpg');
  assert.equal(jsonParsed.captions.length, 1);

  const csv = formatCaptionsAsCsv(data, meta);
  assert.ok(csv.includes('"Golden hour, calm water"'));

  const md = formatCaptionsAsMarkdown(data, meta);
  assert.ok(md.includes('# VisionSpeak Caption Export'));
  assert.ok(md.includes('### 1. Aesthetic'));

  const txt = formatCaptionsAsTxt(data, meta);
  assert.ok(txt.includes('VISIONSPEAK AI'));
  assert.ok(txt.includes('Hashtags: #Nature #Calm'));
});

test('offlineCache persists preferences and caption edits', () => {
  globalThis.localStorage = createMemoryStorage();

  const defaults = loadPreferences();
  assert.equal(defaults.category, 'Other');

  savePreferences({ category: 'Travel', tone: 'Adventure', speechRate: 1.2 });
  const loaded = loadPreferences();
  assert.equal(loaded.category, 'Travel');
  assert.equal(loaded.tone, 'Adventure');
  assert.equal(loaded.speechRate, 1.2);

  saveCaptionEdit('cap-1', 'Updated caption text');
  const edits = loadCaptionEdits();
  assert.equal(edits['cap-1'].text, 'Updated caption text');

  clearCaptionEdits();
  assert.deepEqual(loadCaptionEdits(), {});
});
