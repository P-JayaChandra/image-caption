import React from 'react';
import { Volume2, VolumeX, Gauge } from 'lucide-react';
import { stopSpeech, isSpeaking } from '../services/tts';

export default function VoiceControls({ rate = 1.0, onRateChange, announcement = '' }) {
  const speeds = [0.85, 1.0, 1.25, 1.5];

  return (
    <div className="glass-card rounded-2xl p-4 border border-white/10 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-300 uppercase tracking-wider">
        <Volume2 className="w-4 h-4 text-purple-400" />
        <span>Speech & Accessibility</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs text-slate-400 mr-1">
          <Gauge className="w-3.5 h-3.5" />
          Speed:
        </span>
        {speeds.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => onRateChange && onRateChange(val)}
            aria-pressed={rate === val}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
              rate === val
                ? 'bg-purple-600 text-white'
                : 'bg-slate-800/70 text-slate-300 hover:bg-slate-700'
            }`}
          >
            {val}x
          </button>
        ))}

        <button
          type="button"
          onClick={() => stopSpeech()}
          disabled={!isSpeaking()}
          aria-label="Stop active speech playback"
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/20 hover:bg-rose-500/20 disabled:opacity-40"
        >
          <VolumeX className="w-3.5 h-3.5" />
          <span>Stop Audio</span>
        </button>
      </div>

      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>
    </div>
  );
}
