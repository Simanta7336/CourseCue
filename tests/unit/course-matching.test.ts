import { describe, it, expect } from 'vitest';
import { Course, matchCourse, normalizeCourseCode } from '@coursecue/shared';

describe('Course Matching Logic Tests', () => {
  const mockCourses: Course[] = [
    {
      id: 'c1',
      user_id: 'user1',
      semester_id: 's1',
      course_code: 'CSE317',
      course_name: 'Numerical Methods',
      instructor: 'Dr. Alan Vance',
      color_key: 'indigo',
      created_at: '',
      updated_at: ''
    },
    {
      id: 'c2',
      user_id: 'user1',
      semester_id: 's1',
      course_code: 'CSE321',
      course_name: 'Operating Systems',
      instructor: 'Prof. Brenda Chen',
      color_key: 'amber',
      created_at: '',
      updated_at: ''
    }
  ];

  it('normalizes course code strings correctly', () => {
    expect(normalizeCourseCode('cse 317')).toBe('CSE317');
    expect(normalizeCourseCode('CSE-317')).toBe('CSE317');
    expect(normalizeCourseCode('cse.317')).toBe('CSE317');
    expect(normalizeCourseCode('  cSe 317  ')).toBe('CSE317');
  });

  it('matches course with case-insensitive and whitespace normalized code', () => {
    const match = matchCourse('cse 317', null, mockCourses);
    expect(match.matchedCourse).not.toBeNull();
    expect(match.matchedCourse?.id).toBe('c1');
    expect(match.confidence).toBe(1.0);
  });

  it('matches course by course name when code is missing', () => {
    const match = matchCourse(null, 'Operating Systems', mockCourses);
    expect(match.matchedCourse).not.toBeNull();
    expect(match.matchedCourse?.id).toBe('c2');
    expect(match.confidence).toBeGreaterThanOrEqual(0.75);
  });

  it('returns no match and 0 confidence for unknown course code', () => {
    const match = matchCourse('BIO101', 'General Biology', mockCourses);
    expect(match.matchedCourse).toBeNull();
    expect(match.confidence).toBe(0);
    expect(match.matchType).toBe('none');
  });
});
