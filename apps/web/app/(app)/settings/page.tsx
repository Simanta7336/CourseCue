'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  BookOpen,
  Bell,
  Chrome,
  Shield,
  Trash2,
  Copy,
  Check,
  KeyRound,
  Save,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ReminderPreferences } from '@coursecue/shared';

interface ExtensionTokenView {
  id: string;
  label: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
  is_active: boolean;
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<
    'profile' | 'academic' | 'reminders' | 'extension' | 'privacy'
  >('profile');

  // Profile
  const [displayName, setDisplayName] = useState('Alex Rivers');
  const [timezone, setTimezone] = useState('America/New_York');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Academic
  const [currentSemester, setCurrentSemester] = useState('Fall 2026');

  // Reminders
  const [reminders, setReminders] = useState<ReminderPreferences>({
    user_id: '',
    remind_7_days: false,
    remind_3_days: true,
    remind_1_day: true,
    remind_3_hours: true,
    updated_at: ''
  });

  // Browser Extension tokens
  const [tokens, setTokens] = useState<ExtensionTokenView[]>([]);
  const [newDeviceLabel, setNewDeviceLabel] = useState('My Chrome Browser');
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);
  const [isGeneratingToken, setIsGeneratingToken] = useState(false);

  // Delete Account
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [confirmDeleteText, setConfirmDeleteText] = useState('');

  // Status
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const showMessage = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const fetchSettings = async () => {
    try {
      const [authRes, remindersRes, tokensRes] = await Promise.all([
        fetch('/api/auth/session'),
        fetch('/api/settings/reminders'),
        fetch('/api/extension/token')
      ]);

      if (authRes.ok) {
        const aData = await authRes.json();
        if (aData.user) {
          setDisplayName(aData.user.displayName || 'Alex Rivers');
          setTimezone(aData.user.timezone || 'America/New_York');
        }
      }

      if (remindersRes.ok) {
        const rData = await remindersRes.json();
        if (rData.preferences) setReminders(rData.preferences);
      }

      if (tokensRes.ok) {
        const tData = await tokensRes.json();
        setTokens(tData.tokens || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: displayName.trim(), timezone: timezone.trim() })
      });
      if (res.ok) {
        showMessage('Profile updated successfully');
      } else {
        const data = await res.json();
        showMessage(data.error || 'Failed to save profile');
      }
    } catch (err) {
      console.error(err);
      showMessage('Network error saving profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSaveReminders = async (updated: Partial<ReminderPreferences>) => {
    const nextPrefs = { ...reminders, ...updated };
    setReminders(nextPrefs);
    try {
      await fetch('/api/settings/reminders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated)
      });
      showMessage('Reminder preferences updated');
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateExtensionToken = async () => {
    setIsGeneratingToken(true);
    try {
      const res = await fetch('/api/extension/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: newDeviceLabel.trim() || 'Chrome Extension' })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedToken(data.token);
        fetchSettings();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingToken(false);
    }
  };

  const handleRevokeToken = async (id: string) => {
    if (!window.confirm('Revoke access for this extension device?')) return;
    try {
      await fetch(`/api/extension/token?id=${id}`, { method: 'DELETE' });
      fetchSettings();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyToken = () => {
    if (!generatedToken) return;
    navigator.clipboard.writeText(generatedToken);
    setCopiedToken(true);
    setTimeout(() => setCopiedToken(false), 2500);
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    try {
      const res = await fetch('/api/account', { method: 'DELETE' });
      if (res.ok) {
        window.location.href = '/';
      } else {
        const data = await res.json();
        showMessage(data.error || 'Failed to delete account');
      }
    } catch (err) {
      console.error(err);
      showMessage('Network error while deleting account');
    } finally {
      setIsDeletingAccount(false);
      setConfirmDeleteText('');
    }
  };

  const menuItems = [
    { key: 'profile', label: 'Profile', icon: User },
    { key: 'academic', label: 'Academic Term', icon: BookOpen },
    { key: 'reminders', label: 'Reminders', icon: Bell },
    { key: 'extension', label: 'Browser Extension', icon: Chrome },
    { key: 'privacy', label: 'Privacy & Security', icon: Shield }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Manage your account preferences, browser extension connections, and reminders.
        </p>
      </div>

      {saveMessage && (
        <div className="rounded-lg bg-emerald-50 p-3 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
          {saveMessage}
        </div>
      )}

      {/* Tabs Navigation */}
      <div className="flex flex-col sm:flex-row gap-6">
        <aside className="w-full sm:w-56 space-y-1">
          {menuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveTab(item.key as typeof activeTab)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-left transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Tab Content Panel */}
        <div className="flex-1 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* PROFILE */}
          {activeTab === 'profile' && (
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-slate-800">
                Profile Information
              </h3>
              <div className="space-y-4 max-w-md">
                <Input
                  label="Display Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Academic Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  >
                    <optgroup label="North America">
                      <option value="America/New_York">Eastern Time (US & Canada)</option>
                      <option value="America/Chicago">Central Time (US & Canada)</option>
                      <option value="America/Denver">Mountain Time (US & Canada)</option>
                      <option value="America/Los_Angeles">Pacific Time (US & Canada)</option>
                      <option value="America/Anchorage">Alaska</option>
                      <option value="Pacific/Honolulu">Hawaii</option>
                      <option value="America/Toronto">Toronto</option>
                      <option value="America/Vancouver">Vancouver</option>
                    </optgroup>
                    <optgroup label="Europe & UK">
                      <option value="Europe/London">London / GMT</option>
                      <option value="Europe/Paris">Central European Time (Paris, Berlin, Rome)</option>
                      <option value="Europe/Helsinki">Eastern European Time (Helsinki, Athens)</option>
                      <option value="Europe/Dublin">Dublin</option>
                    </optgroup>
                    <optgroup label="Asia & Pacific">
                      <option value="Asia/Dhaka">Dhaka (BST)</option>
                      <option value="Asia/Kolkata">India Standard Time (IST)</option>
                      <option value="Asia/Singapore">Singapore (SGT)</option>
                      <option value="Asia/Tokyo">Tokyo / Japan (JST)</option>
                      <option value="Asia/Seoul">Seoul (KST)</option>
                      <option value="Asia/Shanghai">Beijing / Shanghai (CST)</option>
                      <option value="Asia/Dubai">Gulf Standard Time (Dubai)</option>
                    </optgroup>
                    <optgroup label="Australia & Oceania">
                      <option value="Australia/Sydney">Sydney / Melbourne (AEST)</option>
                      <option value="Australia/Perth">Perth (AWST)</option>
                      <option value="Pacific/Auckland">Auckland (NZST)</option>
                    </optgroup>
                    <optgroup label="Universal">
                      <option value="UTC">Coordinated Universal Time (UTC)</option>
                    </optgroup>
                  </select>
                  <p className="text-[11px] text-slate-400">
                    Dates and relative deadlines are interpreted anchored to this timezone.
                  </p>
                </div>
                <Button size="sm" onClick={handleSaveProfile} isLoading={isSavingProfile}>
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Profile Changes</span>
                </Button>
              </div>
            </div>
          )}

          {/* ACADEMIC */}
          {activeTab === 'academic' && (
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-slate-800">
                Academic Semester
              </h3>
              <div className="space-y-4 max-w-md">
                <Input
                  label="Current Active Semester"
                  value={currentSemester}
                  onChange={(e) => setCurrentSemester(e.target.value)}
                />
                <Button size="sm">Update Semester</Button>
              </div>
            </div>
          )}

          {/* REMINDERS */}
          {activeTab === 'reminders' && (
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-slate-800">
                Deadline Reminder Preferences
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose when you receive browser extension notifications for approaching deadlines.
              </p>

              <div className="space-y-3 pt-2">
                {[
                  { key: 'remind_7_days', label: '7 days before due date', checked: reminders.remind_7_days },
                  { key: 'remind_3_days', label: '3 days before due date', checked: reminders.remind_3_days },
                  { key: 'remind_1_day', label: '1 day (24 hours) before due date', checked: reminders.remind_1_day },
                  { key: 'remind_3_hours', label: '3 hours before deadline', checked: reminders.remind_3_hours }
                ].map(r => (
                  <label key={r.key} className="flex items-center gap-3 cursor-pointer p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <input
                      type="checkbox"
                      checked={r.checked}
                      onChange={(e) => handleSaveReminders({ [r.key]: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                      {r.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* BROWSER EXTENSION */}
          {activeTab === 'extension' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  Chrome / Chromium Extension Pairing
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pair your browser extension to capture highlighted text from Discord, Moodle, or email with a single right-click.
                </p>
              </div>

              {/* Token Generation Card */}
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 dark:border-indigo-950 dark:bg-indigo-950/20 space-y-3">
                <span className="text-xs font-semibold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4 text-indigo-600" />
                  Connect New Browser Device
                </span>

                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <Input
                    placeholder="Device Label (e.g. Laptop Chrome)"
                    value={newDeviceLabel}
                    onChange={(e) => setNewDeviceLabel(e.target.value)}
                  />
                  <Button
                    size="md"
                    onClick={handleGenerateExtensionToken}
                    isLoading={isGeneratingToken}
                    className="w-full sm:w-auto shrink-0"
                  >
                    Generate Token
                  </Button>
                </div>

                {generatedToken && (
                  <div className="mt-3 rounded-lg border border-indigo-200 bg-white p-3 dark:border-indigo-900 dark:bg-slate-900 space-y-2">
                    <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                      Copy this token now into the CourseCue extension popup. It will not be shown again.
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        readOnly
                        value={generatedToken}
                        className="flex-1 font-mono text-xs bg-slate-50 dark:bg-slate-950 p-2 rounded border border-slate-200 dark:border-slate-800"
                      />
                      <Button size="sm" onClick={handleCopyToken}>
                        {copiedToken ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedToken ? 'Copied' : 'Copy'}</span>
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Connected Devices Table */}
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Connected Extension Devices
                </h4>

                {tokens.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No browser extensions paired yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                    {tokens.map(t => (
                      <div key={t.id} className="flex items-center justify-between p-3.5 text-xs">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {t.label}
                            </span>
                            <Badge variant={t.is_active ? 'success' : 'outline'}>
                              {t.is_active ? 'Active' : 'Revoked'}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            Connected: {new Date(t.created_at).toLocaleDateString()}
                            {t.last_used_at && ` • Last used: ${new Date(t.last_used_at).toLocaleDateString()}`}
                          </p>
                        </div>

                        {t.is_active && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRevokeToken(t.id)}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          >
                            Revoke
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRIVACY */}
          {activeTab === 'privacy' && (
            <div className="space-y-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-slate-800">
                Privacy & Data Security
              </h3>

              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-400 leading-relaxed space-y-2">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  CourseCue Privacy Guarantee
                </p>
                <p>
                  CourseCue processes only academic text you intentionally submit or highlight. The browser extension does not run background page scraping, does not monitor private browsing tabs, and sends only explicitly selected text.
                </p>
                <p>
                  Every deadline, course, and AI capture is protected by strict PostgreSQL Row-Level Security (RLS). No other student or third party can access your academic deliverables.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-semibold text-rose-600 uppercase tracking-wider mb-3">
                  Danger Zone
                </h4>
                <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20 space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Permanently delete your CourseCue account and all associated data — deadlines, courses, captures, extension tokens, and preferences. <strong className="text-rose-600">This action is irreversible.</strong>
                  </p>
                  <div className="space-y-2">
                    <Input
                      label="Type DELETE to confirm"
                      placeholder="DELETE"
                      value={confirmDeleteText}
                      onChange={(e) => setConfirmDeleteText(e.target.value)}
                    />
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={confirmDeleteText !== 'DELETE' || isDeletingAccount}
                      isLoading={isDeletingAccount}
                      onClick={handleDeleteAccount}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete Account Permanently</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
