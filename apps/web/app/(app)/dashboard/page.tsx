'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Plus,
  Calendar,
  AlertTriangle,
  Clock,
  CheckCircle2,
  CalendarDays,
  Flame,
  ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DeadlineCard } from '@/components/deadlines/DeadlineCard';
import { ManualDeadlineModal } from '@/components/deadlines/ManualDeadlineModal';
import { DeadlineDetailModal } from '@/components/deadlines/DeadlineDetailModal';
import { Course, Deadline, groupDeadlinesChronologically } from '@coursecue/shared';
import { format, addDays, isSameDay, parseISO } from 'date-fns';

export default function DashboardPage() {
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [userName, setUserName] = useState('Alex');
  const [isLoading, setIsLoading] = useState(true);

  // Modals state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedDeadline, setSelectedDeadline] = useState<Deadline | null>(null);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const [authRes, deadlinesRes, coursesRes] = await Promise.all([
        fetch('/api/auth/session'),
        fetch('/api/deadlines'),
        fetch('/api/courses')
      ]);

      if (authRes.ok) {
        const authData = await authRes.json();
        if (authData.user?.displayName) {
          setUserName(authData.user.displayName.split(' ')[0]);
        }
      }

      if (deadlinesRes.ok) {
        const deadlinesData = await deadlinesRes.json();
        setDeadlines(deadlinesData.deadlines || []);
      }

      if (coursesRes.ok) {
        const coursesData = await coursesRes.json();
        setCourses(coursesData.courses || []);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleToggleComplete = async (id: string, isCompleted: boolean) => {
    try {
      const nextStatus = isCompleted ? 'upcoming' : 'completed';
      const completedAt = isCompleted ? null : new Date().toISOString();

      // Optimistic update
      setDeadlines(prev =>
        prev.map(d =>
          d.id === id ? { ...d, status: nextStatus, completed_at: completedAt } : d
        )
      );

      await fetch(`/api/deadlines/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, completedAt })
      });
    } catch (err) {
      console.error('Error toggling completion:', err);
      fetchDashboardData();
    }
  };

  const handleEditDeadline = (deadline: Deadline) => {
    setEditingDeadline(deadline);
    setIsManualModalOpen(true);
  };

  const handleCloseManualModal = () => {
    setIsManualModalOpen(false);
    setEditingDeadline(null);
  };

  // Grouping & metrics
  const now = new Date();
  const activeDeadlines = deadlines.filter(d => d.status !== 'completed');
  const grouped = groupDeadlinesChronologically(activeDeadlines, now);

  const dueTodayCount = grouped.today.length;
  const thisWeekCount = grouped.today.length + grouped.tomorrow.length + grouped.thisWeek.length;
  const overdueCount = grouped.overdue.length;
  const upcomingTotalCount = activeDeadlines.length;

  // Workload Awareness: Next 7 days distribution
  const next7Days = Array.from({ length: 7 }).map((_, i) => {
    const day = addDays(now, i);
    const dayDeadlines = activeDeadlines.filter(d => {
      try {
        return isSameDay(parseISO(d.due_date), day);
      } catch {
        return false;
      }
    });
    return {
      date: day,
      dayName: format(day, 'EEE'),
      dayNum: format(day, 'd'),
      count: dayDeadlines.length,
      isToday: i === 0
    };
  });

  // Check for busy stretch (>= 3 deadlines in 3 days)
  const next3DaysCount = next7Days.slice(0, 3).reduce((acc, curr) => acc + curr.count, 0);
  const isBusyStretch = next3DaysCount >= 3;

  return (
    <div className="space-y-8">
      {/* Top Greeting & Main CTAs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Good day, {userName}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Here&apos;s what&apos;s coming up in your academic schedule.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => {
              setEditingDeadline(null);
              setIsManualModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add Manually</span>
          </Button>

          <Link href="/capture">
            <Button size="md" className="shadow-sm">
              <Sparkles className="h-4 w-4" />
              <span>Capture Deadline</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Due Today</span>
            <span className={`h-2 w-2 rounded-full ${dueTodayCount > 0 ? 'bg-amber-500 animate-pulse' : 'bg-slate-300 dark:bg-slate-700'}`} />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {dueTodayCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Tasks due before midnight</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">This Week</span>
            <CalendarDays className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {thisWeekCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Next 7 calendar days</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Upcoming Total</span>
            <Clock className="h-4 w-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {upcomingTotalCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">All active deliverables</p>
        </Card>

        <Card className={`p-4 ${overdueCount > 0 ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20' : ''}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Overdue</span>
            <AlertTriangle className={`h-4 w-4 ${overdueCount > 0 ? 'text-rose-500' : 'text-slate-400'}`} />
          </div>
          <p className={`mt-2 text-2xl font-bold ${overdueCount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
            {overdueCount}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Requires immediate attention</p>
        </Card>
      </div>

      {/* Workload Awareness: "Your Week" */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Your Week
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">Workload Distribution</span>
        </div>

        {/* 7-Day Timeline Strip */}
        <div className="grid grid-cols-7 gap-2">
          {next7Days.map((d, i) => (
            <div
              key={i}
              className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-lg border text-center transition-colors ${
                d.isToday
                  ? 'border-indigo-300 bg-indigo-50/70 dark:border-indigo-800 dark:bg-indigo-950/40'
                  : 'border-slate-100 bg-slate-50/60 dark:border-slate-800/60 dark:bg-slate-900'
              }`}
            >
              <span className="text-[10px] font-medium text-slate-400 uppercase">
                {d.dayName}
              </span>
              <span className="text-sm font-bold text-slate-800 dark:text-slate-200 my-0.5">
                {d.dayNum}
              </span>
              <span
                className={`inline-flex items-center justify-center px-1.5 py-0.2 rounded-full text-[10px] font-semibold ${
                  d.count > 0
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400'
                }`}
              >
                {d.count > 0 ? d.count : '—'}
              </span>
            </div>
          ))}
        </div>

        {/* Busy Stretch Alert */}
        {isBusyStretch && (
          <div className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            <Flame className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Busy stretch ahead:</strong> You have {next3DaysCount} deadlines scheduled over the next 3 days. Plan your study time accordingly.
            </span>
          </div>
        )}
      </div>

      {/* Next Up Feed */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Next Up
          </h2>
          <Link
            href="/deadlines"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1"
          >
            <span>View All Deadlines</span>
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 rounded-xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
            ))}
          </div>
        ) : activeDeadlines.length === 0 ? (
          /* Empty state: All caught up */
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              You&apos;re all caught up.
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              No pending deadlines on your schedule. Capture an announcement from Discord or add a deadline manually.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Link href="/capture">
                <Button size="sm">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Capture Deadline</span>
                </Button>
              </Link>
              <Button size="sm" variant="outline" onClick={() => setIsManualModalOpen(true)}>
                <span>Add Manually</span>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Overdue Section */}
            {grouped.overdue.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-600">
                    Overdue ({grouped.overdue.length})
                  </span>
                </div>
                <div className="space-y-2.5">
                  {grouped.overdue.map(d => (
                    <DeadlineCard
                      key={d.id}
                      deadline={d}
                      onToggleComplete={handleToggleComplete}
                      onClick={setSelectedDeadline}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Today Section */}
            {grouped.today.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
                  Due Today ({grouped.today.length})
                </span>
                <div className="space-y-2.5">
                  {grouped.today.map(d => (
                    <DeadlineCard
                      key={d.id}
                      deadline={d}
                      onToggleComplete={handleToggleComplete}
                      onClick={setSelectedDeadline}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Tomorrow Section */}
            {grouped.tomorrow.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Tomorrow ({grouped.tomorrow.length})
                </span>
                <div className="space-y-2.5">
                  {grouped.tomorrow.map(d => (
                    <DeadlineCard
                      key={d.id}
                      deadline={d}
                      onToggleComplete={handleToggleComplete}
                      onClick={setSelectedDeadline}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* This Week Section */}
            {grouped.thisWeek.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  This Week ({grouped.thisWeek.length})
                </span>
                <div className="space-y-2.5">
                  {grouped.thisWeek.map(d => (
                    <DeadlineCard
                      key={d.id}
                      deadline={d}
                      onToggleComplete={handleToggleComplete}
                      onClick={setSelectedDeadline}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Later Section */}
            {grouped.later.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Later ({grouped.later.length})
                </span>
                <div className="space-y-2.5">
                  {grouped.later.map(d => (
                    <DeadlineCard
                      key={d.id}
                      deadline={d}
                      onToggleComplete={handleToggleComplete}
                      onClick={setSelectedDeadline}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Manual Deadline Modal (also handles edit mode) */}
      <ManualDeadlineModal
        isOpen={isManualModalOpen}
        onClose={handleCloseManualModal}
        courses={courses}
        onDeadlineCreated={fetchDashboardData}
        editingDeadline={editingDeadline}
      />

      {/* Deadline Detail Modal */}
      <DeadlineDetailModal
        deadline={selectedDeadline}
        isOpen={Boolean(selectedDeadline)}
        onClose={() => setSelectedDeadline(null)}
        onToggleComplete={handleToggleComplete}
        onDeleted={fetchDashboardData}
        onEdit={handleEditDeadline}
      />
    </div>
  );
}
