import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { TranslatorPage } from './components/TranslatorPage';
import { HistoryPage } from './components/HistoryPage';
import type { HistoryItem } from './components/HistoryPage';
import { FavoritesPage } from './components/FavoritesPage';
import type { FavoriteItem } from './components/FavoritesPage';
import { AboutPage } from './components/AboutPage';
import { ToastProvider } from './components/ui/Toast';

const AppContent: React.FC = () => {
  const [activePage, setActivePage] = useState<string>('home');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const savedHistory = localStorage.getItem('bhavasetu_history');
    if (savedHistory) {
      try {
        return JSON.parse(savedHistory);
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
    return [];
  });
  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => {
    const savedFavorites = localStorage.getItem('bhavasetu_favorites');
    if (savedFavorites) {
      try {
        return JSON.parse(savedFavorites);
      } catch (e) {
        console.error('Failed to parse favorites', e);
      }
    }
    return [];
  });
  const [selectedTranslation, setSelectedTranslation] = useState<{
    originalText: string;
    sourceLang: string;
    targetLang: string;
  } | null>(null);

  // Sync theme class with darkMode state
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Sync History to localStorage
  const handleAddHistory = (item: Omit<HistoryItem, 'id' | 'timestamp'>) => {
    setHistory((prev) => {
      // Remove existing duplicates to keep history clean and push to top
      const filtered = prev.filter(
        (h) =>
          !(
            h.originalText.trim().toLowerCase() === item.originalText.trim().toLowerCase() &&
            h.sourceLang === item.sourceLang &&
            h.targetLang === item.targetLang
          )
      );
      
      const newHistory: HistoryItem = {
        ...item,
        id: Math.random().toString(36).substring(2, 9),
        timestamp: Date.now(),
      };
      
      const updated = [newHistory, ...filtered].slice(0, 50); // limit to 50 items
      localStorage.setItem('bhavasetu_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((h) => h.id !== id);
      localStorage.setItem('bhavasetu_history', JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearAllHistory = () => {
    setHistory([]);
    localStorage.removeItem('bhavasetu_history');
  };

  // Sync Favorites to localStorage
  const handleAddFavorite = (item: Omit<FavoriteItem, 'id' | 'timestamp'>) => {
    setFavorites((prev) => {
      const newFav: FavoriteItem = {
        ...item,
        id: Math.random().toString(36).substring(2, 9),
        timestamp: Date.now(),
      };
      const updated = [newFav, ...prev];
      localStorage.setItem('bhavasetu_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const handleRemoveFavorite = (id: string) => {
    setFavorites((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      localStorage.setItem('bhavasetu_favorites', JSON.stringify(updated));
      return updated;
    });
  };

  // Select translation helper to route back to home page
  const handleSelectTranslation = (
    originalText: string,
    sourceLang: string,
    targetLang: string
  ) => {
    setSelectedTranslation({ originalText, sourceLang, targetLang });
    setActivePage('home');
  };

  return (
    <div className="min-h-screen relative bg-gradient-to-tr from-indigo-50/30 via-slate-50 to-cyan-50/30 dark:from-[#070b19] dark:via-[#0f172a] dark:to-[#090d16] text-slate-800 dark:text-slate-100 flex flex-col transition-all duration-300">
      {/* Background Decorative Blur Orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[10%] left-[5%] w-72 h-72 rounded-full bg-brand-indigo/15 dark:bg-brand-indigo/10 blur-[120px] animate-glow" />
        <div className="absolute bottom-[20%] right-[5%] w-96 h-96 rounded-full bg-brand-purple/20 dark:bg-brand-purple/10 blur-[130px] animate-glow" />
        <div className="absolute top-[40%] right-[30%] w-60 h-60 rounded-full bg-brand-cyan/15 dark:bg-brand-cyan/8 blur-[100px] animate-glow" />
      </div>

      {/* Main Navbar */}
      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* Content wrapper */}
      <main className="flex-grow z-10 relative pb-16">
        {activePage === 'home' && (
          <TranslatorPage
            favorites={favorites}
            onAddFavorite={handleAddFavorite}
            onRemoveFavorite={handleRemoveFavorite}
            onAddHistory={handleAddHistory}
            selectedTranslation={selectedTranslation}
            clearSelectedTranslation={() => setSelectedTranslation(null)}
          />
        )}
        {activePage === 'history' && (
          <HistoryPage
            history={history}
            onDeleteHistory={handleDeleteHistory}
            onClearAllHistory={handleClearAllHistory}
            onSelectTranslation={handleSelectTranslation}
          />
        )}
        {activePage === 'favorites' && (
          <FavoritesPage
            favorites={favorites}
            onRemoveFavorite={handleRemoveFavorite}
            onSelectTranslation={handleSelectTranslation}
          />
        )}
        {activePage === 'about' && <AboutPage />}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
