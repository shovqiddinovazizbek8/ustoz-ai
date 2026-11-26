import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  AudioWaveform,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Mic,
  PauseCircle,
  Play,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  filterVoiceCommands,
  type VoiceCommandCategory,
  type VoiceCommandItem,
} from '../lib/voiceCommands';
import type { TranslationDictionary } from '../lib/i18n';
import type { AppLanguage } from '../types';

interface VoiceCommandsModalProps {
  open: boolean;
  onClose: () => void;
  language: AppLanguage;
  voiceActive: boolean;
  onExecuteCommand: (command: VoiceCommandItem, spokenPhrase: string) => void;
  t: TranslationDictionary;
}

const WAVEFORM_HEIGHTS = [8, 16, 24, 14, 28, 20, 12, 22, 10];

export const VoiceCommandsModal: React.FC<VoiceCommandsModalProps> = ({
  open,
  onClose,
  language,
  voiceActive,
  onExecuteCommand,
  t,
}) => {
  const [category, setCategory] = useState<'all' | VoiceCommandCategory>('all');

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

  const filteredCommands = useMemo(() => filterVoiceCommands(category), [category]);

  if (!open) return null;

  const categoryLabel = (cat: VoiceCommandCategory): string => {
    switch (cat) {
      case 'navigation':
        return t.voiceCommandsCatNavigation;
      case 'study':
        return t.voiceCommandsCatStudy;
      case 'controls':
      default:
        return t.voiceCommandsCatControls;
    }
  };

  const renderCueIcon = (cue: VoiceCommandItem['visualCue']) => {
    switch (cue) {
      case 'repeat':
        return <RotateCcw className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'sparkles':
        return <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'book':
        return <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
      case 'help':
        return <HelpCircle className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'pause':
        return <PauseCircle className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />;
      case 'stop':
        return <Square className="w-4 h-4 text-zinc-700 dark:text-zinc-300 shrink-0" />;
      case 'mic':
      default:
        return <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />;
    }
  };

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
        aria-labelledby="voice-commands-dialog-title"
        data-testid="voice-commands-modal"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 flex items-center justify-center shrink-0 mt-0.5">
              <AudioWaveform className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="min-w-0">
              <h2
                id="voice-commands-dialog-title"
                className="text-base font-bold text-zinc-950 dark:text-white"
              >
                {t.voiceCommandsTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                {t.voiceCommandsSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="voice-commands-close-btn"
            aria-label={t.voiceDoneBtn}
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Visual Live Speech Flow Diagram */}
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                {t.voiceCommandsFlowTitle}
              </h3>
              <div
                aria-hidden="true"
                className="flex items-center gap-0.5 h-5 px-2 rounded border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
              >
                {WAVEFORM_HEIGHTS.map((h, idx) => (
                  <span
                    key={idx}
                    className="w-0.5 rounded-full bg-blue-600/80 dark:bg-blue-400/80"
                    style={{ height: `${Math.max(4, Math.round(h * 0.5))}px` }}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
                </div>
                <p className="text-xs font-semibold text-zinc-950 dark:text-white tabular-nums">
                  {t.voiceCommandsStep1Title}
                </p>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {t.voiceCommandsStep1Desc}
                </p>
              </div>

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
                </div>
                <p className="text-xs font-semibold text-zinc-950 dark:text-white tabular-nums">
                  {t.voiceCommandsStep2Title}
                </p>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {t.voiceCommandsStep2Desc}
                </p>
              </div>

              <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Volume2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-xs font-semibold text-zinc-950 dark:text-white tabular-nums">
                  {t.voiceCommandsStep3Title}
                </p>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {t.voiceCommandsStep3Desc}
                </p>
              </div>
            </div>
          </div>

          {/* Category Filters */}
          <div
            role="tablist"
            aria-label={t.voiceCommandsTitle}
            className="flex flex-wrap items-center gap-1.5"
          >
            {(
              [
                { id: 'all', label: t.voiceCommandsFilterAll },
                { id: 'navigation', label: t.voiceCommandsCatNavigation },
                { id: 'study', label: t.voiceCommandsCatStudy },
                { id: 'controls', label: t.voiceCommandsCatControls },
              ] as const
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`voice-cmd-filter-${tab.id}`}
                  onClick={() => setCategory(tab.id)}
                  className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-zinc-950 dark:bg-white text-white dark:text-zinc-950'
                      : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Commands Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="voice-commands-list">
            {filteredCommands.map((cmd) => {
              const phrases = cmd.phrases[language];
              const primaryPhrase = phrases[0] || '';
              const isControlOnly =
                cmd.action === 'interrupt' ||
                cmd.action === 'mute_toggle' ||
                cmd.action === 'stop_voice';
              const canTryNow = !isControlOnly || voiceActive;

              return (
                <article
                  key={cmd.id}
                  data-testid={`voice-cmd-card-${cmd.id}`}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/50 p-3.5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {renderCueIcon(cmd.visualCue)}
                        <h4 className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                          {cmd.title[language]}
                        </h4>
                      </div>
                      <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 whitespace-nowrap shrink-0">
                        {categoryLabel(cmd.category)}
                      </span>
                    </div>

                    <div className="rounded-lg bg-zinc-100/80 dark:bg-zinc-900 px-3 py-2 text-xs text-zinc-900 dark:text-zinc-100 leading-relaxed">
                      <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mr-1.5">
                        {t.voiceCommandsSayLabel}:
                      </span>
                      <span className="font-medium">
                        {phrases.map((p) => `“${p}”`).join(' · ')}
                      </span>
                    </div>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {cmd.effect[language]}
                    </p>
                  </div>

                  <div className="flex items-center justify-end pt-2 border-t border-zinc-100 dark:border-zinc-800/80">
                    {canTryNow ? (
                      <button
                        type="button"
                        data-testid={`voice-cmd-try-${cmd.id}`}
                        onClick={() => onExecuteCommand(cmd, primaryPhrase)}
                        className="min-h-[34px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium text-zinc-900 dark:text-zinc-100 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                      >
                        <Play className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                        <span>{t.voiceCommandsTryBtn}</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {t.voiceCommandsLiveOnlyHint}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Helpful Hint */}
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {t.voiceCommandsTip}
          </p>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-950/60 flex items-center justify-end">
          <button
            type="button"
            data-testid="voice-commands-done-btn"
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
