import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';

async function withServer(fn) {
  const app = createApp();
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET / returns API metadata', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.endpoints.health, 'GET /api/health');
  });
});

test('GET /api/health reports zero-API offline mode', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.equal(data.offlineMode, true);
    assert.equal(data.mode, 'offline');
  });
});

test('GET /api/options returns categories and tones', async () => {
  await withServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/options`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(Array.isArray(data.categories));
    assert.ok(Array.isArray(data.tones));
    assert.ok(data.categories.includes('Nature'));
  });
});

test('POST /api/generate-captions rejects missing file and accepts valid image upload', async () => {
  await withServer(async (baseUrl) => {
    const emptyRes = await fetch(`${baseUrl}/api/generate-captions`, { method: 'POST' });
    assert.equal(emptyRes.status, 400);

    const form = new FormData();
    const fakePng = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])], {
      type: 'image/png',
    });
    form.append('image', fakePng, 'sample-sunset.png');
    form.append('category', 'Nature');
    form.append('tone', 'Aesthetic');

    const okRes = await fetch(`${baseUrl}/api/generate-captions`, {
      method: 'POST',
      body: form,
    });
    assert.equal(okRes.status, 200);
    const payload = await okRes.json();
    assert.equal(payload.success, true);
    assert.equal(payload.isRealAi, false);
    assert.equal(payload.captions.length, 3);
  });
});
