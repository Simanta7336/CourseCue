'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  ListFilter,
  Grid
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DeadlineDetailModal } from '@/components/deadlines/DeadlineDetailModal';
import { Deadline } from '@coursecue/shared';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO
} from 'date-fns';

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [selectedDeadline, setSelectedDeadline] = useState<Deadline | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'agenda'>('month');

  const fetchDeadlines = async () => {
    try {
      const res = await fetch('/api/deadlines');
      if (res.ok) {
        const data = await res.json();
        setDeadlines(data.deadlines || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDeadlines();
  }, []);

  const handleToggleComplete = async (id: string, isCompleted: boolean) => {
    const nextStatus = isCompleted ? 'upcoming' : 'completed';
    await fetch(`/api/deadlines/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });
    fetchDeadlines();
  };

  // Calendar dates generation
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = useMemo(() => {
    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [startDate, endDate]);

  const deadlinesByDate = useMemo(() => {
    const map = new Map<string, Deadline[]>();
    for (const d of deadlines) {
      const list = map.get(d.due_date) || [];
      list.push(d);
      map.set(d.due_date, list);
    }
    return map;
  }, [deadlines]);

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Academic Calendar
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Monthly deliverable schedule and milestones.
          </p>
        </div>

        {/* Month Navigation & View toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm p-1">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-3 text-xs font-semibold text-slate-800 dark:text-slate-200 min-w-32 text-center">
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => setCurrentMonth(new Date())}
          >
            Today
          </Button>

          {/* Mobile View Toggle */}
          <div className="sm:hidden flex items-center border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 bg-white dark:bg-slate-900">
            <button
              onClick={() => setViewMode('month')}
              className={`p-1.5 rounded ${viewMode === 'month' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600' : 'text-slate-400'}`}
              aria-label="Month View"
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`p-1.5 rounded ${viewMode === 'agenda' ? 'bg-slate-100 dark:bg-slate-800 text-indigo-600' : 'text-slate-400'}`}
              aria-label="Agenda View"
            >
              <ListFilter className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MONTH GRID VIEW */}
      {viewMode === 'month' ? (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
          {/* Weekday labels */}
          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 text-center text-xs font-semibold text-slate-500 py-3 bg-slate-50 dark:bg-slate-950/40">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
            {days.map((day, idx) => {
              const dateKey = format(day, 'yyyy-MM-dd');
              const dayDeadlines = deadlinesByDate.get(dateKey) || [];
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isCurrentDay = isToday(day);

              return (
                <div
                  key={idx}
                  className={`min-h-[105px] sm:min-h-[120px] p-1.5 sm:p-2 transition-colors ${
                    !isCurrentMonth
                      ? 'bg-slate-50/50 dark:bg-slate-950/30 text-slate-400'
                      : isCurrentDay
                      ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                      : 'bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        isCurrentDay
                          ? 'bg-indigo-600 text-white'
                          : isCurrentMonth
                          ? 'text-slate-700 dark:text-slate-300'
                          : 'text-slate-400'
                      }`}
                    >
                      {format(day, 'd')}
                    </span>
                  </div>

                  {/* Deadline Pills */}
                  <div className="space-y-1 overflow-hidden">
                    {dayDeadlines.slice(0, 3).map(d => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setSelectedDeadline(d)}
                        className={`w-full truncate text-left rounded px-1.5 py-0.5 text-[10px] font-medium transition-transform hover:scale-[1.02] flex items-center gap-1 ${
                          d.status === 'completed'
                            ? 'bg-slate-100 text-slate-400 dark:bg-slate-800 line-through'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
                        }`}
                      >
                        <span className="font-bold">{d.course?.course_code || 'GEN'}</span>
                        <span className="truncate">{d.title}</span>
                      </button>
                    ))}
                    {dayDeadlines.length > 3 && (
                      <span className="text-[10px] text-slate-400 font-medium pl-1">
                        +{dayDeadlines.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* AGENDA / LIST VIEW (Mobile fallback) */
        <div className="space-y-3">
          {deadlines
            .filter(d => isSameMonth(parseISO(d.due_date), currentMonth))
            .sort((a, b) => a.due_date.localeCompare(b.due_date))
            .map(d => (
              <div
                key={d.id}
                onClick={() => setSelectedDeadline(d)}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 shadow-sm cursor-pointer"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Badge colorKey={d.course?.color_key || 'indigo'}>
                      {d.course?.course_code || 'GEN'}
                    </Badge>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {d.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{d.due_date} • {d.task_type}</p>
                </div>
                <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  View
                </span>
              </div>
            ))}
        </div>
      )}

      {/* Deadline Detail Modal */}
      <DeadlineDetailModal
        deadline={selectedDeadline}
        isOpen={Boolean(selectedDeadline)}
        onClose={() => setSelectedDeadline(null)}
        onToggleComplete={handleToggleComplete}
        onDeleted={fetchDeadlines}
      />
    </div>
  );
}
