import React, { useState } from 'react';
import { Trash2, Copy, Search, ArrowRight, BookOpen, ExternalLink } from 'lucide-react';
import { useToast } from './ui/Toast';
import { SUPPORTED_LANGUAGES } from '../utils/languages';

export interface FavoriteItem {
  id: string;
  originalText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
}

interface FavoritesPageProps {
  favorites: FavoriteItem[];
  onRemoveFavorite: (id: string) => void;
  onSelectTranslation: (originalText: string, sourceLang: string, targetLang: string) => void;
}

export const FavoritesPage: React.FC<FavoritesPageProps> = ({
  favorites,
  onRemoveFavorite,
  onSelectTranslation,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredFavorites = favorites.filter(
    (item) =>
      item.originalText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.translatedText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLanguageName(item.sourceLang).toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLanguageName(item.targetLang).toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl text-slate-800 dark:text-white mb-1 tracking-tight">
            Favorite Translations
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            You have {favorites.length} saved translations
          </p>
        </div>

        {/* Search */}
        {favorites.length > 0 && (
          <div className="relative max-w-sm w-full md:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search favorites..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-white text-sm focus:border-brand-purple focus:outline-none transition-colors"
            />
          </div>
        )}
      </div>

      {/* Favorites List */}
      {favorites.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-indigo/10 to-brand-purple/10 flex items-center justify-center text-brand-purple mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">
            No Favorites Saved Yet
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
            Star important translations while translating to save them in this list.
          </p>
        </div>
      ) : filteredFavorites.length === 0 ? (
        <div className="glass-panel rounded-2xl p-8 text-center flex flex-col items-center justify-center">
          <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">
            No matches found
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Try searching for a different word or language.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filteredFavorites.map((item) => (
            <div
              key={item.id}
              className="glass-panel rounded-2xl p-5 md:p-6 flex flex-col gap-4 border border-white/20 dark:border-white/5 hover:scale-[1.005] hover:border-brand-purple/20 transition-all duration-300"
            >
              {/* Header: Languages and Date */}
              <div className="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-lg">
                    {getLanguageName(item.sourceLang)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="px-2.5 py-1 bg-brand-purple/10 text-brand-purple rounded-lg">
                    {getLanguageName(item.targetLang)}
                  </span>
                </div>
                <span>
                  {new Date(item.timestamp).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>

              {/* Translation Display */}
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800/40">
                  <div className="text-xs text-slate-400 dark:text-slate-500 font-medium mb-1">Original Text</div>
                  <p className="text-slate-800 dark:text-slate-200 text-sm whitespace-pre-wrap leading-relaxed">
                    {item.originalText}
                  </p>
                </div>
                <div className="bg-gradient-to-r from-brand-indigo/5 to-brand-purple/5 p-4 rounded-xl border border-brand-purple/5">
                  <div className="text-xs text-brand-purple/70 dark:text-purple-400 font-medium mb-1">Translation</div>
                  <p className="text-slate-900 dark:text-white text-sm font-medium whitespace-pre-wrap leading-relaxed">
                    {item.translatedText}
                  </p>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/50 pt-4 mt-1">
                <button
                  onClick={() => onSelectTranslation(item.originalText, item.sourceLang, item.targetLang)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-brand-indigo hover:text-brand-purple dark:text-indigo-400 dark:hover:text-purple-300 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Load in Translator
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(item.translatedText)}
                    className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
                    title="Copy Translation"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onRemoveFavorite(item.id)}
                    className="p-2 rounded-xl text-red-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all duration-200"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
