import { describe, it, expect } from 'vitest';
import {
  createDeadline,
  getDeadline,
  getDeadlines,
  updateDeadline,
  deleteDeadline
} from '@/lib/dal';
import { CreateDeadlineSchema } from '@coursecue/shared';

describe('Deadlines CRUD Integration & Access Isolation Tests', () => {
  const userIdA = 'test-user-alice';
  const userIdB = 'test-user-bob';

  it('validates and creates a deadline manually for a user', async () => {
    const rawInput = {
      title: 'Lab 3: Filter Circuits',
      taskType: 'lab' as const,
      dueDate: '2026-11-30',
      hasSpecificTime: true,
      dueTime: '17:00',
      submissionPlatform: 'Canvas',
      sourceType: 'manual' as const
    };

    const validated = CreateDeadlineSchema.parse(rawInput);
    const created = await createDeadline(userIdA, validated);

    expect(created.id).toBeDefined();
    expect(created.user_id).toBe(userIdA);
    expect(created.title).toBe('Lab 3: Filter Circuits');
    expect(created.due_date).toBe('2026-11-30');
    expect(created.status).toBe('upcoming');
  });

  it('updates a deadline status to completed', async () => {
    const created = await createDeadline(userIdA, {
      title: 'Assignment 1',
      taskType: 'assignment',
      dueDate: '2026-12-01',
      hasSpecificTime: false,
      sourceType: 'manual'
    });

    const updated = await updateDeadline(created.id, userIdA, {
      status: 'completed',
      completedAt: new Date().toISOString()
    });

    expect(updated).not.toBeNull();
    expect(updated?.status).toBe('completed');
    expect(updated?.completed_at).toBeDefined();
  });

  it('updates deadline content details (edit modal flow)', async () => {
    const created = await createDeadline(userIdA, {
      title: 'Original Title',
      taskType: 'assignment',
      dueDate: '2026-12-05',
      hasSpecificTime: false,
      sourceType: 'manual',
      priority: 'low'
    });

    const updated = await updateDeadline(created.id, userIdA, {
      title: 'Updated Final Project Title',
      taskType: 'project',
      dueDate: '2026-12-10',
      hasSpecificTime: true,
      dueTime: '23:59',
      submissionPlatform: 'GitHub Classroom',
      description: 'Group submission of 3 students',
      priority: 'high'
    });

    expect(updated).not.toBeNull();
    expect(updated?.title).toBe('Updated Final Project Title');
    expect(updated?.task_type).toBe('project');
    expect(updated?.due_date).toBe('2026-12-10');
    expect(updated?.due_time).toBe('23:59');
    expect(updated?.has_specific_time).toBe(true);
    expect(updated?.submission_platform).toBe('GitHub Classroom');
    expect(updated?.description).toBe('Group submission of 3 students');
    expect(updated?.priority).toBe('high');
  });

  it('prevents another user from accessing or updating user records (RLS enforcement)', async () => {
    const created = await createDeadline(userIdA, {
      title: 'Private Assignment',
      taskType: 'assignment',
      dueDate: '2026-12-01',
      hasSpecificTime: false,
      sourceType: 'manual'
    });

    // User B attempts to fetch User A's deadline
    const fetchedByB = await getDeadline(created.id, userIdB);
    expect(fetchedByB).toBeNull();

    // User B attempts to mutate User A's deadline
    const updatedByB = await updateDeadline(created.id, userIdB, {
      title: 'Hacked Title'
    });
    expect(updatedByB).toBeNull();

    // User B attempts to delete User A's deadline
    const deletedByB = await deleteDeadline(created.id, userIdB);
    expect(deletedByB).toBe(false);

    // Verify original deadline remains intact
    const original = await getDeadline(created.id, userIdA);
    expect(original?.title).toBe('Private Assignment');
  });

  it('deletes a deadline when requested by its owner', async () => {
    const created = await createDeadline(userIdA, {
      title: 'Temporary Deadline',
      taskType: 'reading',
      dueDate: '2026-12-02',
      hasSpecificTime: false,
      sourceType: 'manual'
    });

    const deleted = await deleteDeadline(created.id, userIdA);
    expect(deleted).toBe(true);

    const fetched = await getDeadline(created.id, userIdA);
    expect(fetched).toBeNull();
  });
});
