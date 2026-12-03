/**
 * Offline Draft & Preferences Cache for VisionSpeak
 * Persists selected category, tone, and user caption edits in localStorage.
 */

const PREFS_KEY = 'visionspeak_preferences';
const EDITS_KEY = 'visionspeak_caption_edits';

export function savePreferences({ category = 'Other', tone = 'Aesthetic', speechRate = 1.0 } = {}) {
  try {
    const payload = { category, tone, speechRate, updatedAt: new Date().toISOString() };
    localStorage.setItem(PREFS_KEY, JSON.stringify(payload));
    return payload;
  } catch {
    return { category, tone, speechRate };
  }
}

export function loadPreferences() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { category: 'Other', tone: 'Aesthetic', speechRate: 1.0 };
    const parsed = JSON.parse(raw);
    return {
      category: parsed.category || 'Other',
      tone: parsed.tone || 'Aesthetic',
      speechRate: typeof parsed.speechRate === 'number' ? parsed.speechRate : 1.0,
    };
  } catch {
    return { category: 'Other', tone: 'Aesthetic', speechRate: 1.0 };
  }
}

export function saveCaptionEdit(captionId, editedText) {
  if (!captionId) return {};
  try {
    const existing = loadCaptionEdits();
    const updated = {
      ...existing,
      [String(captionId)]: {
        text: String(editedText || ''),
        editedAt: new Date().toISOString(),
      },
    };
    localStorage.setItem(EDITS_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return {};
  }
}

export function loadCaptionEdits() {
  try {
    const raw = localStorage.getItem(EDITS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function clearCaptionEdits() {
  try {
    localStorage.removeItem(EDITS_KEY);
  } catch {
    // Ignore storage errors in restricted contexts
  }
}
