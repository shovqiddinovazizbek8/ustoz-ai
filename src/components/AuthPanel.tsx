import React from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import type { TranslationDictionary } from '../lib/i18n';

interface AuthPanelProps {
  onGoogleSignIn: () => Promise<void>;
  onAppleSignIn: () => Promise<void>;
  onEnterPreview: () => void;
  hidePreviewLink?: boolean;
  loadingProvider: 'google' | 'apple' | null;
  authError: string | null;
  t: TranslationDictionary;
}

export const AuthPanel: React.FC<AuthPanelProps> = ({
  onGoogleSignIn,
  onAppleSignIn,
  onEnterPreview,
  hidePreviewLink = false,
  loadingProvider,
  authError,
  t,
}) => {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-5">
      <div className="space-y-1.5">
        <h2 className="text-xl font-semibold text-zinc-950 dark:text-white">
          {t.signInTitle}
        </h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {t.signInSubtitle}
        </p>
      </div>

      {authError && (
        <div
          role="alert"
          className="p-3 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-sm flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{authError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => void onGoogleSignIn()}
          disabled={loadingProvider !== null}
          className="min-h-[44px] px-4 py-2.5 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-medium text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <span>{loadingProvider === 'google' ? '...' : t.signInGoogle}</span>
        </button>

        <button
          type="button"
          onClick={() => void onAppleSignIn()}
          disabled={loadingProvider !== null}
          className="min-h-[44px] px-4 py-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 text-zinc-950 dark:text-white font-medium text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
        >
          <span>{loadingProvider === 'apple' ? '...' : t.signInApple}</span>
        </button>
      </div>

      <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.appleSetupHint}</p>
        {!hidePreviewLink && (
          <button
            type="button"
            onClick={onEnterPreview}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>{t.demoPreviewBtn}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
