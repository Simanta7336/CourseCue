'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Calendar,
  Clock,
  ExternalLink,
  ChevronDown,
  Info,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
  Capture,
  Course,
  DuplicateDetectionResult,
  TaskType,
  TaskTypeEnum
} from '@coursecue/shared';

export default function CaptureReviewPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [capture, setCapture] = useState<Capture | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [duplicateCheck, setDuplicateCheck] = useState<DuplicateDetectionResult | null>(null);

  // Form editable states
  const [courseId, setCourseId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [taskType, setTaskType] = useState<TaskType>('assignment');
  const [dueDate, setDueDate] = useState('');
  const [hasSpecificTime, setHasSpecificTime] = useState(false);
  const [dueTime, setDueTime] = useState('23:59');
  const [submissionPlatform, setSubmissionPlatform] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [description, setDescription] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSourceExpanded, setIsSourceExpanded] = useState(false);

  useEffect(() => {
    const fetchCaptureDetails = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/captures/${params.id}`);
        if (!res.ok) {
          throw new Error('Capture record not found');
        }

        const data = await res.json();
        const cap: Capture = data.capture;
        setCapture(cap);
        setCourses(data.courses || []);
        setDuplicateCheck(data.duplicateCheck || null);

        // Populate editable form fields from AI suggestions
        setCourseId(data.matchedCourse ? data.matchedCourse.id : cap.course_id || '');
        setTitle(cap.suggested_title || '');
        setTaskType((cap.suggested_task_type as TaskType) || 'assignment');
        setDueDate(cap.suggested_due_date || '');

        if (cap.suggested_due_time) {
          setHasSpecificTime(true);
          setDueTime(cap.suggested_due_time.substring(0, 5));
        } else {
          setHasSpecificTime(false);
          setDueTime('23:59');
        }

        setSubmissionPlatform(cap.suggested_submission_platform || '');
        setDescription(cap.suggested_description || '');
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Error loading capture');
      } finally {
        setIsLoading(false);
      }
    };

    fetchCaptureDetails();
  }, [params.id]);

  const handleConfirmSave = async () => {
    if (!title.trim()) {
      setError('Title cannot be empty');
      return;
    }
    if (!dueDate) {
      setError('Please provide a valid due date');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch(`/api/captures/${params.id}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseId: courseId || null,
          title: title.trim(),
          taskType,
          dueDate,
          hasSpecificTime,
          dueTime: hasSpecificTime ? dueTime : null,
          submissionPlatform: submissionPlatform.trim() || null,
          submissionUrl: submissionUrl.trim() || null,
          description: description.trim() || null,
          sourceType: capture?.source_type || 'pasted_text',
          sourceUrl: capture?.source_url || null,
          sourceText: capture?.source_text || null
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save deadline');
      }

      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to confirm deadline');
      setIsSaving(false);
    }
  };

  const handleDismiss = async () => {
    try {
      await fetch(`/api/captures/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'dismissed' })
      });
      router.push('/dashboard');
    } catch {
      router.push('/dashboard');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-12 space-y-4">
        <div className="h-8 w-1/3 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (error && !capture) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <AlertTriangle className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{error}</h2>
        <Button onClick={() => router.push('/capture')} variant="outline">
          Back to Capture
        </Button>
      </div>
    );
  }

  const hasAmbiguities = capture && capture.ambiguities && capture.ambiguities.length > 0;
  const isDuplicate = duplicateCheck?.isDuplicate;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/capture')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Capture</span>
        </button>

        <div className="flex items-center gap-2">
          <Badge variant="primary" className="gap-1">
            <Sparkles className="h-3 w-3" />
            <span>AI Draft • Pending Review</span>
          </Badge>
        </div>
      </div>

      {/* Main Status Banner */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Deadline Detected
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Review and adjust the extracted academic information before saving it to your schedule.
        </p>
      </div>

      {/* Duplicate Alert Banner */}
      {isDuplicate && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-900/60 dark:bg-amber-950/40 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Possible Duplicate Detected</span>
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-400">
            {duplicateCheck.reason}. You might have already recorded this deliverable.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <Button
              size="sm"
              variant="outline"
              onClick={handleDismiss}
              className="bg-white dark:bg-slate-900 text-xs"
            >
              Keep Existing & Discard This
            </Button>
            <span className="text-xs text-amber-700 dark:text-amber-400 font-medium">
              or continue saving below if this is a separate task.
            </span>
          </div>
        </div>
      )}

      {/* Ambiguity Alert Banner */}
      {hasAmbiguities && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-300 space-y-1">
          <div className="flex items-center gap-1.5 font-semibold">
            <Info className="h-4 w-4 text-sky-600" />
            <span>Please check this information</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-sky-700 dark:text-sky-400">
            {capture?.ambiguities.map((amb, i) => (
              <li key={i}>{amb}</li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Review Form & Source Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Editable Form (2 Cols) */}
        <div className="lg:col-span-2 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-100 pb-3 dark:border-slate-800">
            Deliverable Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Course Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Course
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="">No Course / General</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.course_code} — {course.course_name}
                  </option>
                ))}
              </select>
              {!courseId && capture?.suggested_course_code && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                  Detected &quot;{capture.suggested_course_code}&quot; (not in your enrolled courses). Select an existing course or general.
                </p>
              )}
            </div>

            {/* Task Type */}
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Task Type
              </label>
              <select
                value={taskType}
                onChange={(e) => setTaskType(e.target.value as TaskType)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 capitalize"
              >
                {TaskTypeEnum.options.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Task Title */}
          <Input
            label="Task Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Assignment 2"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Due Date */}
            <Input
              label="Due Date *"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />

            {/* Specific Time Toggle & Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Exact Due Time
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-500">
                  <input
                    type="checkbox"
                    checked={hasSpecificTime}
                    onChange={(e) => setHasSpecificTime(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Has time</span>
                </label>
              </div>
              <input
                type="time"
                disabled={!hasSpecificTime}
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {!hasSpecificTime && (
                <p className="text-[11px] text-slate-400">
                  Time not specified in announcement. Date-only deadline preserved.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Submission Platform"
              placeholder="e.g. Moodle"
              value={submissionPlatform}
              onChange={(e) => setSubmissionPlatform(e.target.value)}
            />

            <Input
              label="Submission URL"
              type="url"
              placeholder="https://..."
              value={submissionUrl}
              onChange={(e) => setSubmissionUrl(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Instructions & Notes
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Late submissions will not be accepted."
              className="flex w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Action CTAs */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              onClick={handleDismiss}
              disabled={isSaving}
              className="text-slate-500 hover:text-rose-600"
            >
              Dismiss
            </Button>

            <Button
              type="button"
              onClick={handleConfirmSave}
              isLoading={isSaving}
              className="shadow-sm"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Confirm & Save</span>
            </Button>
          </div>
        </div>

        {/* Right Column: Source Announcement Context */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-indigo-600" />
                Source Announcement
              </span>
              <Badge variant="default" className="text-[10px] capitalize">
                {capture?.source_type.replace('_', ' ')}
              </Badge>
            </div>

            <div className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 dark:bg-slate-950 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap max-h-72 overflow-y-auto">
              {capture?.source_text}
            </div>

            {capture?.source_url && (
              <a
                href={capture.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-indigo-600 hover:underline dark:text-indigo-400"
              >
                <span>View Original Source</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-400 space-y-1">
              <p>Captured: {new Date(capture?.captured_at || '').toLocaleString()}</p>
              <p>Model Confidence: {Math.round((capture?.confidence || 0.8) * 100)}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
