import React, { useEffect, useState } from 'react';
import type { AvatarExpression, PersonaState } from '../types';

/**
 * Isolated integration contract so an external 3D rig or viseme lip-sync engine
 * can be attached without modifying lesson orchestration.
 */
export interface AvatarLipSyncDriver {
  provider: 'amplitude-cadence' | 'external-viseme-api';
  amplitude: number;
  speaking: boolean;
}

interface TutorAvatarProps {
  speaking: boolean;
  listening: boolean;
  thinking: boolean;
  personaState: PersonaState;
  expression: AvatarExpression;
  amplitude: number;
  personaLabel: string;
  stateLabel: string;
  lipSyncDriver?: AvatarLipSyncDriver;
}

export const TutorAvatar: React.FC<TutorAvatarProps> = ({
  speaking,
  listening,
  thinking,
  personaState,
  expression,
  amplitude,
  personaLabel,
  stateLabel,
  lipSyncDriver,
}) => {
  const [imgError, setImgError] = useState(false);
  const [syntheticPulse, setSyntheticPulse] = useState(0);

  // Subtle speaking cadence when text-mode or audio is playing without mic PCM amplitude
  useEffect(() => {
    if (!speaking) {
      setSyntheticPulse(0);
      return;
    }
    const timer = window.setInterval(() => {
      setSyntheticPulse(0.25 + Math.random() * 0.65);
    }, 120);
    return () => window.clearInterval(timer);
  }, [speaking]);

  const activeLevel = lipSyncDriver
    ? lipSyncDriver.amplitude
    : Math.max(amplitude, speaking ? syntheticPulse : 0);

  const ringBorder =
    personaState === 'firm_concise'
      ? 'border-zinc-900 dark:border-zinc-100'
      : personaState === 'focused_diagnostic'
        ? 'border-blue-600 dark:border-blue-400'
        : 'border-zinc-300 dark:border-zinc-700';

  const expressionTone =
    expression === 'pleased'
      ? 'brightness-105 contrast-100'
      : expression === 'strict'
        ? 'contrast-105 saturate-90'
        : expression === 'attentive'
          ? 'contrast-102'
          : 'brightness-100';

  const motionClass = speaking
    ? 'animate-ustoz-speaking'
    : 'animate-ustoz-breathe';

  const mouthScaleY = 0.2 + Math.min(1, activeLevel) * 0.9;

  return (
    <div className="flex flex-col gap-3">
      <div
        className={`relative rounded-xl overflow-hidden border ${ringBorder} bg-zinc-950 aspect-[4/5] max-h-[340px] w-full mx-auto select-none transition-colors duration-200`}
        data-testid="tutor-avatar"
        data-speaking={String(speaking)}
        data-listening={String(listening)}
        data-persona={personaState}
      >
        <div
          className={`w-full h-full ${motionClass} transition-transform duration-150`}
          style={{
            transform: speaking
              ? `scale(${1 + activeLevel * 0.015})`
              : undefined,
          }}
        >
          {!imgError ? (
            <img
              src="/assets/ustoz-avatar.jpg"
              alt="Ustoz AI tutor"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover object-top ${expressionTone} transition-all duration-200`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-200 text-sm">
              Ustoz AI Tutor
            </div>
          )}

          {/* Subtle periodic natural blink shading aligned over eye region */}
          <div
            aria-hidden="true"
            className="animate-ustoz-blink pointer-events-none absolute left-[38%] top-[27%] w-[26%] h-[4.5%] rounded-full bg-stone-800/35 blur-[1px]"
          />
        </div>

        {/* Measured bottom scrim for legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

        {/* Live state & audio lip-sync cadence bar */}
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 text-white">
          <div className="min-w-0">
            <p className="text-xs text-zinc-300 truncate">{personaLabel}</p>
            <p className="text-sm font-medium truncate">{stateLabel}</p>
          </div>

          <div
            aria-hidden="true"
            className="flex items-end gap-1 h-5 shrink-0 px-2 py-1 rounded-md bg-black/55 border border-white/10"
          >
            {[0.55, 1, 0.75, 0.45].map((weight, idx) => {
              const barH = speaking
                ? Math.max(20, Math.round(mouthScaleY * weight * 100))
                : listening
                  ? 38
                  : thinking
                    ? 28
                    : 18;
              return (
                <span
                  key={idx}
                  className={`w-1 rounded-full transition-all duration-100 ${
                    speaking
                      ? 'bg-blue-400'
                      : listening
                        ? 'bg-emerald-400'
                        : 'bg-zinc-400'
                  }`}
                  style={{ height: `${Math.min(100, barH)}%` }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
