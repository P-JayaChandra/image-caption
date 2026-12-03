import React, { useState, useMemo } from 'react';
import { History, Search, Trash2, Copy, Clock, Sparkles, FolderOpen } from 'lucide-react';
import { copyToClipboard } from '../services/clipboard';
import { useToast } from '../context/ToastContext';

export default function HistoryPanel({ history = [], onDeleteItem, onClearHistory, onSelectItem }) {
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = useMemo(() => {
    const unique = new Set(history.map((item) => item.category || 'Other'));
    return ['All', ...Array.from(unique)];
  }, [history]);

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return history.filter((item) => {
      const matchesCategory = categoryFilter === 'All' || (item.category || 'Other') === categoryFilter;
      if (!matchesCategory) return false;
      if (!q) return true;

      const filenameMatch = (item.filename || '').toLowerCase().includes(q);
      const descMatch = (item.analysis?.description || '').toLowerCase().includes(q);
      const captionMatch = (item.captions || []).some((c) =>
        (c.text || '').toLowerCase().includes(q)
      );
      return filenameMatch || descMatch || captionMatch;
    });
  }, [history, searchQuery, categoryFilter]);

  const handleCopyCaption = async (caption) => {
    const text = `${caption.text}\n\n${(caption.hashtags || []).join(' ')}`.trim();
    const ok = await copyToClipboard(text);
    showToast(ok ? 'Caption copied to clipboard!' : 'Failed to copy caption.', ok ? 'success' : 'error');
  };

  return (
    <section className="w-full max-w-5xl mx-auto py-6 px-4 animate-fade-in space-y-6" aria-label="Caption History">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-purple-600/20 border border-purple-500/30 text-purple-300">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-white dark:text-white light:text-slate-900">
              Saved Caption History
            </h2>
            <p className="text-xs text-slate-400">
              {history.length} local {history.length === 1 ? 'generation' : 'generations'} stored offline
            </p>
          </div>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {history.length > 0 && (
        <div className="glass-card rounded-2xl p-4 border border-white/10 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by filename, scene, or caption text..."
              aria-label="Search caption history"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/60 dark:bg-slate-900/60 light:bg-slate-100 border border-slate-700/60 text-sm text-white dark:text-white light:text-slate-900 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  categoryFilter === cat
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/60'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}

      {filteredHistory.length === 0 ? (
        <div className="glass-card rounded-3xl p-12 border border-white/10 text-center space-y-3">
          <FolderOpen className="w-10 h-10 text-slate-500 mx-auto" />
          <h3 className="text-lg font-bold text-white dark:text-white light:text-slate-900">
            {history.length === 0 ? 'No saved captions yet' : 'No matching history entries'}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {history.length === 0
              ? 'Upload an image on the Home tab to generate AI captions and automatically build your offline archive.'
              : 'Try adjusting your search query or category filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredHistory.map((item) => {
            const firstCaption = (item.captions && item.captions[0]) || null;
            return (
              <article
                key={item.id}
                className="glass-card rounded-2xl p-5 border border-white/10 hover:border-purple-500/30 transition-all flex flex-col sm:flex-row gap-4 justify-between"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-white dark:text-white light:text-slate-900">
                      {item.filename}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                      {item.category || 'Other'}
                    </span>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                      {item.tone || 'Aesthetic'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      {item.timestamp ? new Date(item.timestamp).toLocaleString() : 'Saved'}
                    </span>
                  </div>

                  {item.analysis?.description && (
                    <p className="text-xs text-slate-400 line-clamp-2">{item.analysis.description}</p>
                  )}

                  {firstCaption && (
                    <p className="text-sm text-slate-200 dark:text-slate-200 light:text-slate-800 bg-slate-900/40 dark:bg-slate-900/40 light:bg-slate-100 p-3 rounded-xl border border-white/5">
                      {firstCaption.text}
                    </p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-end gap-2 shrink-0">
                  {onSelectItem && (
                    <button
                      type="button"
                      onClick={() => onSelectItem(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/30"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Open</span>
                    </button>
                  )}
                  {firstCaption && (
                    <button
                      type="button"
                      onClick={() => handleCopyCaption(firstCaption)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-800/70 text-slate-200 border border-slate-700 hover:border-purple-500/40"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    aria-label={`Delete ${item.filename}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
