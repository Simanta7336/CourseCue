import { TaskType } from '../schemas/ai';
import { DeadlinePriority, DeadlineStatus } from '../schemas/deadline';
import { CourseColor } from '../schemas/course';

export interface Profile {
  id: string;
  display_name: string;
  timezone: string;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Semester {
  id: string;
  user_id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  user_id: string;
  semester_id: string | null;
  course_code: string;
  course_name: string;
  instructor: string | null;
  color_key: CourseColor;
  created_at: string;
  updated_at: string;
}

export interface Deadline {
  id: string;
  user_id: string;
  course_id: string | null;
  semester_id: string | null;
  title: string;
  task_type: TaskType;
  description: string | null;
  due_date: string; // YYYY-MM-DD
  due_time: string | null; // HH:mm:ss or HH:mm
  due_at: string | null; // ISO timestamp
  has_specific_time: boolean;
  submission_platform: string | null;
  submission_url: string | null;
  source_type: 'manual' | 'pasted_text' | 'chrome_extension';
  source_url: string | null;
  source_text: string | null;
  status: DeadlineStatus;
  priority: DeadlinePriority;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  // Join fields
  course?: Course | null;
  semester?: Semester | null;
}

export interface Capture {
  id: string;
  user_id: string;
  source_type: 'pasted_text' | 'chrome_extension' | 'manual';
  source_url: string | null;
  source_page_title: string | null;
  source_text: string;
  captured_at: string;
  raw_extraction: Record<string, unknown>;
  course_id: string | null;
  suggested_course_code: string | null;
  suggested_title: string | null;
  suggested_task_type: TaskType | null;
  suggested_due_date: string | null;
  suggested_due_time: string | null;
  suggested_submission_platform: string | null;
  suggested_description: string | null;
  confidence: number | null;
  ambiguities: string[];
  status: 'pending' | 'confirmed' | 'dismissed';
  created_at: string;
  // Join fields
  course?: Course | null;
}

export interface ReminderPreferences {
  user_id: string;
  remind_7_days: boolean;
  remind_3_days: boolean;
  remind_1_day: boolean;
  remind_3_hours: boolean;
  updated_at: string;
}

export interface ExtensionToken {
  id: string;
  user_id: string;
  token_hash: string;
  label: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
}
