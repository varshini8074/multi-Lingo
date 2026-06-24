import React from 'react';
import { Languages, Shield, Zap, Sparkles, Cpu, Award } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const features = [
    {
      icon: <Zap className="w-5 h-5 text-amber-500" />,
      title: 'Instant Translation',
      description: 'Break down language barriers with fast, responsive translations across 21 global languages.',
    },
    {
      icon: <Sparkles className="w-5 h-5 text-purple-500" />,
      title: 'Smart Suggestions',
      description: 'Receive common alternate translations, synonyms, and phrase matches dynamically as you type.',
    },
    {
      icon: <Cpu className="w-5 h-5 text-brand-cyan" />,
      title: 'Auto-Language Detection',
      description: 'Let the system figure out the source language automatically using neural machine translation markers.',
    },
    {
      icon: <Languages className="w-5 h-5 text-brand-indigo" />,
      title: 'Pronunciation Guide',
      description: 'Phonetic helper shows you how to speak translations aloud, matching native speech rhythms.',
    },
    {
      icon: <Shield className="w-5 h-5 text-brand-emerald" />,
      title: 'Private & Secure',
      description: 'Your search history, translation details, and favorite bookmarks are stored safely and locally inside your browser.',
    },
    {
      icon: <Award className="w-5 h-5 text-rose-500" />,
      title: 'TTS & PDF Export',
      description: 'Hear translation audios in multiple voices, and export translations directly as plain text or structured PDF files.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fadeIn">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="font-display font-bold text-4xl md:text-5xl text-slate-800 dark:text-white mb-4 tracking-tight">
          About <span className="bg-gradient-to-r from-orange-500 via-brand-purple to-brand-indigo bg-clip-text text-transparent">BhavaSetu</span>
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 max-w-xl mx-auto">
          BhavaSetu is an advanced, production-grade AI language translation tool built to provide frictionless, premium cross-lingual communication.
        </p>
      </div>

      {/* Grid of details */}
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {features.map((feat, index) => (
          <div
            key={index}
            className="glass-panel p-6 rounded-2xl flex gap-4 hover:scale-[1.01] hover:border-brand-purple/20 transition-all duration-300"
          >
            <div className="flex-shrink-0 p-3 bg-slate-100 dark:bg-slate-900 rounded-xl h-fit">
              {feat.icon}
            </div>
            <div>
              <h3 className="font-semibold text-lg text-slate-800 dark:text-white mb-1">
                {feat.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {feat.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Technical architecture card */}
      <div className="glass-panel p-8 rounded-2xl mb-12 text-center md:text-left">
        <h3 className="font-display font-bold text-2xl text-slate-800 dark:text-white mb-4">
          Technical Architecture
        </h3>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
          BhavaSetu is engineered as a highly optimized Client-Side Single Page Application (SPA). It integrates React 19, TypeScript, and Tailwind CSS v4 to achieve lightning-fast loading speeds and responsive layouts. The styling utilizes glassmorphic cards, custom backdrop blurs, and Framer Motion transitions for a commercial SaaS aesthetic.
        </p>
        <div className="flex flex-wrap justify-center md:justify-start gap-3">
          {['React 19', 'TypeScript', 'Tailwind CSS v4', 'Framer Motion', 'Google Translate API', 'Local Storage', 'jsPDF'].map((tech) => (
            <span
              key={tech}
              className="px-3.5 py-1.5 bg-slate-100 dark:bg-slate-900 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 border border-slate-200/50 dark:border-slate-800"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Section */}
      <div className="text-center py-6 border-t border-slate-200/50 dark:border-slate-800">
        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
          Developed by Ganapati & Antigravity
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wider font-semibold">
          CodeAlpha Artificial Intelligence Internship Project
        </p>
      </div>
    </div>
  );
};
