import React, { useState } from 'react';
import { Trash2, Copy, Search, ArrowRight, Clock, ExternalLink } from 'lucide-react';
import { useToast } from './ui/Toast';
import { SUPPORTED_LANGUAGES } from '../utils/languages';

export interface HistoryItem {
  id: string;
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
}

interface HistoryPageProps {
  history: HistoryItem[];
  onDeleteHistory: (id: string) => void;
  onClearAllHistory: () => void;
  onSelectTranslation: (originalText: string, sourceLang: string, targetLang: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  history,
  onDeleteHistory,
  onClearAllHistory,
  onSelectTranslation,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const toast = useToast();

  const getLanguageName = (code: string) => {
    if (code === 'auto') return 'Auto Detect';
    const lang = SUPPORTED_LANGUAGES.find((l) => l.code === code);
    return lang ? lang.name : code.toUpperCase();
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Translation copied successfully');
  };

  const handleClearAll = () => {
    onClearAllHistory();
    setShowConfirmClear(false);
    toast.success('Translation history cleared successfully');
  };

  const filteredHistory = history.filter(
    (item) =>
      item.originalText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.translatedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLanguageName(item.sourceLang).toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLanguageName(item.targetLang).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Header toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-800 dark:text-white mb-1 tracking-tight">
            Translation History
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {history.length === 0
              ? 'No translations recorded'
              : `Showing ${filteredHistory.length} of ${history.length} items`}
          </p>
        </div>

        {/* Search & Actions */}
        {history.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search history..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-white text-sm focus:border-brand-purple focus:outline-none transition-colors"
              />
            </div>

            {/* Clear All Button */}
            <div className="relative w-full sm:w-auto flex justify-end">
              {showConfirmClear ? (
                <div className="flex items-center gap-1.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 p-1 rounded-xl">
                  <button
                    onClick={handleClearAll}
                    className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-bold transition-all duration-200"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setShowConfirmClear(false)}
                    className="px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-xs font-semibold transition-all duration-200"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowConfirmClear(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2 border border-red-200/50 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/10 text-red-500 rounded-xl text-xs font-semibold transition-all duration-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear All
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* History List */}
      {history.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-indigo/10 to-brand-purple/10 flex items-center justify-center text-brand-purple mb-4">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">
            History is Empty
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
            Your translations will be saved here automatically for offline search and reuse.
          </p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center flex flex-col items-center justify-center">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">
            No matches found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try searching for another word or language pair.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="glass-panel rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-white/20 dark:border-white/5 hover:border-brand-purple/10 transition-all duration-200"
            >
              {/* Left Column: Source and Target text brief */}
              <div className="flex-grow min-w-0">
                {/* Languages and Timestamp */}
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
                  <span>{getLanguageName(item.sourceLang)}</span>
                  <ArrowRight className="w-3 h-3 text-slate-300" />
                  <span className="text-brand-purple">{getLanguageName(item.targetLang)}</span>
                  <span className="normal-case font-normal text-slate-400 ml-2">
                    {new Date(item.timestamp).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                {/* Texts grid */}
                <div className="grid sm:grid-cols-2 gap-2 text-sm leading-relaxed">
                  <div className="truncate text-slate-700 dark:text-slate-300">
                    <span className="text-xs text-slate-400 font-semibold select-none mr-1.5">SRC:</span>
                    {item.originalText}
                  </div>
                  <div className="truncate text-slate-900 dark:text-slate-100 font-medium">
                    <span className="text-xs text-brand-purple/70 font-semibold select-none mr-1.5">TRN:</span>
                    {item.translatedText}
                  </div>
                </div>
              </div>

              {/* Right Column: Actions */}
              <div className="flex items-center gap-1.5 shrink-0 self-end md:self-auto border-t md:border-t-0 border-slate-100 dark:border-slate-800/40 pt-2.5 md:pt-0">
                <button
                  onClick={() => onSelectTranslation(item.originalText, item.sourceLang, item.targetLang)}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-brand-indigo hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-purple dark:text-indigo-400 dark:hover:text-purple-300 transition-all duration-200"
                  title="Load in Translator"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Load
                </button>
                <button
                  onClick={() => handleCopy(item.translatedText)}
                  className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
                  title="Copy Translation"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteHistory(item.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/10 transition-all duration-200"
                  title="Delete Entry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
