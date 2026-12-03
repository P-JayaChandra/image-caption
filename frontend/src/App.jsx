import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import StepProgress from './components/StepProgress';
import ImageUploader from './components/ImageUploader';
import OptionsSelector from './components/OptionsSelector';
import AnalysisDashboard from './components/AnalysisDashboard';
import ExportToolbar from './components/ExportToolbar';
import VoiceControls from './components/VoiceControls';
import HistoryPanel from './components/HistoryPanel';
import AboutSection from './components/AboutSection';
import { generateCaptions, checkBackendHealth } from './services/api';
import { getHistory, saveToHistory, clearHistory, deleteHistoryItem } from './services/storage';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

function VisionSpeakWorkspace() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Other');
  const [selectedTone, setSelectedTone] = useState('Aesthetic');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [history, setHistory] = useState(() => getHistory());
  const [speechRate, setSpeechRate] = useState(1.0);
  const [announcement, setAnnouncement] = useState('');
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    let mounted = true;
    checkBackendHealth()
      .then(() => {
        if (mounted) setBackendStatus('online');
      })
      .catch(() => {
        if (mounted) setBackendStatus('offline');
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const currentStep = useMemo(() => {
    if (analysisData) return 3;
    if (selectedFile) return 2;
    return 1;
  }, [analysisData, selectedFile]);

  const handleImageSelect = useCallback((file) => {
    setSelectedFile(file);
    setAnalysisData(null);
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  }, []);

  const handleImageRemove = useCallback(() => {
    setSelectedFile(null);
    setPreviewUrl('');
    setAnalysisData(null);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!selectedFile) {
      showToast('Please select an image first.', 'error');
      return;
    }

    setIsLoading(true);
    setAnnouncement('Analyzing image and generating captions locally.');
    try {
      const result = await generateCaptions(selectedFile, {
        category: selectedCategory,
        tone: selectedTone,
      });
      setAnalysisData(result);
      const updated = saveToHistory({
        filename: selectedFile.name,
        category: selectedCategory,
        tone: selectedTone,
        analysis: result.analysis,
        captions: result.captions,
        imagePreview: previewUrl,
      });
      setHistory(updated);
      setAnnouncement(`Generated ${result.captions?.length || 0} captions for ${selectedFile.name}.`);
      showToast('Captions generated locally!', 'success');
    } catch (error) {
      showToast(error.message || 'Failed to generate captions.', 'error');
      setAnnouncement('Caption generation failed.');
    } finally {
      setIsLoading(false);
    }
  }, [selectedFile, selectedCategory, selectedTone, previewUrl, showToast]);

  const handleDeleteHistoryItem = useCallback(
    (id) => {
      setHistory(deleteHistoryItem(id));
      showToast('Removed history entry.', 'info');
    },
    [showToast]
  );

  const handleClearHistory = useCallback(() => {
    setHistory(clearHistory());
    showToast('Cleared local caption history.', 'info');
  }, [showToast]);

  const handleOpenHistoryItem = useCallback((item) => {
    setSelectedCategory(item.category || 'Other');
    setSelectedTone(item.tone || 'Aesthetic');
    setPreviewUrl(item.imagePreview || '');
    setAnalysisData({
      analysis: item.analysis,
      captions: item.captions,
      isRealAi: false,
      notice: 'Loaded from local offline history archive.',
    });
    setActiveTab('home');
  }, []);

  useKeyboardShortcuts({
    'alt+1': () => setActiveTab('home'),
    'alt+2': () => setActiveTab('history'),
    'alt+3': () => setActiveTab('about'),
  });

  return (
    <div className="min-h-screen bg-[#0B0F19] dark:bg-[#0B0F19] light:bg-slate-50 text-slate-100 dark:text-slate-100 light:text-slate-900 transition-colors duration-300">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex justify-end pt-4">
          <span
            className={`text-[11px] font-semibold px-3 py-1 rounded-full border ${
              backendStatus === 'online'
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : backendStatus === 'offline'
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            Local Engine: {backendStatus === 'online' ? 'Ready (Offline)' : backendStatus === 'offline' ? 'Standby' : 'Checking...'}
          </span>
        </div>

        {activeTab === 'home' && (
          <div className="space-y-6">
            <HeroSection />
            <StepProgress currentStep={currentStep} />
            <ImageUploader
              selectedFile={selectedFile}
              previewUrl={previewUrl}
              onImageSelect={handleImageSelect}
              onImageRemove={handleImageRemove}
              onGenerateClick={handleGenerate}
              isLoading={isLoading}
            />
            <OptionsSelector
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedTone={selectedTone}
              setSelectedTone={setSelectedTone}
              disabled={isLoading}
            />
            {analysisData && (
              <div className="space-y-4">
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ExportToolbar
                    analysisData={analysisData}
                    filename={selectedFile?.name || 'visionspeak-captions'}
                    category={selectedCategory}
                    tone={selectedTone}
                  />
                  <VoiceControls
                    rate={speechRate}
                    onRateChange={setSpeechRate}
                    announcement={announcement}
                  />
                </div>
                <AnalysisDashboard
                  analysisData={analysisData}
                  previewUrl={previewUrl}
                  selectedCategory={selectedCategory}
                  selectedTone={selectedTone}
                  onRegenerateAll={handleGenerate}
                  isLoading={isLoading}
                />
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <HistoryPanel
            history={history}
            onDeleteItem={handleDeleteHistoryItem}
            onClearHistory={handleClearHistory}
            onSelectItem={handleOpenHistoryItem}
          />
        )}

        {activeTab === 'about' && <AboutSection />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <VisionSpeakWorkspace />
      </ToastProvider>
    </ThemeProvider>
  );
}
