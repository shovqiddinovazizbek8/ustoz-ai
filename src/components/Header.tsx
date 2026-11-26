import React from 'react';
import { BookOpen, GraduationCap, Home, Shield, User as UserIcon, Sun, Moon, Monitor } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { LANGUAGE_OPTIONS, type TranslationDictionary } from '../lib/i18n';
import type { AppLanguage, ThemeMode } from '../types';

export type NavTab = 'home' | 'books' | 'lessons' | 'profile' | 'admin';

interface HeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  isAdmin: boolean;
  t: TranslationDictionary;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  language,
  onChangeLanguage,
  theme,
  onChangeTheme,
  isAdmin,
  t,
}) => {
  const navItems: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: t.navHome, icon: <Home className="w-4 h-4" /> },
    { id: 'books', label: t.navBooks, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'lessons', label: t.navLessons, icon: <GraduationCap className="w-4 h-4" /> },
    { id: 'profile', label: t.navProfile, icon: <UserIcon className="w-4 h-4" /> },
  ];

  if (isAdmin) {
    navItems.push({ id: 'admin', label: t.navAdmin, icon: <Shield className="w-4 h-4" /> });
  }

  const nextTheme = (): ThemeMode => {
    if (theme === 'light') return 'dark';
    if (theme === 'dark') return 'system';
    return 'light';
  };

  const themeIcon =
    theme === 'light' ? (
      <Sun className="w-4 h-4" />
    ) : theme === 'dark' ? (
      <Moon className="w-4 h-4" />
    ) : (
      <Monitor className="w-4 h-4" />
    );

  const themeText =
    theme === 'light' ? t.themeLight : theme === 'dark' ? t.themeDark : t.themeSystem;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className="text-left focus-visible:outline-2 focus-visible:outline-blue-600 rounded-lg whitespace-nowrap shrink-0"
          >
            <BrandMark />
          </button>

          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 ${
                    active
                      ? 'border-blue-600 dark:border-blue-400 text-zinc-950 dark:text-white'
                      : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <label htmlFor="header-language-select" className="sr-only">
              {t.languageLabel}
            </label>
            <select
              id="header-language-select"
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as AppLanguage)}
              className="h-9 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-xs font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onChangeTheme(nextTheme())}
              aria-label={`${t.themeLabel}: ${themeText}`}
              title={`${t.themeLabel}: ${themeText}`}
              className="h-9 px-3 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              {themeIcon}
              <span className="hidden sm:inline">{themeText}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom bar strictly <= 15% viewport height */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-sm px-2 py-1.5 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[44px] px-3 py-1 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
