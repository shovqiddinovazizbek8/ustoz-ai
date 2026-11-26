import React, { useEffect } from 'react';
import { Check, SlidersHorizontal, Square, Volume2, X } from 'lucide-react';
import { TUTOR_VOICE_OPTIONS } from '../lib/voiceSettings';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage, TutorVoiceName } from '../types';

interface VoiceSettingsModalProps {
  open: boolean;
  onClose: () => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: (next: boolean) => void;
  selectedVoice: TutorVoiceName;
  onSelectVoice: (voice: TutorVoiceName) => void;
  previewingVoice: TutorVoiceName | null;
  onPreviewVoice: (voice: TutorVoiceName, sampleText: string) => void;
  language: AppLanguage;
  t: TranslationDictionary;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  open,
  onClose,
  autoSpeak,
  onToggleAutoSpeak,
  selectedVoice,
  onSelectVoice,
  previewingVoice,
  onPreviewVoice,
  language,
  t,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="voice-settings-dialog-title"
        data-testid="voice-settings-modal"
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 flex items-center justify-center shrink-0 mt-0.5">
              <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2
                id="voice-settings-dialog-title"
                className="text-base font-bold text-zinc-950 dark:text-white"
              >
                {t.voiceSettingsTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                {t.voiceSettingsSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="voice-settings-close-btn"
            aria-label={t.voiceDoneBtn}
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Auto-play TTS toggle card */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-4 flex items-center justify-between gap-4">
            <div className="min-w-0 space-y-0.5">
              <p className="text-sm font-semibold text-zinc-950 dark:text-white">
                {t.voiceAutoPlayTitle}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {t.voiceAutoPlayDesc}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoSpeak}
              aria-label={t.voiceAutoPlayTitle}
              data-testid="modal-auto-speak-toggle"
              onClick={() => onToggleAutoSpeak(!autoSpeak)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-2 focus:outline-blue-600 ${
                autoSpeak ? 'bg-blue-600' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                  autoSpeak ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Voice Model List */}
          <div className="space-y-2.5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                {t.voiceModelLabel}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                {t.voiceModelHint}
              </p>
            </div>

            <div className="space-y-2" data-testid="voice-model-list">
              {TUTOR_VOICE_OPTIONS.map((voice) => {
                const isSelected = selectedVoice === voice.id;
                const isPreviewing = previewingVoice === voice.id;
                return (
                  <div
                    key={voice.id}
                    className={`rounded-xl border p-3.5 transition-colors flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/60 dark:bg-blue-950/30'
                        : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/40 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <button
                      type="button"
                      data-testid={`select-voice-${voice.id}`}
                      aria-pressed={isSelected}
                      onClick={() => onSelectVoice(voice.id)}
                      className="flex-1 min-w-0 text-left space-y-1 focus:outline-none"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-zinc-950 dark:text-white">
                          {voice.name}
                        </span>
                        <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                          {voice.genderLabel[language]}
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                          {voice.toneTag[language]}
                        </span>
                        {isSelected && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                            <Check className="w-3 h-3" />
                            <span>{t.voiceSelectedLabel}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {voice.description[language]}
                      </p>
                    </button>

                    <button
                      type="button"
                      data-testid={`preview-voice-${voice.id}`}
                      onClick={() =>
                        onPreviewVoice(voice.id, voice.samplePhrase[language])
                      }
                      className={`shrink-0 min-h-[32px] px-2.5 py-1 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                        isPreviewing
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      {isPreviewing ? (
                        <>
                          <Square className="w-3 h-3" />
                          <span>{t.voicePreviewingBtn}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          <span>{t.voicePreviewBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 flex items-center justify-end">
          <button
            type="button"
            data-testid="voice-settings-done-btn"
            onClick={onClose}
            className="min-h-[38px] px-5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
          >
            {t.voiceDoneBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
