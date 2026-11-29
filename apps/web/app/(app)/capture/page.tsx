'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, FileText, ArrowRight, AlertCircle, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function CapturePage() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sampleAnnouncements = [
    {
      title: 'CSE317 Assignment 2 (Specific Time)',
      text: 'CSE317 Assignment 2 must be submitted through Moodle by December 5 at 11:59 PM. Late submissions will not be accepted.'
    },
    {
      title: 'CSE321 Presentation (Relative Date)',
      text: 'Reminder: CSE321 project presentation will be next Thursday. Groups 1-5 will present during class.'
    },
    {
      title: 'Electronics I Lab Report (Date-only)',
      text: 'Please submit your Electronics I lab report before Sunday.'
    },
    {
      title: 'Class Cancellation (Non-academic)',
      text: 'Class has been cancelled tomorrow.'
    },
    {
      title: 'Quiz 3 with Topics',
      text: 'Quiz 3 will be held on November 18 at 10:30 AM. Topics: Process Synchronization and Deadlocks.'
    }
  ];

  const handleDetect = async (overrideText?: string) => {
    const announcementText = (overrideText || text).trim();
    if (!announcementText) {
      setError('Please paste or select announcement text first.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/captures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: announcementText,
          sourceType: 'pasted_text',
          captureTimestamp: new Date().toISOString()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze announcement');
      }

      // Check if AI detected that this is NOT an academic deadline
      if (data.extraction && data.extraction.isAcademicDeadline === false) {
        setError('No clear academic deadline was detected in this text. You can still add a deadline manually if you wish.');
        setIsLoading(false);
        return;
      }

      router.push(`/captures/${data.captureId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error processing announcement');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-0.5 text-xs font-semibold text-indigo-700 dark:border-indigo-900/50 dark:bg-indigo-950/50 dark:text-indigo-300 mb-2">
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI-Powered Extraction</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Capture a Deadline
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Paste an announcement from Discord, Moodle, email, or a course site. CourseCue will extract the dates and organize it for your review.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/50 dark:text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
          <div className="space-y-1">
            <p>{error}</p>
            <p className="text-[11px] text-rose-600 dark:text-rose-400">
              Your text has not been lost. You can edit the text or add a deadline manually from the dashboard.
            </p>
          </div>
        </div>
      )}

      {/* Main Textarea Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Paste Announcement Text
          </label>
          <span className="text-[11px] text-slate-400">{text.length} / 10,000 characters</span>
        </div>

        <textarea
          rows={6}
          disabled={isLoading}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Paste an announcement from Discord, Moodle, email, etc.\n\nExample:\n"CSE317 Assignment 2 must be submitted through Moodle by December 5 at 11:59 PM. Late submissions will not be accepted."`}
          className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 disabled:opacity-50 transition-colors"
        />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>AI acts as a draft assistant. Nothing is saved without your review.</span>
          </div>

          <Button
            size="md"
            onClick={() => handleDetect()}
            isLoading={isLoading}
            disabled={!text.trim() || isLoading}
            className="w-full sm:w-auto shadow-sm"
          >
            <Sparkles className="h-4 w-4" />
            <span>Detect Deadline</span>
          </Button>
        </div>
      </div>

      {/* Loading Skeleton Simulation */}
      {isLoading && (
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/40 p-6 dark:border-indigo-950 dark:bg-indigo-950/20 space-y-4 animate-pulse">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-700 dark:text-indigo-300">
            <Sparkles className="h-4 w-4 animate-spin text-indigo-600" />
            <span>Analyzing announcement with Gemini... resolving dates & course codes...</span>
          </div>
          <div className="h-4 w-3/4 rounded bg-indigo-200/60 dark:bg-indigo-900/40" />
          <div className="h-4 w-1/2 rounded bg-indigo-200/60 dark:bg-indigo-900/40" />
        </div>
      )}

      {/* Quick Test Samples */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Try Sample Announcements
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {sampleAnnouncements.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setText(sample.text);
                handleDetect(sample.text);
              }}
              className="flex flex-col items-start rounded-lg border border-slate-200 p-3 text-left transition-all hover:border-indigo-300 hover:bg-indigo-50/40 dark:border-slate-800 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/30"
            >
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                {sample.title}
              </span>
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                {sample.text}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
