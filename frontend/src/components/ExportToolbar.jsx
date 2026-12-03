import React from 'react';
import { Download, FileJson, FileSpreadsheet, FileText } from 'lucide-react';
import {
  formatCaptionsAsJson,
  formatCaptionsAsCsv,
  formatCaptionsAsMarkdown,
  formatCaptionsAsTxt,
  triggerBrowserDownload,
} from '../services/exportClient';
import { useToast } from '../context/ToastContext';

export default function ExportToolbar({ analysisData, filename = 'visionspeak-captions', category, tone }) {
  const { showToast } = useToast();

  if (!analysisData || !analysisData.captions?.length) {
    return null;
  }

  const baseName = filename.replace(/\.[^/.]+$/, '') || 'visionspeak-captions';
  const meta = { filename, category, tone };

  const handleExport = (format) => {
    const handlers = {
      json: {
        fn: () => formatCaptionsAsJson(analysisData, meta),
        mime: 'application/json;charset=utf-8',
        ext: 'json',
      },
      csv: {
        fn: () => formatCaptionsAsCsv(analysisData, meta),
        mime: 'text/csv;charset=utf-8',
        ext: 'csv',
      },
      md: {
        fn: () => formatCaptionsAsMarkdown(analysisData, meta),
        mime: 'text/markdown;charset=utf-8',
        ext: 'md',
      },
      txt: {
        fn: () => formatCaptionsAsTxt(analysisData, meta),
        mime: 'text/plain;charset=utf-8',
        ext: 'txt',
      },
    };

    const selected = handlers[format];
    if (!selected) return;
    triggerBrowserDownload(selected.fn(), `${baseName}-captions.${selected.ext}`, selected.mime);
    showToast(`Exported captions as ${selected.ext.toUpperCase()}!`, 'success');
  };

  return (
    <div className="glass-card rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
        <Download className="w-4 h-4 text-purple-400" />
        <span>Export Results Offline</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleExport('json')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/70 text-slate-200 border border-slate-700 hover:border-purple-500/40"
        >
          <FileJson className="w-3.5 h-3.5 text-purple-400" />
          <span>JSON</span>
        </button>
        <button
          type="button"
          onClick={() => handleExport('csv')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/70 text-slate-200 border border-slate-700 hover:border-purple-500/40"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          <span>CSV</span>
        </button>
        <button
          type="button"
          onClick={() => handleExport('md')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/70 text-slate-200 border border-slate-700 hover:border-purple-500/40"
        >
          <FileText className="w-3.5 h-3.5 text-blue-400" />
          <span>Markdown</span>
        </button>
        <button
          type="button"
          onClick={() => handleExport('txt')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/70 text-slate-200 border border-slate-700 hover:border-purple-500/40"
        >
          <FileText className="w-3.5 h-3.5 text-amber-400" />
          <span>TXT</span>
        </button>
      </div>
    </div>
  );
}
