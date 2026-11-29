import {
  Profile,
  Semester,
  Course,
  Deadline,
  Capture,
  ReminderPreferences,
  ExtensionToken,
  CreateDeadlineInput,
  UpdateDeadlineInput,
  CreateCourseInput,
  CreateSemesterInput,
  UpdateCourseInput
} from '@coursecue/shared';
import { hashToken } from './tokenAuth';
import { addDays, format } from 'date-fns';

// -------------------------------------------------------------
// In-Memory Dev/Mock Store for Local Execution & Instant E2E
// -------------------------------------------------------------
class MockDataStore {
  profiles: Map<string, Profile> = new Map();
  semesters: Map<string, Semester> = new Map();
  courses: Map<string, Course> = new Map();
  deadlines: Map<string, Deadline> = new Map();
  captures: Map<string, Capture> = new Map();
  reminderPreferences: Map<string, ReminderPreferences> = new Map();
  extensionTokens: Map<string, ExtensionToken> = new Map();

  constructor() {
    this.seedDemoData();
  }

  seedDemoData() {
    const demoUserId = 'demo-user-alex';
    const now = new Date();
    const todayStr = format(now, 'yyyy-MM-dd');
    const inTwoDaysStr = format(addDays(now, 2), 'yyyy-MM-dd');
    const inFiveDaysStr = format(addDays(now, 5), 'yyyy-MM-dd');

    // Profile
    this.profiles.set(demoUserId, {
      id: demoUserId,
      display_name: 'Alex Rivers',
      timezone: 'America/New_York',
      onboarding_completed: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Semester
    const semesterId = 'sem-fall-2026';
    this.semesters.set(semesterId, {
      id: semesterId,
      user_id: demoUserId,
      name: 'Fall 2026',
      start_date: '2026-09-01',
      end_date: '2026-12-22',
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Courses
    const c1Id = 'course-cse317';
    const c2Id = 'course-cse321';
    const c3Id = 'course-cse210';
    const c4Id = 'course-mat203';

    this.courses.set(c1Id, {
      id: c1Id,
      user_id: demoUserId,
      semester_id: semesterId,
      course_code: 'CSE317',
      course_name: 'Numerical Methods',
      instructor: 'Dr. Alan Vance',
      color_key: 'indigo',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    this.courses.set(c2Id, {
      id: c2Id,
      user_id: demoUserId,
      semester_id: semesterId,
      course_code: 'CSE321',
      course_name: 'Operating Systems',
      instructor: 'Prof. Brenda Chen',
      color_key: 'amber',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    this.courses.set(c3Id, {
      id: c3Id,
      user_id: demoUserId,
      semester_id: semesterId,
      course_code: 'CSE210',
      course_name: 'Electronics I',
      instructor: 'Dr. Marcus Holt',
      color_key: 'emerald',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    this.courses.set(c4Id, {
      id: c4Id,
      user_id: demoUserId,
      semester_id: semesterId,
      course_code: 'MAT203',
      course_name: 'Linear Algebra',
      instructor: 'Prof. Sarah Miller',
      color_key: 'purple',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });

    // Deadlines
    const d1Id = 'deadline-1';
    this.deadlines.set(d1Id, {
      id: d1Id,
      user_id: demoUserId,
      course_id: c1Id,
      semester_id: semesterId,
      title: 'Assignment 1 — Matrix Iterations',
      task_type: 'assignment',
      description: 'Submit report and code via Moodle. Late submissions penalized 10% per day.',
      due_date: inTwoDaysStr,
      due_time: '23:59',
      due_at: `${inTwoDaysStr}T23:59:00Z`,
      has_specific_time: true,
      submission_platform: 'Moodle',
      submission_url: 'https://moodle.university.edu/mod/assign/view.php?id=317',
      source_type: 'manual',
      source_url: null,
      source_text: null,
      status: 'upcoming',
      priority: 'high',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      completed_at: null
    });

    const d2Id = 'deadline-2';
    this.deadlines.set(d2Id, {
      id: d2Id,
      user_id: demoUserId,
      course_id: c2Id,
      semester_id: semesterId,
      title: 'Quiz 2 — Threads & Concurrency',
      task_type: 'quiz',
      description: 'Covers synchronization primitives and semaphores.',
      due_date: inFiveDaysStr,
      due_time: '14:00',
      due_at: `${inFiveDaysStr}T14:00:00Z`,
      has_specific_time: true,
      submission_platform: 'In-Class',
      submission_url: null,
      source_type: 'manual',
      source_url: null,
      source_text: null,
      status: 'upcoming',
      priority: 'medium',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      completed_at: null
    });

    // Reminders
    this.reminderPreferences.set(demoUserId, {
      user_id: demoUserId,
      remind_7_days: false,
      remind_3_days: true,
      remind_1_day: true,
      remind_3_hours: true,
      updated_at: new Date().toISOString()
    });
  }
}

// Global singleton mock store instance
const mockStore = new MockDataStore();

function isRealSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes('mock-coursecue'));
}

// -------------------------------------------------------------
// Unified Data Access Layer (DAL)
// -------------------------------------------------------------

export async function getProfile(userId: string): Promise<Profile | null> {
  const profile = mockStore.profiles.get(userId);
  if (!profile) {
    // Auto-create default profile for demo user if missing
    const newProfile: Profile = {
      id: userId,
      display_name: 'Student',
      timezone: 'UTC',
      onboarding_completed: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    mockStore.profiles.set(userId, newProfile);
    return newProfile;
  }
  return profile;
}

export async function upsertProfile(profile: Partial<Profile> & { id: string }): Promise<Profile> {
  const existing = mockStore.profiles.get(profile.id) || {
    id: profile.id,
    display_name: 'Student',
    timezone: 'UTC',
    onboarding_completed: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };

  const updated: Profile = {
    ...existing,
    ...profile,
    updated_at: new Date().toISOString()
  };

  mockStore.profiles.set(profile.id, updated);
  return updated;
}

export async function getSemesters(userId: string): Promise<Semester[]> {
  return Array.from(mockStore.semesters.values()).filter(s => s.user_id === userId);
}

export async function createSemester(userId: string, input: CreateSemesterInput): Promise<Semester> {
  const id = `sem_${Date.now()}`;
  const semester: Semester = {
    id,
    user_id: userId,
    name: input.name,
    start_date: input.startDate,
    end_date: input.endDate,
    is_active: input.isActive ?? true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  mockStore.semesters.set(id, semester);
  return semester;
}

export async function getCourses(userId: string): Promise<Course[]> {
  return Array.from(mockStore.courses.values()).filter(c => c.user_id === userId);
}

export async function createCourse(userId: string, input: CreateCourseInput): Promise<Course> {
  const id = `course_${Date.now()}`;
  const course: Course = {
    id,
    user_id: userId,
    semester_id: input.semesterId || null,
    course_code: input.courseCode.trim().toUpperCase(),
    course_name: input.courseName.trim(),
    instructor: input.instructor?.trim() || null,
    color_key: input.colorKey || 'indigo',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  };
  mockStore.courses.set(id, course);
  return course;
}

export async function updateCourse(id: string, userId: string, input: UpdateCourseInput): Promise<Course | null> {
  const course = mockStore.courses.get(id);
  if (!course || course.user_id !== userId) return null;

  const updated: Course = {
    ...course,
    ...(input.courseCode ? { course_code: input.courseCode.trim().toUpperCase() } : {}),
    ...(input.courseName ? { course_name: input.courseName.trim() } : {}),
    ...(input.instructor !== undefined ? { instructor: input.instructor ? input.instructor.trim() : null } : {}),
    ...(input.colorKey ? { color_key: input.colorKey } : {}),
    updated_at: new Date().toISOString()
  };
  mockStore.courses.set(id, updated);
  return updated;
}

export async function deleteCourse(id: string, userId: string): Promise<boolean> {
  const course = mockStore.courses.get(id);
  if (!course || course.user_id !== userId) return false;
  mockStore.courses.delete(id);
  return true;
}

export async function getDeadlines(userId: string): Promise<Deadline[]> {
  const courses = await getCourses(userId);
  const courseMap = new Map(courses.map(c => [c.id, c]));

  const deadlines = Array.from(mockStore.deadlines.values())
    .filter(d => d.user_id === userId)
    .map(d => ({
      ...d,
      course: d.course_id ? courseMap.get(d.course_id) || null : null
    }));

  return deadlines.sort((a, b) => a.due_date.localeCompare(b.due_date));
}

export async function getDeadline(id: string, userId: string): Promise<Deadline | null> {
  const d = mockStore.deadlines.get(id);
  if (!d || d.user_id !== userId) return null;

  const course = d.course_id ? mockStore.courses.get(d.course_id) || null : null;
  return { ...d, course };
}

export async function createDeadline(userId: string, input: CreateDeadlineInput): Promise<Deadline> {
  const id = `deadline_${Date.now()}`;
  let dueAt: string | null = null;
  if (input.hasSpecificTime && input.dueTime) {
    dueAt = `${input.dueDate}T${input.dueTime}:00Z`;
  }

  const deadline: Deadline = {
    id,
    user_id: userId,
    course_id: input.courseId || null,
    semester_id: input.semesterId || null,
    title: input.title.trim(),
    task_type: input.taskType,
    description: input.description?.trim() || null,
    due_date: input.dueDate,
    due_time: input.hasSpecificTime ? input.dueTime || null : null,
    due_at: dueAt,
    has_specific_time: input.hasSpecificTime,
    submission_platform: input.submissionPlatform?.trim() || null,
    submission_url: input.submissionUrl?.trim() || null,
    source_type: input.sourceType || 'manual',
    source_url: input.sourceUrl || null,
    source_text: input.sourceText || null,
    status: 'upcoming',
    priority: input.priority || 'medium',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    completed_at: null
  };

  mockStore.deadlines.set(id, deadline);
  return deadline;
}

export async function updateDeadline(
  id: string,
  userId: string,
  input: UpdateDeadlineInput
): Promise<Deadline | null> {
  const existing = mockStore.deadlines.get(id);
  if (!existing || existing.user_id !== userId) return null;

  const hasSpecificTime = input.hasSpecificTime !== undefined ? input.hasSpecificTime : existing.has_specific_time;
  const dueDate = input.dueDate !== undefined ? input.dueDate : existing.due_date;
  const dueTime = input.dueTime !== undefined ? input.dueTime : existing.due_time;
  let dueAt = existing.due_at;
  if (dueDate) {
    dueAt = hasSpecificTime && dueTime ? `${dueDate}T${dueTime}:00Z` : null;
  }

  const updated: Deadline = {
    ...existing,
    ...(input.title !== undefined ? { title: input.title.trim() } : {}),
    ...(input.courseId !== undefined ? { course_id: input.courseId } : {}),
    ...(input.semesterId !== undefined ? { semester_id: input.semesterId } : {}),
    ...(input.taskType !== undefined ? { task_type: input.taskType } : {}),
    ...(input.dueDate !== undefined ? { due_date: input.dueDate } : {}),
    ...(input.dueTime !== undefined ? { due_time: input.dueTime } : {}),
    ...(input.hasSpecificTime !== undefined ? { has_specific_time: input.hasSpecificTime } : {}),
    due_at: dueAt,
    ...(input.priority !== undefined ? { priority: input.priority } : {}),
    ...(input.description !== undefined ? { description: input.description } : {}),
    ...(input.submissionPlatform !== undefined ? { submission_platform: input.submissionPlatform } : {}),
    ...(input.submissionUrl !== undefined ? { submission_url: input.submissionUrl } : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.completedAt !== undefined ? { completed_at: input.completedAt } : {}),
    updated_at: new Date().toISOString()
  };

  mockStore.deadlines.set(id, updated);
  return updated;
}

export async function deleteDeadline(id: string, userId: string): Promise<boolean> {
  const d = mockStore.deadlines.get(id);
  if (!d || d.user_id !== userId) return false;
  mockStore.deadlines.delete(id);
  return true;
}

export async function createCapture(userId: string, captureData: Omit<Capture, 'id' | 'created_at'>): Promise<Capture> {
  const id = `cap_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const capture: Capture = {
    ...captureData,
    id,
    user_id: userId,
    created_at: new Date().toISOString()
  };
  mockStore.captures.set(id, capture);
  return capture;
}

export async function getCapture(id: string, userId: string): Promise<Capture | null> {
  const c = mockStore.captures.get(id);
  if (!c || c.user_id !== userId) return null;
  return c;
}

export async function updateCaptureStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'dismissed',
  userId: string
): Promise<Capture | null> {
  const c = mockStore.captures.get(id);
  if (!c || c.user_id !== userId) return null;
  c.status = status;
  mockStore.captures.set(id, c);
  return c;
}

export async function getReminderPreferences(userId: string): Promise<ReminderPreferences> {
  const prefs = mockStore.reminderPreferences.get(userId);
  if (prefs) return prefs;
  const defaultPrefs: ReminderPreferences = {
    user_id: userId,
    remind_7_days: false,
    remind_3_days: true,
    remind_1_day: true,
    remind_3_hours: true,
    updated_at: new Date().toISOString()
  };
  mockStore.reminderPreferences.set(userId, defaultPrefs);
  return defaultPrefs;
}

export async function updateReminderPreferences(
  userId: string,
  prefs: Partial<ReminderPreferences>
): Promise<ReminderPreferences> {
  const existing = await getReminderPreferences(userId);
  const updated: ReminderPreferences = {
    ...existing,
    ...prefs,
    updated_at: new Date().toISOString()
  };
  mockStore.reminderPreferences.set(userId, updated);
  return updated;
}

export async function getExtensionTokens(userId: string): Promise<ExtensionToken[]> {
  return Array.from(mockStore.extensionTokens.values()).filter(t => t.user_id === userId);
}

export async function createExtensionToken(userId: string, label: string, tokenHash: string): Promise<ExtensionToken> {
  const id = `token_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  const token: ExtensionToken = {
    id,
    user_id: userId,
    token_hash: tokenHash,
    label,
    created_at: new Date().toISOString(),
    last_used_at: null,
    revoked_at: null
  };
  mockStore.extensionTokens.set(tokenHash, token);
  return token;
}

export async function verifyExtensionToken(tokenHash: string): Promise<ExtensionToken | null> {
  const token = mockStore.extensionTokens.get(tokenHash);
  if (!token || token.revoked_at) return null;
  // Update last_used_at
  token.last_used_at = new Date().toISOString();
  return token;
}

export async function revokeExtensionToken(id: string, userId: string): Promise<boolean> {
  for (const token of mockStore.extensionTokens.values()) {
    if (token.id === id && token.user_id === userId) {
      token.revoked_at = new Date().toISOString();
      return true;
    }
  }
  return false;
}

export async function deleteUserAccount(userId: string): Promise<void> {
  // Cascade delete all user data in dependency order

  // 1. Extension tokens
  for (const [key, token] of mockStore.extensionTokens) {
    if (token.user_id === userId) mockStore.extensionTokens.delete(key);
  }

  // 2. Captures
  for (const [key, capture] of mockStore.captures) {
    if (capture.user_id === userId) mockStore.captures.delete(key);
  }

  // 3. Deadlines
  for (const [key, deadline] of mockStore.deadlines) {
    if (deadline.user_id === userId) mockStore.deadlines.delete(key);
  }

  // 4. Courses
  for (const [key, course] of mockStore.courses) {
    if (course.user_id === userId) mockStore.courses.delete(key);
  }

  // 5. Semesters
  for (const [key, semester] of mockStore.semesters) {
    if (semester.user_id === userId) mockStore.semesters.delete(key);
  }

  // 6. Reminder preferences
  mockStore.reminderPreferences.delete(userId);

  // 7. Profile
  mockStore.profiles.delete(userId);
}
