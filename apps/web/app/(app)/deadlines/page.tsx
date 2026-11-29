'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Plus,
  CheckCircle2,
  Sparkles,
  ArrowUpDown
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DeadlineCard } from '@/components/deadlines/DeadlineCard';
import { ManualDeadlineModal } from '@/components/deadlines/ManualDeadlineModal';
import { DeadlineDetailModal } from '@/components/deadlines/DeadlineDetailModal';
import { Course, Deadline, Semester, TaskType, TaskTypeEnum } from '@coursecue/shared';
import Link from 'next/link';

export default function DeadlinesPage() {
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'overdue' | 'all'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedTaskType, setSelectedTaskType] = useState<string>('all');
  const [selectedSemester, setSelectedSemester] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'soonest' | 'latest' | 'course'>('soonest');

  // Modals
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedDeadline, setSelectedDeadline] = useState<Deadline | null>(null);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);

  const fetchDeadlines = async () => {
    try {
      setIsLoading(true);
      const [deadlinesRes, coursesRes, semestersRes] = await Promise.all([
        fetch('/api/deadlines'),
        fetch('/api/courses'),
        fetch('/api/semesters')
      ]);

      if (deadlinesRes.ok) {
        const dData = await deadlinesRes.json();
        setDeadlines(dData.deadlines || []);
      }
      if (coursesRes.ok) {
        const cData = await coursesRes.json();
        setCourses(cData.courses || []);
      }
      if (semestersRes.ok) {
        const sData = await semestersRes.json();
        setSemesters(sData.semesters || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDeadlines();
  }, []);

  const handleToggleComplete = async (id: string, isCompleted: boolean) => {
    try {
      const nextStatus = isCompleted ? 'upcoming' : 'completed';
      const completedAt = isCompleted ? null : new Date().toISOString();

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
      console.error(err);
      fetchDeadlines();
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

  // Filter & Sort Logic
  const filteredDeadlines = useMemo(() => {
    const now = new Date();

    return deadlines
      .filter(d => {
        // Tab filtering
        if (activeTab === 'upcoming') {
          return d.status !== 'completed';
        }
        if (activeTab === 'completed') {
          return d.status === 'completed';
        }
        if (activeTab === 'overdue') {
          if (d.status === 'completed') return false;
          const dueDateTime = new Date(`${d.due_date}T${d.due_time || '23:59:59'}`);
          return dueDateTime < now;
        }
        return true; // 'all'
      })
      .filter(d => {
        // Course filter
        if (selectedCourse !== 'all' && d.course_id !== selectedCourse) {
          return false;
        }
        // Task Type filter
        if (selectedTaskType !== 'all' && d.task_type !== selectedTaskType) {
          return false;
        }
        // Semester filter
        if (selectedSemester !== 'all' && d.semester_id !== selectedSemester) {
          return false;
        }
        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = d.title.toLowerCase().includes(q);
          const matchDesc = d.description?.toLowerCase().includes(q);
          const matchCode = d.course?.course_code.toLowerCase().includes(q);
          const matchName = d.course?.course_name.toLowerCase().includes(q);
          return matchTitle || matchDesc || matchCode || matchName;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'soonest') {
          return a.due_date.localeCompare(b.due_date);
        }
        if (sortBy === 'latest') {
          return b.due_date.localeCompare(a.due_date);
        }
        if (sortBy === 'course') {
          const codeA = a.course?.course_code || 'ZZZ';
          const codeB = b.course?.course_code || 'ZZZ';
          return codeA.localeCompare(codeB);
        }
        return 0;
      });
  }, [deadlines, activeTab, selectedCourse, selectedTaskType, selectedSemester, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Deadlines
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Search, filter, and track all your academic deliverables.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="md"
            variant="outline"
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
              <span>Capture</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 border-b border-slate-200 dark:border-slate-800">
        {[
          { key: 'upcoming', label: 'Upcoming' },
          { key: 'completed', label: 'Completed' },
          { key: 'overdue', label: 'Overdue' },
          { key: 'all', label: 'All Deadlines' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search deliverables..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>

        {/* Course Filter */}
        <select
          value={selectedCourse}
          onChange={(e) => setSelectedCourse(e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <option value="all">All Courses</option>
          {courses.map(c => (
            <option key={c.id} value={c.id}>
              {c.course_code} — {c.course_name}
            </option>
          ))}
        </select>

        {/* Semester Filter */}
        <select
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <option value="all">All Semesters</option>
          {semesters.map(s => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        {/* Task Type Filter */}
        <select
          value={selectedTaskType}
          onChange={(e) => setSelectedTaskType(e.target.value)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 capitalize"
        >
          <option value="all">All Task Types</option>
          {TaskTypeEnum.options.map(t => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="h-9 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <option value="soonest">Sort: Soonest First</option>
          <option value="latest">Sort: Latest First</option>
          <option value="course">Sort: By Course</option>
        </select>
      </div>

      {/* Deadlines List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-16 rounded-xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
          ))}
        </div>
      ) : filteredDeadlines.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
          <CheckCircle2 className="h-8 w-8 text-slate-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {activeTab === 'completed'
              ? 'Nothing completed yet'
              : 'No deadlines match your current filter'}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeTab === 'completed'
              ? 'Mark tasks complete on your dashboard to see them archived here.'
              : 'Try clearing your search query or switching filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredDeadlines.map(deadline => (
            <DeadlineCard
              key={deadline.id}
              deadline={deadline}
              onToggleComplete={handleToggleComplete}
              onClick={setSelectedDeadline}
            />
          ))}
        </div>
      )}

      {/* Manual Modal (also handles edit) */}
      <ManualDeadlineModal
        isOpen={isManualModalOpen}
        onClose={handleCloseManualModal}
        courses={courses}
        onDeadlineCreated={fetchDeadlines}
        editingDeadline={editingDeadline}
      />

      {/* Detail Modal */}
      <DeadlineDetailModal
        deadline={selectedDeadline}
        isOpen={Boolean(selectedDeadline)}
        onClose={() => setSelectedDeadline(null)}
        onToggleComplete={handleToggleComplete}
        onDeleted={fetchDeadlines}
        onEdit={handleEditDeadline}
      />
    </div>
  );
}
