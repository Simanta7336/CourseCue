import { describe, it, expect } from 'vitest';
import { AIExtractionOutputSchema, ExtractDeadlineRequestSchema } from '@coursecue/shared';
import { extractWithMockAI } from '@/lib/ai/mockProvider';

describe('AI Response Validation & Extraction Tests', () => {
  it('validates a correct structured AI response', () => {
    const validData = {
      isAcademicDeadline: true,
      courseCode: 'CSE317',
      courseName: 'Numerical Methods',
      title: 'Assignment 2',
      taskType: 'assignment',
      dueDate: '2026-12-05',
      dueTime: '23:59',
      hasSpecificTime: true,
      submissionPlatform: 'Moodle',
      submissionUrl: 'https://moodle.university.edu',
      description: 'Late submissions will not be accepted.',
      confidence: 0.95,
      ambiguities: []
    };

    const parsed = AIExtractionOutputSchema.parse(validData);
    expect(parsed.isAcademicDeadline).toBe(true);
    expect(parsed.courseCode).toBe('CSE317');
    expect(parsed.dueTime).toBe('23:59');
    expect(parsed.hasSpecificTime).toBe(true);
  });

  it('rejects an invalid date format in AI response', () => {
    const invalidDate = {
      isAcademicDeadline: true,
      courseCode: 'CSE317',
      courseName: null,
      title: 'Quiz 1',
      taskType: 'quiz',
      dueDate: '12/05/2026', // Not YYYY-MM-DD
      dueTime: null,
      hasSpecificTime: false,
      submissionPlatform: null,
      submissionUrl: null,
      description: null,
      confidence: 0.9,
      ambiguities: []
    };

    expect(() => AIExtractionOutputSchema.parse(invalidDate)).toThrow();
  });

  it('handles Example 1: CSE317 Assignment 2 with exact time and platform', () => {
    const announcement = 'CSE317 Assignment 2 must be submitted through Moodle by December 5 at 11:59 PM. Late submissions will not be accepted.';
    const result = extractWithMockAI(announcement, {
      captureTimestamp: '2026-11-28T12:00:00Z',
      timezone: 'America/New_York'
    });

    expect(result.isAcademicDeadline).toBe(true);
    expect(result.courseCode).toBe('CSE317');
    expect(result.title).toBe('Assignment 2');
    expect(result.taskType).toBe('assignment');
    expect(result.dueDate).toBe('2026-12-05');
    expect(result.dueTime).toBe('23:59');
    expect(result.hasSpecificTime).toBe(true);
    expect(result.submissionPlatform).toBe('Moodle');
  });

  it('handles Example 2: Relative date "next Thursday" and no specified time', () => {
    const announcement = 'Reminder: CSE321 project presentation will be next Thursday. Groups 1-5 will present during class.';
    const result = extractWithMockAI(announcement, {
      captureTimestamp: '2026-11-28T12:00:00Z', // Saturday Nov 28
      timezone: 'America/New_York'
    });

    expect(result.isAcademicDeadline).toBe(true);
    expect(result.courseCode).toBe('CSE321');
    expect(result.taskType).toBe('presentation');
    expect(result.dueDate).toBe('2026-12-03'); // Next Thursday
    expect(result.hasSpecificTime).toBe(false);
    expect(result.dueTime).toBeNull();
  });

  it('handles Example 3: Electronics I lab report before Sunday (date-only)', () => {
    const announcement = 'Please submit your Electronics I lab report before Sunday.';
    const result = extractWithMockAI(announcement, {
      captureTimestamp: '2026-11-28T12:00:00Z',
      timezone: 'America/New_York'
    });

    expect(result.isAcademicDeadline).toBe(true);
    expect(result.courseCode).toBe('CSE210');
    expect(result.taskType).toBe('lab');
    expect(result.hasSpecificTime).toBe(false);
    expect(result.dueTime).toBeNull();
  });

  it('handles Example 4: Class cancellation is not an academic deadline', () => {
    const announcement = 'Class has been cancelled tomorrow.';
    const result = extractWithMockAI(announcement, {
      captureTimestamp: '2026-11-28T12:00:00Z',
      timezone: 'America/New_York'
    });

    expect(result.isAcademicDeadline).toBe(false);
    expect(result.dueDate).toBeNull();
  });

  it('handles Example 5: Quiz 3 with specific time and topics in description', () => {
    const announcement = 'Quiz 3 will be held on November 18 at 10:30 AM. Topics: Process Synchronization and Deadlocks.';
    const result = extractWithMockAI(announcement, {
      captureTimestamp: '2026-11-01T12:00:00Z',
      timezone: 'America/New_York'
    });

    expect(result.isAcademicDeadline).toBe(true);
    expect(result.taskType).toBe('quiz');
    expect(result.dueDate).toBe('2026-11-18');
    expect(result.dueTime).toBe('10:30');
    expect(result.hasSpecificTime).toBe(true);
    expect(result.description).toContain('Process Synchronization and Deadlocks');
  });

  it('validates announcement length limits to protect against huge payloads', () => {
    const hugeText = 'a'.repeat(10001);
    expect(() =>
      ExtractDeadlineRequestSchema.parse({
        text: hugeText
      })
    ).toThrow();
  });
});
