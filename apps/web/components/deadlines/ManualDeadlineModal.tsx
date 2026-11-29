'use client';

import React, { useState, useEffect } from 'react';
import { Course, Deadline, TaskType, TaskTypeEnum } from '@coursecue/shared';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface ManualDeadlineModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  onDeadlineCreated: () => void;
  /** When set, the modal operates in edit mode and pre-fills the form. */
  editingDeadline?: Deadline | null;
}

export function ManualDeadlineModal({
  isOpen,
  onClose,
  courses,
  onDeadlineCreated,
  editingDeadline
}: ManualDeadlineModalProps) {
  const isEditMode = Boolean(editingDeadline);

  const [courseId, setCourseId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [taskType, setTaskType] = useState<TaskType>('assignment');
  const [dueDate, setDueDate] = useState('');
  const [hasSpecificTime, setHasSpecificTime] = useState(false);
  const [dueTime, setDueTime] = useState('23:59');
  const [submissionPlatform, setSubmissionPlatform] = useState('');
  const [submissionUrl, setSubmissionUrl] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Pre-fill when switching to edit mode
  useEffect(() => {
    if (editingDeadline && isOpen) {
      setCourseId(editingDeadline.course_id || '');
      setTitle(editingDeadline.title);
      setTaskType(editingDeadline.task_type as TaskType);
      setDueDate(editingDeadline.due_date);
      setHasSpecificTime(editingDeadline.has_specific_time);
      setDueTime(editingDeadline.due_time || '23:59');
      setSubmissionPlatform(editingDeadline.submission_platform || '');
      setSubmissionUrl(editingDeadline.submission_url || '');
      setDescription(editingDeadline.description || '');
      setPriority((editingDeadline.priority as 'low' | 'medium' | 'high') || 'medium');
    }
  }, [editingDeadline, isOpen]);

  const resetForm = () => {
    setCourseId('');
    setTitle('');
    setTaskType('assignment');
    setDueDate('');
    setHasSpecificTime(false);
    setDueTime('23:59');
    setSubmissionPlatform('');
    setSubmissionUrl('');
    setDescription('');
    setPriority('medium');
    setError(null);
  };

  const handleClose = () => {
    if (!isEditMode) resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }
    if (!dueDate) {
      setError('Due date is required');
      return;
    }

    setIsLoading(true);
    setError(null);

    const payload = {
      courseId: courseId || null,
      title: title.trim(),
      taskType,
      dueDate,
      hasSpecificTime,
      dueTime: hasSpecificTime ? dueTime : null,
      submissionPlatform: submissionPlatform.trim() || null,
      submissionUrl: submissionUrl.trim() || null,
      description: description.trim() || null,
      priority,
      sourceType: 'manual' as const,
    };

    try {
      let res: Response;

      if (isEditMode && editingDeadline) {
        // PATCH existing deadline
        res = await fetch(`/api/deadlines/${editingDeadline.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        // POST new deadline
        res = await fetch('/api/deadlines', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `Failed to ${isEditMode ? 'update' : 'create'} deadline`);
      }

      onDeadlineCreated();
      handleClose();
      if (!isEditMode) resetForm();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditMode ? 'Edit Deadline' : 'Add Deadline Manually'}
      description={
        isEditMode
          ? 'Update the details of this academic deliverable'
          : 'Create an academic deliverable without AI extraction'
      }
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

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
          placeholder="e.g. Assignment 2: Dynamic Programming"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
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

          {/* Specific Time Toggle & Time Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Exact Time
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-500">
                <input
                  type="checkbox"
                  checked={hasSpecificTime}
                  onChange={(e) => setHasSpecificTime(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500"
                />
                <span>Specify time</span>
              </label>
            </div>
            <input
              type="time"
              disabled={!hasSpecificTime}
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Priority */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 capitalize"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          {/* Submission Platform */}
          <Input
            label="Submission Platform"
            placeholder="e.g. Moodle, Canvas, Email"
            value={submissionPlatform}
            onChange={(e) => setSubmissionPlatform(e.target.value)}
          />
        </div>

        {/* Submission URL */}
        <Input
          label="Submission URL"
          type="url"
          placeholder="https://..."
          value={submissionUrl}
          onChange={(e) => setSubmissionUrl(e.target.value)}
        />

        {/* Description / Instructions */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Instructions / Notes
          </label>
          <textarea
            rows={3}
            placeholder="Additional requirements, group guidelines, or notes..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            {isEditMode ? 'Update Deadline' : 'Save Deadline'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
