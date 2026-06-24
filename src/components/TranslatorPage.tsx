import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ArrowLeftRight, Copy, Trash2, Volume2, Mic, MicOff, Star, 
  Download, FileText, FileMinus, Sparkles, Check, RefreshCw,
  Upload, BookOpen, ArrowRight
} from 'lucide-react';
import { translateText } from '../utils/translateApi';
import type { TranslationResult } from '../utils/translateApi';
import { SUPPORTED_LANGUAGES, COMMON_PHRASES } from '../utils/languages';
import type { PhraseEntry } from '../utils/languages';
import { useToast } from './ui/Toast';
import type { FavoriteItem } from './FavoritesPage';
import type { HistoryItem } from './HistoryPage';
import { jsPDF } from 'jspdf';
import { LanguageSelector } from './LanguageSelector';

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface ISpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
}

interface WindowSpeechRecognition {
  SpeechRecognition?: new () => ISpeechRecognition;
  webkitSpeechRecognition?: new () => ISpeechRecognition;
}

interface TranslatorPageProps {
  favorites: FavoriteItem[];
  onAddFavorite: (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => void;
  onRemoveFavorite: (id: string) => void;
  onAddHistory: (item: Omit<HistoryItem, 'id' | 'timestamp'>) => void;
  selectedTranslation: { originalText: string; sourceLang: string; targetLang: string } | null;
  clearSelectedTranslation: () => void;
}

export const TranslatorPage: React.FC<TranslatorPageProps> = ({
  favorites,
  onAddFavorite,
  onRemoveFavorite,
  onAddHistory,
  selectedTranslation,
  clearSelectedTranslation,
}) => {
  const toast = useToast();

  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('hi');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState<TranslationResult | null>(null);
  
  const [isListening, setIsListening] = useState(false);
  const [copiedInput, setCopiedInput] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  
  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const translationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activePhraseCategory, setActivePhraseCategory] = useState<'Greetings' | 'Expressions' | 'Questions'>('Greetings');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cycleSpeechRate = () => {
    setSpeechRate((prev) => {
      if (prev === 0.75) return 1.0;
      if (prev === 1.0) return 1.25;
      if (prev === 1.25) return 1.5;
      return 0.75;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
      toast.error('Only text (.txt) and markdown (.md) files are supported.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) {
        toast.error('Failed to read file or file is empty.');
        return;
      }
      
      let finalText = text;
      if (text.length > 5000) {
        finalText = text.substring(0, 5000);
        toast.warning('File text exceeded 5000 characters and was truncated.');
      } else {
        toast.success('File loaded successfully.');
      }
      
      setInputText(finalText);
      handleTranslate(finalText, sourceLang, targetLang);
    };
    reader.onerror = () => {
      toast.error('Error reading file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Handle selected translation loaded from History or Favorites
  useEffect(() => {
    if (selectedTranslation) {
      const { originalText, sourceLang, targetLang } = selectedTranslation;
      const timer = setTimeout(() => {
        setInputText(originalText);
        setSourceLang(sourceLang);
        setTargetLang(targetLang);
        clearSelectedTranslation();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [selectedTranslation, clearSelectedTranslation]);

  // Click outside listener for export dropdown menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter local phrase autocomplete suggestions dynamically
  const trimmedInput = inputText.trim();
  const suggestions = (trimmedInput.length >= 2)
    ? COMMON_PHRASES.filter(phrase => 
        phrase.english.toLowerCase().includes(trimmedInput.toLowerCase()) ||
        phrase.alternatives?.some(alt => alt.toLowerCase().includes(trimmedInput.toLowerCase()))
      ).slice(0, 3)
    : [];

  // Perform translation
  const handleTranslate = useCallback(async (textToTranslate: string, sLang: string, tLang: string, skipHistory = false) => {
    const cleanText = textToTranslate.trim();
    if (!cleanText) {
      setTranslatedText('');
      setTranslationResult(null);
      return;
    }

    setIsTranslating(true);
    try {
      const result = await translateText(cleanText, sLang, tLang);
      setTranslatedText(result.translatedText);
      setTranslationResult(result);
      
      // Save to history list
      if (!skipHistory) {
        onAddHistory({
          originalText: cleanText,
          translatedText: result.translatedText,
          sourceLang: result.sourceLang,
          targetLang: tLang,
        });
      }
    } catch (err: unknown) {
      console.error(err);
      toast.error((err as Error).message || 'Translation failed');
    } finally {
      setIsTranslating(false);
    }
  }, [onAddHistory, toast]);

  // Debounced translation as user types
  useEffect(() => {
    if (translationTimeoutRef.current) {
      clearTimeout(translationTimeoutRef.current);
    }

    if (!inputText.trim()) {
      return;
    }

    translationTimeoutRef.current = setTimeout(() => {
      handleTranslate(inputText, sourceLang, targetLang);
    }, 1000); // 1-second debounce to avoid API spam

    return () => {
      if (translationTimeoutRef.current) {
        clearTimeout(translationTimeoutRef.current);
      }
    };
  }, [inputText, sourceLang, targetLang, handleTranslate]);

  // Swap source and target languages
  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') {
      // If auto detect, swap target language with detected language (or English if not detected yet)
      const detected = translationResult?.sourceLang || 'en';
      setSourceLang(targetLang);
      setTargetLang(detected);
    } else {
      setSourceLang(targetLang);
      setTargetLang(sourceLang);
    }
    
    // Swap texts too if they exist
    if (translatedText) {
      setInputText(translatedText);
      setTranslatedText(inputText);
    }
  };

  // Clear inputs
  const handleClear = () => {
    setInputText('');
    setTranslatedText('');
    setTranslationResult(null);
    if (isListening) {
      toggleListening();
    }
  };

  // Copy to clipboard helper
  const handleCopyToClipboard = (text: string, isInput: boolean) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    
    if (isInput) {
      setCopiedInput(true);
      setTimeout(() => setCopiedInput(false), 2000);
    } else {
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
    toast.success('Text copied to clipboard');
  };

  // Speech Recognition (Microphone Speech-to-Text)
  const SpeechRecognition = (window as unknown as WindowSpeechRecognition).SpeechRecognition || 
                            (window as unknown as WindowSpeechRecognition).webkitSpeechRecognition;
  const isSpeechSupported = !!SpeechRecognition;

  const toggleListening = () => {
    if (!isSpeechSupported || !SpeechRecognition) {
      toast.error('Voice typing is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        // Map source lang for speech or default to English
        const speechLang = sourceLang === 'auto' ? 'en-US' : sourceLang;
        recognition.lang = speechLang;

        recognition.onstart = () => {
          setIsListening(true);
          toast.info('Listening... Speak now.');
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error:', event);
          setIsListening(false);
          if (event.error === 'not-allowed') {
            toast.error('Microphone permission denied.');
          } else {
            toast.error('Speech recognition failed.');
          }
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          const speechToTextResult = event.results[0][0].transcript;
          if (speechToTextResult) {
            setInputText(prev => prev + (prev ? ' ' : '') + speechToTextResult);
            toast.success('Speech captured!');
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        console.error(err);
        setIsListening(false);
        toast.error('Failed to initialize microphone service.');
      }
    }
  };

  // Text to Speech
  const handleTextToSpeech = (text: string, langCode: string) => {
    if (!text) return;
    if (!('speechSynthesis' in window)) {
      toast.error('Text-to-speech is not supported in this browser.');
      return;
    }

    // Cancel active synthesis speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode === 'auto' ? 'en-US' : langCode;
    utterance.rate = speechRate;
    
    // Choose voice based on language
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(v => v.lang.startsWith(langCode));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  // Favorite Star click logic
  const isFavorited = favorites.some(fav => 
    fav.originalText.trim().toLowerCase() === inputText.trim().toLowerCase() &&
    fav.sourceLang === (sourceLang === 'auto' && translationResult ? translationResult.sourceLang : sourceLang) &&
    fav.targetLang === targetLang
  );

  const handleToggleFavorite = () => {
    if (!inputText.trim() || !translatedText) {
      toast.warning('Please translate some text first');
      return;
    }

    const resolvedSourceLang = sourceLang === 'auto' && translationResult ? translationResult.sourceLang : sourceLang;

    if (isFavorited) {
      const favoritedItem = favorites.find(fav => 
        fav.originalText.trim().toLowerCase() === inputText.trim().toLowerCase() &&
        fav.sourceLang === resolvedSourceLang &&
        fav.targetLang === targetLang
      );
      if (favoritedItem) {
        onRemoveFavorite(favoritedItem.id);
        toast.info('Translation removed from favorites');
      }
    } else {
      onAddFavorite({
        originalText: inputText,
        translatedText,
        sourceLang: resolvedSourceLang,
        targetLang,
      });
      toast.success('Translation added to favorites');
    }
  };

  // Export as TXT file
  const handleDownloadTxt = () => {
    if (!inputText.trim() || !translatedText) return;
    try {
      const dateStr = new Date().toLocaleString();
      const content = `BhavaSetu AI Translation Report
======================================
Timestamp : ${dateStr}
Source    : ${getLanguageName(sourceLang === 'auto' && translationResult ? translationResult.sourceLang : sourceLang)}
Target    : ${getLanguageName(targetLang)}
--------------------------------------
ORIGINAL TEXT:
${inputText}

TRANSLATION:
${translatedText}
======================================`;
      
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const tempLink = document.createElement('a');
      tempLink.href = url;
      tempLink.download = `bhavasetu-${new Date().getTime()}.txt`;
      tempLink.click();
      URL.revokeObjectURL(url);
      
      setShowExportMenu(false);
      toast.success('Text file downloaded successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export TXT file');
    }
  };

  // Export as PDF file using jsPDF
  const handleDownloadPdf = () => {
    if (!inputText.trim() || !translatedText) return;
    try {
      const doc = new jsPDF();
      const resolvedSrcLang = getLanguageName(sourceLang === 'auto' && translationResult ? translationResult.sourceLang : sourceLang);
      const resolvedTgtLang = getLanguageName(targetLang);
      
      // Header Panel
      doc.setFillColor(249, 115, 22); // saffron/orange-500
      doc.rect(0, 0, 210, 35, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('BhavaSetu AI Translation', 15, 23);
      
      // Document Metadata
      doc.setTextColor(80, 80, 80);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Exported on: ${new Date().toLocaleString()}`, 15, 45);
      doc.text(`Language Route: ${resolvedSrcLang} -> ${resolvedTgtLang}`, 15, 50);
      
      doc.setDrawColor(220, 222, 230);
      doc.line(15, 54, 195, 54);
      
      // Source Panel
      doc.setTextColor(249, 115, 22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(`Source Text (${resolvedSrcLang})`, 15, 65);
      
      doc.setTextColor(60, 60, 60);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      
      const splitSource = doc.splitTextToSize(inputText, 180);
      doc.text(splitSource, 15, 72);
      
      let cursorY = 72 + (splitSource.length * 5.5) + 12;
      
      // Draw mid boundary
      doc.setDrawColor(240, 240, 245);
      doc.line(15, cursorY - 5, 195, cursorY - 5);
      
      // Target Panel
      doc.setTextColor(124, 58, 237); // brand-purple
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.text(`Translated Text (${resolvedTgtLang})`, 15, cursorY);
      
      doc.setTextColor(20, 20, 20);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      
      const splitTarget = doc.splitTextToSize(translatedText, 180);
      doc.text(splitTarget, 15, cursorY + 7);
      
      cursorY = cursorY + 7 + (splitTarget.length * 6) + 20;
      
      // Footer
      doc.setDrawColor(220, 222, 230);
      doc.line(15, cursorY - 10, 195, cursorY - 10);
      
      doc.setTextColor(150, 150, 150);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.text('BhavaSetu translation document. Powered by client-side neural language detection and translation mechanisms.', 15, cursorY - 4);
      
      doc.save(`bhavasetu-${new Date().getTime()}.pdf`);
      
      setShowExportMenu(false);
      toast.success('PDF document generated successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to compile PDF document');
    }
  };

  const getLanguageName = (code: string) => {
    if (code === 'auto') return 'Auto Detect';
    const lang = SUPPORTED_LANGUAGES.find(l => l.code === code);
    return lang ? lang.name : code.toUpperCase();
  };

  const handleSuggestionClick = (phrase: PhraseEntry) => {
    setInputText(phrase.english);
    setSourceLang('en');
    handleTranslate(phrase.english, 'en', targetLang);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fadeIn">
      
      {/* Title Header */}
      <div className="text-center mb-8">
        <h1 className="font-display font-bold text-4xl text-slate-800 dark:text-white mb-2 tracking-tight">
          Translate with <span className="bg-gradient-to-r from-orange-500 via-brand-purple to-brand-indigo bg-clip-text text-transparent">BhavaSetu</span>
        </h1>
        <p className="text-sm font-semibold tracking-wide bg-gradient-to-r from-orange-500 to-brand-indigo bg-clip-text text-transparent uppercase text-[11px] mb-1.5 select-none">
          Connecting Minds, Bridging Languages
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Powered by neural translation with automatic language detection
        </p>
      </div>

      {/* Main Grid Panels */}
      <div className="grid md:grid-cols-2 gap-6 items-start">
        
        {/* Left Side: Source Language Panel */}
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-white/20 dark:border-white/5 flex flex-col gap-4 relative">
          
          {/* Header Controls: Source Lang selector, Voice button */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/40">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider select-none">From:</span>
              <LanguageSelector
                value={sourceLang}
                onChange={setSourceLang}
                excludeCode={targetLang}
                includeAuto={true}
                autoLanguageDetected={translationResult?.sourceLang}
              />
              
              {sourceLang === 'auto' && translationResult?.sourceLang && (
                <span className="text-xs font-semibold text-brand-purple px-2 py-1 bg-brand-purple/10 rounded-lg">
                  Detected: {getLanguageName(translationResult.sourceLang)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".txt,.md"
                className="hidden"
              />
              {/* Document upload icon */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-brand-purple transition-all duration-200"
                title="Upload text file (.txt, .md)"
              >
                <Upload className="w-4 h-4" />
              </button>

              {/* STT microphone icon */}
              {isSpeechSupported && (
                <button
                  onClick={toggleListening}
                  className={`p-2.5 rounded-xl border transition-all duration-200 ${
                    isListening
                      ? 'bg-red-500/10 border-red-500/30 text-red-500 animate-pulse'
                      : 'border-slate-200/50 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400'
                  }`}
                  title={isListening ? 'Stop listening' : 'Voice typing'}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
              {/* Clear button */}
              {inputText && (
                <button
                  onClick={handleClear}
                  className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-500 dark:text-slate-400 hover:text-red-500 transition-all duration-200"
                  title="Clear text"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Text Area */}
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => {
                const val = e.target.value;
                setInputText(val);
                if (!val.trim()) {
                  setTranslatedText('');
                  setTranslationResult(null);
                }
              }}
              placeholder={isListening ? 'Listening... Speak clearly.' : 'Type or speak here to translate...'}
              maxLength={5000}
              rows={6}
              className="w-full bg-transparent border-0 resize-none text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none text-base leading-relaxed"
            />
            
            {/* Pronunciation Transliteration (Source) */}
            {translationResult?.srcTransliteration && (
              <div className="text-xs font-medium text-slate-400 dark:text-slate-500 italic mt-2 border-t border-dashed border-slate-100 dark:border-slate-800/40 pt-2 flex items-center gap-1">
                <span>Pronunciation:</span>
                <span className="text-slate-600 dark:text-slate-300 font-sans">{translationResult.srcTransliteration}</span>
              </div>
            )}
          </div>

          {/* Bottom Actions toolbar */}
          <div className="flex items-center justify-between pt-3 card-divider mt-1.5">
            <span className="text-xs font-semibold text-slate-400">
              {inputText.length} / 5000
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={cycleSpeechRate}
                className="px-2 py-1 text-[10px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-brand-purple transition-all duration-200"
                title={`Speech speed: ${speechRate}x. Click to toggle.`}
              >
                {speechRate}x
              </button>
              <button
                onClick={() => handleTextToSpeech(inputText, sourceLang === 'auto' && translationResult ? translationResult.sourceLang : sourceLang)}
                disabled={!inputText.trim()}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none transition-all duration-200"
                title="Speak source text"
              >
                <Volume2 className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => handleCopyToClipboard(inputText, true)}
                disabled={!inputText.trim()}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none transition-all duration-200"
                title="Copy original text"
              >
                {copiedInput ? <Check className="w-4.5 h-4.5 text-brand-emerald" /> : <Copy className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          {/* Suggestions Chips dropdown overlay */}
          {suggestions.length > 0 && (
            <div className="absolute top-[100%] left-0 right-0 z-30 mt-1 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xl p-3 flex flex-col gap-2.5 animate-slideDown">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 select-none">
                <Sparkles className="w-3 h-3 text-purple-500" />
                Smart Autocomplete Suggestions
              </span>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((phrase, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(phrase)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-brand-purple/10 text-slate-700 hover:text-brand-purple dark:bg-slate-800/50 dark:text-slate-300 dark:hover:text-purple-300 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs font-medium text-left transition-all duration-200"
                  >
                    <span>{phrase.english}</span>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase">{phrase.category}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Swap button (centered absolute on desktop, relative in between on mobile) */}
        <div className="flex items-center justify-center md:absolute md:left-1/2 md:top-[280px] md:-translate-x-1/2 md:-translate-y-1/2 z-20 my-1 md:my-0">
          <button
            onClick={handleSwapLanguages}
            className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 hover:border-brand-purple text-brand-purple dark:text-purple-400 rounded-full shadow-md hover:shadow-xl hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
            title="Swap Languages"
          >
            <ArrowLeftRight className="w-4.5 h-4.5 rotate-90 md:rotate-0" />
          </button>
        </div>

        {/* Right Side: Target Language Panel */}
        <div className="glass-panel p-5 md:p-6 rounded-2xl border border-white/20 dark:border-white/5 flex flex-col gap-4 relative">
          
          {/* Header Controls: Target lang selector, Favorite star, Download export dropdown */}
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800/40">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider select-none">To:</span>
              <LanguageSelector
                value={targetLang}
                onChange={setTargetLang}
                excludeCode={sourceLang === 'auto' ? undefined : sourceLang}
                includeAuto={false}
              />
            </div>

            {/* Top Bar Action list */}
            <div className="flex items-center gap-1.5">
              {/* Star bookmark button */}
              <button
                onClick={handleToggleFavorite}
                disabled={!inputText.trim() || !translatedText}
                className={`p-2.5 rounded-xl border transition-all duration-200 ${
                  isFavorited
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20'
                    : 'border-slate-200/50 dark:border-slate-900 text-slate-500 dark:text-slate-400 disabled:opacity-40 disabled:pointer-events-none'
                }`}
                title={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              >
                <Star className="w-4 h-4" fill={isFavorited ? 'currentColor' : 'none'} />
              </button>

              {/* Export dropdown menu toggler */}
              <div className="relative" ref={exportMenuRef}>
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  disabled={!inputText.trim() || !translatedText}
                  className="p-2.5 rounded-xl border border-slate-200/50 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-all duration-200"
                  title="Export options"
                >
                  <Download className="w-4 h-4" />
                </button>

                {/* Dropdown Items overlay */}
                {showExportMenu && (
                  <div className="absolute right-0 mt-2.5 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl shadow-xl p-2 z-40 animate-slideDown">
                    <button
                      onClick={handleDownloadTxt}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-semibold rounded-xl text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50 transition-colors duration-155"
                    >
                      <FileText className="w-4 h-4 text-brand-indigo" />
                      Export Plain Text
                    </button>
                    <button
                      onClick={handleDownloadPdf}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-semibold rounded-xl text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/50 transition-colors duration-155"
                    >
                      <FileMinus className="w-4 h-4 text-brand-purple" />
                      Export PDF Document
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Text Area Output */}
          <div className="relative min-h-[144px]">
            {isTranslating ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-slate-400">
                <RefreshCw className="w-8 h-8 animate-spin text-brand-purple" />
                <span className="text-xs font-semibold uppercase tracking-wider animate-pulse">Translating...</span>
              </div>
            ) : (
              <textarea
                value={translatedText}
                readOnly
                placeholder="Translation will appear here automatically..."
                rows={6}
                className="w-full bg-transparent border-0 resize-none text-slate-900 dark:text-white font-medium placeholder-slate-400 focus:outline-none text-base leading-relaxed"
              />
            )}
            
            {/* Pronunciation Transliteration (Target) */}
            {!isTranslating && translationResult?.transliteration && (
              <div className="text-xs font-medium text-slate-400 dark:text-slate-500 italic mt-2 border-t border-dashed border-slate-100 dark:border-slate-800/40 pt-2 flex items-center gap-1">
                <span>Pronunciation:</span>
                <span className="text-slate-600 dark:text-slate-300 font-sans">{translationResult.transliteration}</span>
              </div>
            )}
          </div>

          {/* Bottom Actions toolbar */}
          <div className="flex items-center justify-between pt-3 card-divider mt-1.5">
            {/* Confidence metric indicator */}
            {!isTranslating && translationResult ? (
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1 select-none">
                Confidence:
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] uppercase font-bold ${
                  translationResult.confidence === 'High' 
                    ? 'bg-brand-emerald/10 text-brand-emerald' 
                    : translationResult.confidence === 'Medium' 
                      ? 'bg-amber-500/10 text-amber-500' 
                      : 'bg-red-500/10 text-red-500'
                }`}>
                  {translationResult.confidence}
                </span>
              </span>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={cycleSpeechRate}
                className="px-2 py-1 text-[10px] font-bold rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 hover:text-brand-purple transition-all duration-200"
                title={`Speech speed: ${speechRate}x. Click to toggle.`}
              >
                {speechRate}x
              </button>
              <button
                onClick={() => handleTextToSpeech(translatedText, targetLang)}
                disabled={!translatedText || isTranslating}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none transition-all duration-200"
                title="Speak translation"
              >
                <Volume2 className="w-4.5 h-4.5" />
              </button>
              <button
                onClick={() => handleCopyToClipboard(translatedText, false)}
                disabled={!translatedText || isTranslating}
                className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:pointer-events-none transition-all duration-200"
                title="Copy translation text"
              >
                {copiedOutput ? <Check className="w-4.5 h-4.5 text-brand-emerald" /> : <Copy className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* Dictionary and alternative matches (only shows if available from translation result) */}
      {!isTranslating && translationResult?.dictionaryEntries && (
        <div className="glass-panel p-6 rounded-2xl border border-white/20 dark:border-white/5 mt-6 animate-fadeIn">
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Dictionary & Alternate Definitions
          </h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
            {translationResult.dictionaryEntries.map((dict, idx) => (
              <div key={idx} className="bg-slate-50/50 dark:bg-slate-900/35 p-4 rounded-xl border border-slate-200/30 dark:border-slate-800/40">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded-lg select-none">
                  {dict.wordType}
                </span>
                <div className="mt-2.5 flex flex-col gap-1.5">
                  {dict.terms.map((term, tIdx) => (
                    <span key={tIdx} className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                      {term}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Alternative translations chips (only shows if available and no full dictionary matches) */}
      {!isTranslating && !translationResult?.dictionaryEntries && translationResult?.alternativeTranslations && (
        <div className="glass-panel p-6 rounded-2xl border border-white/20 dark:border-white/5 mt-6 animate-fadeIn">
          <h3 className="font-display font-semibold text-base text-slate-800 dark:text-white mb-3">
            Alternative Translations
          </h3>
          <div className="flex flex-wrap gap-2">
            {translationResult.alternativeTranslations.map((alt, idx) => (
              <span
                key={idx}
                className="px-3.5 py-1.5 bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold border border-slate-200/50 dark:border-slate-855"
              >
                {alt}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick Phrasebook Section */}
      <div className="glass-panel p-6 rounded-2xl border border-white/20 dark:border-white/5 mt-6 animate-fadeIn">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-3 border-b border-slate-100 dark:border-slate-800/40">
          <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-purple" />
            Quick Phrasebook
          </h3>
          
          {/* Category Tabs */}
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-fit">
            {(['Greetings', 'Expressions', 'Questions'] as const).map((category) => (
              <button
                key={category}
                onClick={() => setActivePhraseCategory(category)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg cursor-pointer transition-all duration-200 ${
                  activePhraseCategory === category
                    ? 'bg-white dark:bg-slate-800 text-brand-purple shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Phrases Cards Grid */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {COMMON_PHRASES.filter(phrase => phrase.category === activePhraseCategory).map((phrase, idx) => {
            const translationInfo = phrase.translations[targetLang];
            return (
              <div
                key={idx}
                className="bg-slate-50/50 dark:bg-slate-900/35 p-4 rounded-xl border border-slate-200/35 dark:border-slate-800/40 hover:border-brand-purple/20 hover:scale-[1.01] transition-all duration-200 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{phrase.english}</span>
                    <button
                      onClick={() => {
                        setInputText(phrase.english);
                        setSourceLang('en');
                        handleTranslate(phrase.english, 'en', targetLang);
                      }}
                      className="text-xs text-brand-indigo hover:text-brand-purple dark:text-indigo-400 dark:hover:text-purple-300 font-semibold flex items-center gap-0.5 cursor-pointer"
                      title="Load and translate phrase"
                    >
                      Translate <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  
                  {/* Preview Target Translation */}
                  {translationInfo ? (
                    <div className="mt-2 text-xs">
                      <span className="text-slate-400 dark:text-slate-500 font-medium mr-1.5">Target:</span>
                      <span className="font-semibold text-slate-800 dark:text-white">{translationInfo.translation}</span>
                      {translationInfo.pronunciation && (
                        <span className="text-slate-400 dark:text-slate-500 italic block mt-0.5">({translationInfo.pronunciation})</span>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 text-xs text-slate-400 italic">
                      Translation unavailable for selected target lang
                    </div>
                  )}
                </div>

                {/* Speak button for this phrase in target language */}
                {translationInfo && (
                  <div className="flex justify-end pt-2 border-t border-dashed border-slate-100 dark:border-slate-800/30">
                    <button
                      onClick={() => handleTextToSpeech(translationInfo.translation, targetLang)}
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white border border-slate-200/40 dark:border-slate-800/50 transition-all duration-200 flex items-center gap-1.5 text-[10px] font-bold cursor-pointer"
                      title="Listen to pronunciation"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Listen
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
