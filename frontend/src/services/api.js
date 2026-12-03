/**
 * VisionSpeak Frontend REST API Client
 * Communicates with the local FastAPI / Express backend without external API keys.
 */

const DEFAULT_API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
  '/api';

/**
 * Parse JSON or text error details safely from a Fetch Response.
 */
async function parseErrorResponse(response) {
  try {
    const data = await response.json();
    return data.detail || data.error || data.message || `Request failed (${response.status})`;
  } catch {
    return `Request failed with HTTP ${response.status}`;
  }
}

/**
 * Check backend health and local AI model readiness.
 */
export async function checkBackendHealth(apiBase = DEFAULT_API_BASE) {
  const response = await fetch(`${apiBase}/health`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  return response.json();
}

/**
 * Upload an image file and generate multi-style captions locally.
 */
export async function generateCaptions(file, { category = 'Other', tone = 'Aesthetic' } = {}, apiBase = DEFAULT_API_BASE) {
  if (!file) {
    throw new Error('Please select an image file before generating captions.');
  }

  const formData = new FormData();
  formData.append('image', file);
  formData.append('category', category);
  formData.append('tone', tone);

  const response = await fetch(`${apiBase}/generate-captions`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  return response.json();
}

/**
 * Fetch saved caption history from the local backend database.
 */
export async function fetchHistory({ limit = 30, offset = 0, category = '' } = {}, apiBase = DEFAULT_API_BASE) {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (category) {
    params.set('category', category);
  }

  const response = await fetch(`${apiBase}/history?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  return response.json();
}

/**
 * Request an exported caption archive in json, csv, or txt format.
 */
export async function downloadExport(format = 'json', apiBase = DEFAULT_API_BASE) {
  const safeFormat = ['json', 'csv', 'txt'].includes(format) ? format : 'json';
  const response = await fetch(`${apiBase}/export?format=${safeFormat}`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error(await parseErrorResponse(response));
  }

  return response.text();
}
