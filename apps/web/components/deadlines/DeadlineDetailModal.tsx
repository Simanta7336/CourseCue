'use client';

import React, { useState } from 'react';
import { Deadline, formatDeadlineDue, getDeadlineUrgency } from '@coursecue/shared';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ExternalLink, Trash2, CheckCircle2, RotateCcw, Calendar, Clock, BookOpen, FileText, Pencil } from 'lucide-react';

interface DeadlineDetailModalProps {
  deadline: Deadline | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleComplete: (id: string, isCompleted: boolean) => void;
  onDeleted: () => void;
  onEdit?: (deadline: Deadline) => void;
}

export function DeadlineDetailModal({
  deadline,
  isOpen,
  onClose,
  onToggleComplete,
  onDeleted,
  onEdit
}: DeadlineDetailModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!deadline) return null;

  const isCompleted = deadline.status === 'completed';
  const urgency = getDeadlineUrgency(
    deadline.due_date,
    deadline.due_time,
    deadline.has_specific_time,
    isCompleted
  );

  const formattedDue = formatDeadlineDue(
    deadline.due_date,
    deadline.due_time,
    deadline.has_specific_time
  );

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/deadlines/${deadline.id}`, { method: 'DELETE' });
      if (res.ok) {
        onDeleted();
        onClose();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit(deadline);
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={deadline.title}
      description={`${deadline.course ? `${deadline.course.course_code} • ` : ''}${deadline.task_type.toUpperCase()}`}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Urgency & Status Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/60">
          <div className="flex items-center gap-2">
            <Badge
              variant={
                isCompleted
                  ? 'success'
                  : urgency.isOverdue
                  ? 'danger'
                  : urgency.isDueToday || urgency.isDueTomorrow
                  ? 'warning'
                  : 'primary'
              }
            >
              {urgency.relativeText}
            </Badge>

            {deadline.course && (
              <Badge colorKey={deadline.course.color_key}>
                {deadline.course.course_code}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            <span>{formattedDue}</span>
          </div>
        </div>

        {/* Deliverable Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" /> Course
            </span>
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              {deadline.course
                ? `${deadline.course.course_code} — ${deadline.course.course_name}`
                : 'No Course Assigned'}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800 space-y-1">
            <span className="text-slate-400 font-medium flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Submission Platform
            </span>
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {deadline.submission_platform || 'Not specified'}
              </p>
              {deadline.submission_url && (
                <a
                  href={deadline.submission_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  <span>Portal</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Instructions / Notes */}
        {deadline.description && (
          <div className="space-y-1.5">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Instructions & Notes
            </h5>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {deadline.description}
            </div>
          </div>
        )}

        {/* Original Captured Announcement */}
        {deadline.source_text && (
          <details className="group rounded-lg border border-slate-200 p-3 text-xs dark:border-slate-800">
            <summary className="flex cursor-pointer items-center justify-between font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900">
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" /> Original Announcement Context
              </span>
              <span className="text-[11px] text-slate-400">Expand</span>
            </summary>
            <div className="mt-2.5 rounded bg-slate-100 p-2.5 font-mono text-[11px] text-slate-700 dark:bg-slate-950 dark:text-slate-300 whitespace-pre-wrap">
              {deadline.source_text}
            </div>
          </details>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-rose-600 font-medium">Are you sure?</span>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={handleDelete}
                  isLoading={isDeleting}
                >
                  Confirm Delete
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-medium p-1 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Deadline</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            {onEdit && (
              <Button
                variant="outline"
                className="w-full sm:w-auto"
                onClick={handleEdit}
              >
                <Pencil className="h-4 w-4" />
                <span>Edit</span>
              </Button>
            )}

            <Button
              variant={isCompleted ? 'outline' : 'primary'}
              className="w-full sm:w-auto"
              onClick={() => {
                onToggleComplete(deadline.id, isCompleted);
                onClose();
              }}
            >
              {isCompleted ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  <span>Reopen Deadline</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Mark Complete</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
