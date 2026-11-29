import { describe, it, expect } from 'vitest';
import {
  createCapture,
  getCapture,
  updateCaptureStatus,
  createDeadline,
  getDeadlines
} from '@/lib/dal';

describe('Captures Review & Confirmation Flow Tests', () => {
  const userId = 'student-test-review';

  it('creates an unconfirmed pending capture record without creating a confirmed deadline', async () => {
    const initialDeadlines = await getDeadlines(userId);
    const initialCount = initialDeadlines.length;

    const capture = await createCapture(userId, {
      user_id: userId,
      source_type: 'pasted_text',
      source_url: null,
      source_page_title: null,
      source_text: 'CSE317 Assignment 2 must be submitted by Dec 5 at 11:59 PM.',
      captured_at: new Date().toISOString(),
      raw_extraction: { isAcademicDeadline: true },
      course_id: null,
      suggested_course_code: 'CSE317',
      suggested_title: 'Assignment 2',
      suggested_task_type: 'assignment',
      suggested_due_date: '2026-12-05',
      suggested_due_time: '23:59',
      suggested_submission_platform: 'Moodle',
      suggested_description: null,
      confidence: 0.95,
      ambiguities: [],
      status: 'pending'
    });

    expect(capture.id).toBeDefined();
    expect(capture.status).toBe('pending');

    // Invariant: AI extraction must NOT automatically create a confirmed deadline
    const currentDeadlines = await getDeadlines(userId);
    expect(currentDeadlines.length).toBe(initialCount);
  });

  it('confirms capture, creating the deadline and updating status to confirmed', async () => {
    const capture = await createCapture(userId, {
      user_id: userId,
      source_type: 'pasted_text',
      source_url: null,
      source_page_title: null,
      source_text: 'MATH203 Quiz 1 on Monday.',
      captured_at: new Date().toISOString(),
      raw_extraction: { isAcademicDeadline: true },
      course_id: null,
      suggested_course_code: 'MATH203',
      suggested_title: 'Quiz 1',
      suggested_task_type: 'quiz',
      suggested_due_date: '2026-12-08',
      suggested_due_time: null,
      suggested_submission_platform: null,
      suggested_description: null,
      confidence: 0.9,
      ambiguities: [],
      status: 'pending'
    });

    // Student confirms on the review screen
    const confirmedDeadline = await createDeadline(userId, {
      title: capture.suggested_title || 'Quiz 1',
      taskType: 'quiz',
      dueDate: '2026-12-08',
      hasSpecificTime: false,
      sourceType: 'pasted_text',
      sourceText: capture.source_text
    });

    await updateCaptureStatus(capture.id, 'confirmed', userId);

    const updatedCapture = await getCapture(capture.id, userId);
    expect(updatedCapture?.status).toBe('confirmed');

    const userDeadlines = await getDeadlines(userId);
    const saved = userDeadlines.find(d => d.id === confirmedDeadline.id);
    expect(saved).toBeDefined();
    expect(saved?.title).toBe('Quiz 1');
  });

  it('allows dismissing an extraction without saving a deadline', async () => {
    const capture = await createCapture(userId, {
      user_id: userId,
      source_type: 'pasted_text',
      source_url: null,
      source_page_title: null,
      source_text: 'Optional workshop Friday.',
      captured_at: new Date().toISOString(),
      raw_extraction: { isAcademicDeadline: true },
      course_id: null,
      suggested_course_code: null,
      suggested_title: 'Optional Workshop',
      suggested_task_type: 'other',
      suggested_due_date: '2026-12-11',
      suggested_due_time: null,
      suggested_submission_platform: null,
      suggested_description: null,
      confidence: 0.7,
      ambiguities: [],
      status: 'pending'
    });

    await updateCaptureStatus(capture.id, 'dismissed', userId);

    const dismissed = await getCapture(capture.id, userId);
    expect(dismissed?.status).toBe('dismissed');
  });
});
