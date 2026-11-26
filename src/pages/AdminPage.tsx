import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import {
  adminAssignPlan,
  findUserByPublicId,
  listContactRequestsForAdmin,
  listRecentUsers,
  listSubscriptionLogs,
  savePlatformSettings,
  updateContactRequestStatus,
} from '../services/userService';
import type { TranslationDictionary } from '../lib/i18n';
import type {
  ContactRequest,
  PlatformSettings,
  SubscriptionLog,
  UserProfile,
} from '../types';

interface AdminPageProps {
  adminUid: string;
  settings: PlatformSettings;
  t: TranslationDictionary;
}

export const AdminPage: React.FC<AdminPageProps> = ({ adminUid, settings, t }) => {
  const [searchId, setSearchId] = useState('');
  const [foundUser, setFoundUser] = useState<UserProfile | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [durationDays, setDurationDays] = useState(30);
  const [recentUsers, setRecentUsers] = useState<UserProfile[]>([]);
  const [requests, setRequests] = useState<ContactRequest[]>([]);
  const [logs, setLogs] = useState<SubscriptionLog[]>([]);

  const [draftSettings, setDraftSettings] = useState<PlatformSettings>(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  const loadAdminData = async () => {
    try {
      const [u, r, l] = await Promise.all([
        listRecentUsers(25),
        listContactRequestsForAdmin(),
        listSubscriptionLogs(),
      ]);
      setRecentUsers(u);
      setRequests(r);
      setLogs(l);
    } catch {
      // handled gracefully in UI
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError(null);
    setFoundUser(null);
    try {
      const user = await findUserByPublicId(searchId);
      if (!user) {
        setSearchError(t.adminUserNotFound);
      } else {
        setFoundUser(user);
      }
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : 'Search failed.');
    }
  };

  const handlePlanChange = async (
    target: UserProfile,
    plan: 'free' | 'pro',
    action: 'assign_pro' | 'assign_free' | 'extend' | 'revoke'
  ) => {
    setActionMessage(null);
    try {
      await adminAssignPlan({
        actorUid: adminUid,
        targetUser: target,
        plan,
        durationDays: plan === 'pro' ? Math.max(1, durationDays) : 0,
        action,
      });
      const refreshed = await findUserByPublicId(target.publicId);
      if (refreshed) setFoundUser(refreshed);
      await loadAdminData();
      setActionMessage(`Updated ${target.publicId} -> ${plan.toUpperCase()}`);
    } catch (err) {
      setActionMessage(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(false);
    await savePlatformSettings(draftSettings);
    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 2500);
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-zinc-950 dark:text-white">{t.adminTitle}</h1>

      {/* Search User by 12-Digit ID */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <form onSubmit={(e) => void handleSearch(e)} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <label htmlFor="admin-search-id" className="sr-only">
              {t.adminSearchPlaceholder}
            </label>
            <input
              id="admin-search-id"
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder={t.adminSearchPlaceholder}
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 font-mono text-sm tabular-nums text-zinc-950 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="min-h-[40px] px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            {t.adminSearchBtn}
          </button>
        </form>

        {searchError && <p className="text-xs text-red-600 dark:text-red-400">{searchError}</p>}
        {actionMessage && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400">{actionMessage}</p>
        )}

        {foundUser && (
          <div className="p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-base font-bold tabular-nums text-zinc-950 dark:text-white">
                  {foundUser.publicId}
                </p>
                <p className="text-xs text-zinc-500">
                  {foundUser.displayName} · {foundUser.email} · Reg #{foundUser.registrationNumber}
                </p>
              </div>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                {foundUser.plan.toUpperCase()} ({foundUser.planSource})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="admin-duration-days" className="text-xs text-zinc-600 dark:text-zinc-400">
                {t.adminExtendDays}:
              </label>
              <input
                id="admin-duration-days"
                type="number"
                min={1}
                max={3650}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value) || 30)}
                className="w-24 h-9 px-2.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 font-mono text-xs tabular-nums"
              />
              <button
                type="button"
                onClick={() => void handlePlanChange(foundUser, 'pro', 'assign_pro')}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold"
              >
                {t.adminAssignPro}
              </button>
              <button
                type="button"
                onClick={() => void handlePlanChange(foundUser, 'pro', 'extend')}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 text-xs font-medium"
              >
                {t.adminExtendDays}
              </button>
              <button
                type="button"
                onClick={() => void handlePlanChange(foundUser, 'free', 'revoke')}
                className="min-h-[36px] px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-medium"
              >
                {t.adminRevoke}
              </button>
            </div>
          </div>
        )}

        {/* Recent Users Quick Table */}
        {recentUsers.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500">
                <tr>
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 pr-3">12-Digit ID</th>
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {recentUsers.map((u) => (
                  <tr key={u.uid}>
                    <td className="py-2 pr-3 font-mono tabular-nums">{u.registrationNumber}</td>
                    <td className="py-2 pr-3 font-mono tabular-nums">{u.publicId}</td>
                    <td className="py-2 pr-3">{u.displayName}</td>
                    <td className="py-2 pr-3 font-medium">{u.plan.toUpperCase()}</td>
                    <td className="py-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSearchId(u.publicId);
                          setFoundUser(u);
                        }}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Platform Settings */}
      <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
          {t.adminSettingsTitle}
        </h2>

        <form onSubmit={(e) => void handleSaveSettings(e)} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">Pro Monthly ($ USD)</span>
            <input
              type="number"
              min={0}
              value={draftSettings.proMonthlyPriceUsd}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, proMonthlyPriceUsd: Number(e.target.value) })
              }
              className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums"
            />
          </label>

          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">Pro Yearly ($ USD)</span>
            <input
              type="number"
              min={0}
              value={draftSettings.proYearlyPriceUsd}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, proYearlyPriceUsd: Number(e.target.value) })
              }
              className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums"
            />
          </label>

          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">{t.adminTelegramLabel}</span>
            <input
              type="text"
              value={draftSettings.telegramUsername}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, telegramUsername: e.target.value })
              }
              placeholder="ustoz_admin"
              className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
            />
          </label>

          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">Free Max Books</span>
            <input
              type="number"
              min={1}
              value={draftSettings.freeMaxBooks}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, freeMaxBooks: Number(e.target.value) })
              }
              className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums"
            />
          </label>

          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">Pro Max Books</span>
            <input
              type="number"
              min={1}
              value={draftSettings.proMaxBooks}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, proMaxBooks: Number(e.target.value) })
              }
              className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums"
            />
          </label>

          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">Top-100 Promo (Months)</span>
            <input
              type="number"
              min={0}
              value={draftSettings.promoTop100Months}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, promoTop100Months: Number(e.target.value) })
              }
              className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 tabular-nums"
            />
          </label>

          <label className="space-y-1">
            <span className="text-zinc-600 dark:text-zinc-400">{t.adminPassingScoreLabel}</span>
            <div className="flex items-center gap-2">
              <input
                data-testid="admin-passing-score-input"
                type="number"
                min={50}
                max={100}
                value={draftSettings.passingMasteryPercent ?? 95}
                onChange={(e) =>
                  setDraftSettings({
                    ...draftSettings,
                    passingMasteryPercent: Number(e.target.value),
                  })
                }
                className="w-full h-9 px-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 font-mono tabular-nums"
              />
              <span className="text-xs font-mono font-semibold text-zinc-500">%</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              {t.adminPassingScoreHint}
            </p>
          </label>

          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={draftSettings.promoEnabled}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, promoEnabled: e.target.checked })
                }
              />
              <span>Enable First 500 Registration Promotion</span>
            </label>

            <div className="flex items-center gap-3">
              {settingsSaved && (
                <span className="text-xs text-emerald-600 dark:text-emerald-400">
                  {t.adminSettingsSaved}
                </span>
              )}
              <button
                type="submit"
                className="min-h-[38px] px-4 py-2 rounded-lg bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold"
              >
                {t.adminSaveSettings}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Contact Requests & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
            {t.adminRequestsTitle}
          </h2>
          {requests.length === 0 ? (
            <p className="text-xs text-zinc-500">No pending requests.</p>
          ) : (
            <div className="space-y-2.5">
              {requests.map((req) => (
                <div
                  key={req.requestId}
                  className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 text-xs flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold tabular-nums">{req.publicId}</p>
                    <p className="text-zinc-500 truncate">
                      {req.requestedPlan} · {req.status} · {req.message}
                    </p>
                  </div>
                  {req.status === 'pending' && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await updateContactRequestStatus(req.requestId, 'approved');
                          await loadAdminData();
                        }}
                        className="px-2.5 py-1 rounded bg-emerald-600 text-white font-medium"
                      >
                        {t.adminApprove}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await updateContactRequestStatus(req.requestId, 'rejected');
                          await loadAdminData();
                        }}
                        className="px-2.5 py-1 rounded border border-zinc-300 dark:border-zinc-700"
                      >
                        {t.adminReject}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
          <h2 className="text-base font-semibold text-zinc-950 dark:text-white">
            {t.adminLogsTitle}
          </h2>
          {logs.length === 0 ? (
            <p className="text-xs text-zinc-500">No subscription events logged yet.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto text-xs">
              {logs.map((log) => (
                <div
                  key={log.logId}
                  className="py-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-mono tabular-nums">{log.targetPublicId}</p>
                    <p className="text-zinc-500 truncate">
                      {log.action} · {log.plan.toUpperCase()} ({log.durationDays}d)
                    </p>
                  </div>
                  <span className="text-zinc-400 truncate max-w-[140px]">{log.note}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
