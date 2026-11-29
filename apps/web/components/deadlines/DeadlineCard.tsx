'use client';

import React from 'react';
import { Deadline, formatDeadlineDue, getDeadlineUrgency } from '@coursecue/shared';
import { Badge } from '@/components/ui/Badge';
import { Check, Clock, ExternalLink, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeadlineCardProps {
  deadline: Deadline;
  onToggleComplete: (id: string, isCompleted: boolean) => void;
  onClick: (deadline: Deadline) => void;
}

export function DeadlineCard({ deadline, onToggleComplete, onClick }: DeadlineCardProps) {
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

  const courseColor = deadline.course?.color_key || 'indigo';

  return (
    <div
      onClick={() => onClick(deadline)}
      className={cn(
        'group relative flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4 transition-all cursor-pointer hover:border-slate-300 dark:hover:border-slate-700',
        isCompleted
          ? 'border-slate-200 bg-slate-50/60 dark:border-slate-800/60 dark:bg-slate-900/40 opacity-75'
          : urgency.isOverdue
          ? 'border-rose-200 bg-white dark:border-rose-900/50 dark:bg-slate-900'
          : urgency.isDueToday || urgency.isDueTomorrow
          ? 'border-amber-200 bg-white dark:border-amber-900/50 dark:bg-slate-900'
          : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm'
      )}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        {/* Quick Complete Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleComplete(deadline.id, isCompleted);
          }}
          className={cn(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all',
            isCompleted
              ? 'bg-emerald-600 border-emerald-600 text-white'
              : 'border-slate-300 hover:border-indigo-500 hover:bg-indigo-50 text-transparent dark:border-slate-700 dark:hover:border-indigo-400'
          )}
          aria-label={isCompleted ? 'Mark incomplete' : 'Mark complete'}
          title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>

        {/* Content details */}
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge colorKey={courseColor}>
              {deadline.course?.course_code || 'General'}
            </Badge>

            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {deadline.task_type}
            </span>

            {/* Urgency Badge */}
            <Badge
              variant={
                isCompleted
                  ? 'default'
                  : urgency.isOverdue
                  ? 'danger'
                  : urgency.isDueToday || urgency.isDueTomorrow
                  ? 'warning'
                  : 'default'
              }
            >
              {urgency.relativeText}
            </Badge>
          </div>

          <h4
            className={cn(
              'text-sm font-semibold text-slate-900 dark:text-slate-100 truncate',
              isCompleted && 'line-through text-slate-400 dark:text-slate-500'
            )}
          >
            {deadline.title}
          </h4>

          {/* Due Info & Platform */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="h-3.5 w-3.5 text-slate-400" />
              <span>{formattedDue}</span>
            </div>

            {deadline.submission_platform && (
              <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                via {deadline.submission_platform}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Action / Source link */}
      <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
        {deadline.submission_url && (
          <a
            href={deadline.submission_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 hover:underline"
          >
            <span>Open Link</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  );
}
