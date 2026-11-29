'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, CheckCircle2, ArrowRight, Plus, Sparkles, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { CourseColor } from '@coursecue/shared';

interface CourseEntry {
  code: string;
  name: string;
  instructor?: string;
  color: CourseColor;
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Profile & Timezone
  const [displayName, setDisplayName] = useState('Alex Rivers');
  const [timezone, setTimezone] = useState('UTC');

  // Step 2: Semester
  const [semesterName, setSemesterName] = useState('Fall 2026');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-12-22');

  // Step 3: Courses
  const [courses, setCourses] = useState<CourseEntry[]>([
    { code: 'CSE317', name: 'Numerical Methods', instructor: 'Dr. Alan Vance', color: 'indigo' },
    { code: 'CSE321', name: 'Operating Systems', instructor: 'Prof. Brenda Chen', color: 'amber' }
  ]);
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newInstructor, setNewInstructor] = useState('');

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    try {
      const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (userTz) setTimezone(userTz);
    } catch {
      setTimezone('America/New_York');
    }
  }, []);

  const handleAddCourse = () => {
    if (!newCode.trim() || !newName.trim()) return;
    const colors: CourseColor[] = ['emerald', 'sky', 'purple', 'rose', 'indigo', 'amber'];
    const chosenColor = colors[courses.length % colors.length];

    setCourses([
      ...courses,
      {
        code: newCode.trim().toUpperCase(),
        name: newName.trim(),
        instructor: newInstructor.trim() || undefined,
        color: chosenColor
      }
    ]);
    setNewCode('');
    setNewName('');
    setNewInstructor('');
  };

  const handleFinishOnboarding = async () => {
    setIsLoading(true);
    try {
      // 1. Create semester
      await fetch('/api/semesters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: semesterName,
          startDate,
          endDate,
          isActive: true
        })
      });

      // 2. Create courses
      for (const c of courses) {
        await fetch('/api/courses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            courseCode: c.code,
            courseName: c.name,
            instructor: c.instructor || null,
            colorKey: c.color
          })
        });
      }

      setStep(4);
    } catch (err) {
      console.error(err);
      setStep(4);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-6">
      <div className="w-full max-w-xl">
        {/* Step Progress Indicators */}
        <div className="mb-8 flex items-center justify-between">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  step === s
                    ? 'bg-indigo-600 text-white'
                    : step > s
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {step > s ? <CheckCircle2 className="h-4 w-4" /> : s}
              </div>
              {s < 4 && (
                <div
                  className={`h-1 w-16 sm:w-24 transition-colors ${
                    step > s ? 'bg-emerald-600' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Card Body */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Welcome to CourseCue
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Let&apos;s personalize your profile and set your timezone for accurate date resolution.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Display Name"
                  placeholder="e.g. Alex Rivers"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Academic Timezone
                  </label>
                  <input
                    className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                  />
                  <p className="text-[11px] text-slate-400">
                    Auto-detected from your browser. Used to interpret relative dates like &quot;next Thursday&quot;.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={() => setStep(2)}>
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Current Semester
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Deadlines will be organized around this active academic term.
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Semester Name"
                  placeholder="e.g. Fall 2026"
                  value={semesterName}
                  onChange={(e) => setSemesterName(e.target.value)}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Start Date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                  />
                  <Input
                    label="End Date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={() => setStep(3)}>
                  <span>Continue to Courses</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Add Your Courses
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  CourseCue uses these course codes to automatically match announcements.
                </p>
              </div>

              {/* Existing course pills */}
              <div className="flex flex-wrap gap-2">
                {courses.map((c, i) => (
                  <Badge key={i} colorKey={c.color} className="text-xs px-2.5 py-1">
                    {c.code} — {c.name}
                  </Badge>
                ))}
              </div>

              {/* Add Course Inputs */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    placeholder="Code (e.g. CSE210)"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                  />
                  <Input
                    placeholder="Name (e.g. Electronics I)"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Instructor (Optional)"
                    value={newInstructor}
                    onChange={(e) => setNewInstructor(e.target.value)}
                  />
                  <Button type="button" variant="secondary" onClick={handleAddCourse}>
                    <Plus className="h-4 w-4" />
                    <span>Add</span>
                  </Button>
                </div>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button onClick={handleFinishOnboarding} isLoading={isLoading}>
                  <span>Finish Setup</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: Ready */}
          {step === 4 && (
            <div className="text-center py-6 space-y-6">
              <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  You&apos;re ready.
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                  Your courses and active semester are configured. You can now capture announcements or view your dashboard.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
                <Button
                  onClick={() => router.push('/dashboard')}
                  className="w-full sm:w-auto"
                >
                  <span>Go to Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <Button
                  variant="outline"
                  onClick={() => router.push('/capture')}
                  className="w-full sm:w-auto"
                >
                  <Sparkles className="h-4 w-4 text-indigo-600" />
                  <span>Capture your first deadline</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
