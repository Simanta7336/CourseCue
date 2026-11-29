import { describe, it, expect } from 'vitest';
import { Deadline, detectDuplicateDeadline, stringSimilarity } from '@coursecue/shared';

describe('Duplicate Detection Tests', () => {
  const existingDeadlines: Deadline[] = [
    {
      id: 'd1',
      user_id: 'user1',
      course_id: 'c1',
      semester_id: 's1',
      title: 'Assignment 2 — Numerical Methods',
      task_type: 'assignment',
      description: null,
      due_date: '2026-12-05',
      due_time: '23:59',
      due_at: '2026-12-05T23:59:00Z',
      has_specific_time: true,
      submission_platform: 'Moodle',
      submission_url: null,
      source_type: 'manual',
      source_url: null,
      source_text: null,
      status: 'upcoming',
      priority: 'high',
      created_at: '',
      updated_at: '',
      completed_at: null
    }
  ];

  it('computes token-based string similarity accurately', () => {
    expect(stringSimilarity('Assignment 2', 'Assignment 2')).toBe(1.0);
    expect(stringSimilarity('Assignment 2', 'Assignment 2: Matrices')).toBeGreaterThan(0.5);
    expect(stringSimilarity('Assignment 2', 'Final Exam')).toBeLessThan(0.3);
  });

  it('detects duplicate when same course, same date, and similar title exist', () => {
    const candidate = {
      courseId: 'c1',
      title: 'Assignment 2',
      dueDate: '2026-12-05',
      dueTime: '23:59'
    };

    const result = detectDuplicateDeadline(candidate, existingDeadlines);
    expect(result.isDuplicate).toBe(true);
    expect(result.existingDeadline?.id).toBe('d1');
    expect(result.reason).toContain('Matches existing deadline');
  });

  it('does NOT flag as duplicate when dates differ', () => {
    const candidate = {
      courseId: 'c1',
      title: 'Assignment 2',
      dueDate: '2026-12-15' // Different date
    };

    const result = detectDuplicateDeadline(candidate, existingDeadlines);
    expect(result.isDuplicate).toBe(false);
    expect(result.existingDeadline).toBeNull();
  });

  it('does NOT flag as duplicate when task titles are completely unrelated', () => {
    const candidate = {
      courseId: 'c1',
      title: 'Midterm Exam 1',
      dueDate: '2026-12-05'
    };

    const result = detectDuplicateDeadline(candidate, existingDeadlines);
    expect(result.isDuplicate).toBe(false);
  });
});
