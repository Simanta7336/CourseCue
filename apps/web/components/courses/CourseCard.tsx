'use client';

import React from 'react';
import { Course } from '@coursecue/shared';
import { Badge } from '@/components/ui/Badge';
import { GraduationCap, User, Calendar, Trash2 } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  deadlineCount: number;
  nextDeadlineDue?: string | null;
  onSelectCourse: (courseId: string) => void;
  onDeleteCourse: (courseId: string) => void;
}

export function CourseCard({
  course,
  deadlineCount,
  nextDeadlineDue,
  onSelectCourse,
  onDeleteCourse
}: CourseCardProps) {
  return (
    <div
      onClick={() => onSelectCourse(course.id)}
      className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 cursor-pointer"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <Badge colorKey={course.color_key} className="text-xs font-semibold px-2.5 py-1">
            {course.course_code}
          </Badge>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteCourse(course.id);
            }}
            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 rounded transition-opacity"
            title="Delete course"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          {course.course_name}
        </h3>

        {course.instructor && (
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <User className="h-3.5 w-3.5" />
            <span>{course.instructor}</span>
          </p>
        )}
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-600 dark:text-slate-300">
          {deadlineCount} {deadlineCount === 1 ? 'deadline' : 'deadlines'}
        </span>

        {nextDeadlineDue ? (
          <span className="flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">
            <Calendar className="h-3 w-3" />
            Next: {nextDeadlineDue}
          </span>
        ) : (
          <span className="text-[11px] text-slate-400">No active tasks</span>
        )}
      </div>
    </div>
  );
}
