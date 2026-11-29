import { describe, it, expect } from 'vitest';
import {
  createCourse,
  createDeadline,
  createSemester,
  deleteUserAccount,
  getCourses,
  getDeadlines,
  getProfile,
  getSemesters,
  upsertProfile
} from '../../apps/web/lib/dal';

describe('Account Deletion & Data Wipe Integration Tests', () => {
  it('cascades and completely erases all user data upon account deletion', async () => {
    const tempUserId = `wipe-user-${Date.now()}`;

    // 1. Setup user profile
    await upsertProfile({
      id: tempUserId,
      display_name: 'Wipe Me',
      timezone: 'America/Chicago'
    });

    // 2. Create semester
    const sem = await createSemester(tempUserId, {
      name: 'Spring 2027',
      startDate: '2027-01-10',
      endDate: '2027-05-15'
    });

    // 3. Create course
    const course = await createCourse(tempUserId, {
      courseCode: 'CS999',
      courseName: 'Temporary Course',
      semesterId: sem.id
    });

    // 4. Create deadline
    await createDeadline(tempUserId, {
      courseId: course.id,
      title: 'Temporary Assignment',
      taskType: 'assignment',
      dueDate: '2027-02-01',
      hasSpecificTime: false
    });

    // Verify entities exist
    expect(await getProfile(tempUserId)).not.toBeNull();
    expect((await getSemesters(tempUserId)).length).toBe(1);
    expect((await getCourses(tempUserId)).length).toBe(1);
    expect((await getDeadlines(tempUserId)).length).toBe(1);

    // 5. Delete user account
    await deleteUserAccount(tempUserId);

    // 6. Verify full wipe
    expect(await getSemesters(tempUserId)).toEqual([]);
    expect(await getCourses(tempUserId)).toEqual([]);
    expect(await getDeadlines(tempUserId)).toEqual([]);
  });
});
