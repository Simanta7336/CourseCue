'use client';

import React, { useState } from 'react';
import { CourseColor, CourseColorEnum } from '@coursecue/shared';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

interface AddCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCourseAdded: () => void;
}

export function AddCourseModal({ isOpen, onClose, onCourseAdded }: AddCourseModalProps) {
  const [courseCode, setCourseCode] = useState('');
  const [courseName, setCourseName] = useState('');
  const [instructor, setInstructor] = useState('');
  const [colorKey, setColorKey] = useState<CourseColor>('indigo');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const colors: { key: CourseColor; label: string; bgClass: string }[] = [
    { key: 'indigo', label: 'Indigo', bgClass: 'bg-indigo-600' },
    { key: 'emerald', label: 'Emerald', bgClass: 'bg-emerald-600' },
    { key: 'sky', label: 'Sky', bgClass: 'bg-sky-500' },
    { key: 'amber', label: 'Amber', bgClass: 'bg-amber-500' },
    { key: 'rose', label: 'Rose', bgClass: 'bg-rose-500' },
    { key: 'purple', label: 'Purple', bgClass: 'bg-purple-600' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim()) {
      setError('Course code is required (e.g. CSE317)');
      return;
    }
    if (!courseName.trim()) {
      setError('Course name is required (e.g. Numerical Methods)');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode: courseCode.trim().toUpperCase(),
          courseName: courseName.trim(),
          instructor: instructor.trim() || null,
          colorKey
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to create course');
      }

      onCourseAdded();
      onClose();
      setCourseCode('');
      setCourseName('');
      setInstructor('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error adding course');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Course"
      description="Register a new academic course for intelligent deadline matching"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <Input
          label="Course Code *"
          placeholder="e.g. CSE317"
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          required
        />

        <Input
          label="Course Name *"
          placeholder="e.g. Numerical Methods"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
          required
        />

        <Input
          label="Instructor (Optional)"
          placeholder="e.g. Dr. Alan Vance"
          value={instructor}
          onChange={(e) => setInstructor(e.target.value)}
        />

        {/* Color Palette Choice */}
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Course Color Theme
          </label>
          <div className="flex items-center gap-3 pt-1">
            {colors.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setColorKey(c.key)}
                className={cn(
                  'h-8 w-8 rounded-full transition-transform focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-slate-900',
                  c.bgClass,
                  colorKey === c.key
                    ? 'ring-2 ring-indigo-600 scale-110 shadow-sm'
                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                )}
                title={c.label}
                aria-label={c.label}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isLoading}>
            Add Course
          </Button>
        </div>
      </form>
    </Modal>
  );
}
