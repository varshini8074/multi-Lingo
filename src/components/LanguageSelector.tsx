import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, Sparkles } from 'lucide-react';
import { SUPPORTED_LANGUAGES } from '../utils/languages';

interface LanguageSelectorProps {
  value: string;
  onChange: (value: string) => void;
  excludeCode?: string;
  includeAuto?: boolean;
  autoLanguageDetected?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  value,
  onChange,
  excludeCode,
  includeAuto = false,
  autoLanguageDetected,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  const languages = SUPPORTED_LANGUAGES.filter(lang => lang.code !== excludeCode);
  
  const filteredLanguages = languages.filter(lang =>
    lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lang.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getLanguageName = (code: string) => {
    if (code === 'auto') {
      if (autoLanguageDetected) {
        const detected = SUPPORTED_LANGUAGES.find(l => l.code === autoLanguageDetected);
        return `Auto Detect (${detected ? detected.name : autoLanguageDetected})`;
      }
      return 'Auto Detect';
    }
    const lang = SUPPORTED_LANGUAGES.find(l => l.code === code);
    return lang ? `${lang.name} (${lang.nativeName})` : code.toUpperCase();
  };

  const handleSelect = (code: string) => {
    onChange(code);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Dropdown Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => {
            const next = !prev;
            if (!next) {
              setSearchQuery('');
            }
            return next;
          });
        }}
        className="flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-white/70 hover:bg-white dark:bg-slate-900/60 dark:hover:bg-slate-950 font-semibold text-sm text-slate-700 hover:text-brand-purple dark:text-slate-200 dark:hover:text-purple-400 focus:outline-none transition-all duration-200 shadow-sm cursor-pointer min-w-[140px]"
      >
        <span className="truncate">{getLanguageName(value)}</span>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-brand-purple' : ''}`} />
      </button>

      {/* Dropdown Options Popover */}
      {isOpen && (
        <div className="absolute left-0 mt-2 w-64 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xl z-50 animate-slideDown overflow-hidden flex flex-col max-h-[320px]">
          
          {/* Search Header */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-800/40 bg-transparent shrink-0">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                ref={searchInputRef}
                placeholder="Search languages..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-white text-xs focus:border-brand-purple focus:outline-none transition-all duration-200"
              />
            </div>
          </div>

          {/* Languages List */}
          <div className="overflow-y-auto flex-grow py-1">
            {/* Auto Detect option */}
            {includeAuto && (
              <button
                type="button"
                onClick={() => handleSelect('auto')}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors ${
                  value === 'auto' ? 'text-brand-purple bg-brand-purple/5 dark:bg-brand-purple/10' : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
                  Auto Detect Language
                </span>
                {value === 'auto' && <Check className="w-3.5 h-3.5" />}
              </button>
            )}

            {filteredLanguages.length === 0 ? (
              <div className="px-3.5 py-4 text-center text-xs text-slate-400 italic">
                No languages found
              </div>
            ) : (
              filteredLanguages.map((lang) => {
                const isSelected = value === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelect(lang.code)}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-left text-xs transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      isSelected
                        ? 'text-brand-purple font-bold bg-brand-purple/5 dark:bg-brand-purple/10'
                        : 'text-slate-700 dark:text-slate-300 font-medium'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span className="truncate">{lang.name}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal truncate mt-0.5">
                        {lang.nativeName} {lang.direction === 'rtl' ? '(RTL)' : ''}
                      </span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-brand-purple shrink-0 ml-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
