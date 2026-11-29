import { Course } from '../types';

export interface CourseMatchResult {
  matchedCourse: Course | null;
  confidence: number;
  matchType: 'exact_code' | 'normalized_code' | 'name_contains' | 'none';
}

/**
 * Normalizes course codes by removing spaces, dashes, dots, and converting to uppercase.
 * e.g., "cse 317", "CSE-317", "cse.317" all become "CSE317".
 */
export function normalizeCourseCode(code: string | null | undefined): string {
  if (!code) return '';
  return code
    .toUpperCase()
    .replace(/[\s\-_.]/g, '')
    .trim();
}

/**
 * Finds the best course match from the student's enrolled courses.
 */
export function matchCourse(
  extractedCode: string | null | undefined,
  extractedName: string | null | undefined,
  courses: Course[]
): CourseMatchResult {
  if (!courses || courses.length === 0) {
    return { matchedCourse: null, confidence: 0, matchType: 'none' };
  }

  const normTargetCode = normalizeCourseCode(extractedCode);
  const normTargetName = (extractedName || '').trim().toLowerCase();

  // 1. Exact normalized course_code match
  if (normTargetCode) {
    for (const course of courses) {
      if (normalizeCourseCode(course.course_code) === normTargetCode) {
        return {
          matchedCourse: course,
          confidence: 1.0,
          matchType: 'normalized_code'
        };
      }
    }
  }

  // 2. Substring match on course_code (e.g., "CSE 317" vs "CSE317A")
  if (normTargetCode.length >= 4) {
    for (const course of courses) {
      const normCourse = normalizeCourseCode(course.course_code);
      if (normCourse.includes(normTargetCode) || normTargetCode.includes(normCourse)) {
        return {
          matchedCourse: course,
          confidence: 0.85,
          matchType: 'normalized_code'
        };
      }
    }
  }

  // 3. Match against course_name
  if (normTargetName.length >= 4) {
    for (const course of courses) {
      const currentName = course.course_name.trim().toLowerCase();
      if (currentName === normTargetName || currentName.includes(normTargetName) || normTargetName.includes(currentName)) {
        return {
          matchedCourse: course,
          confidence: 0.75,
          matchType: 'name_contains'
        };
      }
    }
  }

  return {
    matchedCourse: null,
    confidence: 0,
    matchType: 'none'
  };
}
