/**
 * Client-side Export Serializer for VisionSpeak Captions
 * Generates downloadable JSON, CSV, Markdown, and TXT files offline.
 */

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatCaptionsAsJson(analysisData, meta = {}) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      filename: meta.filename || 'image.jpg',
      category: meta.category || 'Other',
      tone: meta.tone || 'Aesthetic',
      analysis: analysisData?.analysis || {},
      captions: analysisData?.captions || [],
    },
    null,
    2
  );
}

export function formatCaptionsAsCsv(analysisData, meta = {}) {
  const headers = ['id', 'style', 'caption', 'hashtags', 'category', 'tone', 'filename'];
  const rows = (analysisData?.captions || []).map((c, idx) => [
    c.id ?? idx + 1,
    c.style || 'General',
    c.text || '',
    (c.hashtags || []).join(' '),
    meta.category || 'Other',
    meta.tone || 'Aesthetic',
    meta.filename || 'image.jpg',
  ]);
  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}

export function formatCaptionsAsMarkdown(analysisData, meta = {}) {
  const lines = [
    `# VisionSpeak Caption Export`,
    ``,
    `- **File**: ${meta.filename || 'image.jpg'}`,
    `- **Category**: ${meta.category || 'Other'}`,
    `- **Tone**: ${meta.tone || 'Aesthetic'}`,
    `- **Description**: ${analysisData?.analysis?.description || ''}`,
    ``,
    `## Generated Captions`,
    ``,
  ];

  (analysisData?.captions || []).forEach((c, idx) => {
    lines.push(`### ${idx + 1}. ${c.style || 'Caption'}`);
    lines.push(`${c.text || ''}`);
    if (c.hashtags?.length) {
      lines.push(`\n\`${c.hashtags.join(' ')}\``);
    }
    lines.push('');
  });

  return lines.join('\n');
}

export function formatCaptionsAsTxt(analysisData, meta = {}) {
  const divider = '='.repeat(60);
  const lines = [
    divider,
    'VISIONSPEAK AI — CAPTION EXPORT',
    `File: ${meta.filename || 'image.jpg'} | Category: ${meta.category || 'Other'} | Tone: ${meta.tone || 'Aesthetic'}`,
    divider,
    '',
  ];

  (analysisData?.captions || []).forEach((c, idx) => {
    lines.push(`[${idx + 1}] ${c.style || 'Caption'}`);
    lines.push(c.text || '');
    if (c.hashtags?.length) {
      lines.push(`Hashtags: ${c.hashtags.join(' ')}`);
    }
    lines.push('-'.repeat(60));
  });

  return lines.join('\n');
}

export function triggerBrowserDownload(content, filename, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
