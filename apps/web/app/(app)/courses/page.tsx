'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, GraduationCap, BookOpen, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CourseCard } from '@/components/courses/CourseCard';
import { AddCourseModal } from '@/components/courses/AddCourseModal';
import { Course, Deadline } from '@coursecue/shared';

export default function CoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<Course[]>([]);
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [coursesRes, deadlinesRes] = await Promise.all([
        fetch('/api/courses'),
        fetch('/api/deadlines')
      ]);

      if (coursesRes.ok) {
        const cData = await coursesRes.json();
        setCourses(cData.courses || []);
      }
      if (deadlinesRes.ok) {
        const dData = await deadlinesRes.json();
        setDeadlines(dData.deadlines || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteCourse = async (courseId: string) => {
    if (!window.confirm('Are you sure you want to delete this course? Associated deadlines may be unlinked.')) {
      return;
    }

    try {
      const res = await fetch(`/api/courses/${courseId}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Enrolled Courses
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Manage your academic courses and automated AI course matching keys.
          </p>
        </div>

        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Course</span>
        </Button>
      </div>

      {/* Courses Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-40 rounded-xl bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
          <GraduationCap className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
            Add your first course
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            Register courses like CSE317 so CourseCue can detect announcements and map tasks automatically.
          </p>
          <div className="mt-5">
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Add Course</span>
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map(course => {
            const courseDeadlines = deadlines.filter(
              d => d.course_id === course.id && d.status !== 'completed'
            );
            const nextDeadline = courseDeadlines.sort((a, b) =>
              a.due_date.localeCompare(b.due_date)
            )[0];

            return (
              <CourseCard
                key={course.id}
                course={course}
                deadlineCount={courseDeadlines.length}
                nextDeadlineDue={nextDeadline ? nextDeadline.due_date : null}
                onSelectCourse={(id) => router.push(`/deadlines?courseId=${id}`)}
                onDeleteCourse={handleDeleteCourse}
              />
            );
          })}
        </div>
      )}

      {/* Add Course Modal */}
      <AddCourseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCourseAdded={fetchData}
      />
    </div>
  );
}
