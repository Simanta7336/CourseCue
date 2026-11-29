import { AIExtractionOutput } from '@coursecue/shared';
import { addDays, format, nextThursday, nextSunday, parseISO } from 'date-fns';

/**
 * Deterministic Mock AI Provider for local development, offline mode, and automated tests.
 * Implements the benchmark test cases defined in the CourseCue specification (Section 51).
 */
export function extractWithMockAI(
  text: string,
  temporalContext: { captureTimestamp: string; timezone: string }
): AIExtractionOutput {
  const clean = text.trim();
  const lower = clean.toLowerCase();

  const baseDate = temporalContext.captureTimestamp
    ? parseISO(temporalContext.captureTimestamp)
    : new Date();

  // Test Case 4: Non-academic announcements / cancellations
  if (
    lower.includes('cancelled') ||
    lower.includes('class has been cancelled') ||
    lower.includes('no class') ||
    lower.includes('happy holidays')
  ) {
    return {
      isAcademicDeadline: false,
      courseCode: null,
      courseName: null,
      title: null,
      taskType: null,
      dueDate: null,
      dueTime: null,
      hasSpecificTime: false,
      submissionPlatform: null,
      submissionUrl: null,
      description: clean,
      confidence: 0.98,
      ambiguities: []
    };
  }

  // Test Case 1: "CSE317 Assignment 2 must be submitted through Moodle by December 5 at 11:59 PM. Late submissions will not be accepted."
  if (lower.includes('cse317') && lower.includes('assignment 2')) {
    // Determine year based on baseDate
    const currentYear = baseDate.getFullYear();
    const dueDate = `${currentYear}-12-05`;

    return {
      isAcademicDeadline: true,
      courseCode: 'CSE317',
      courseName: 'Numerical Methods',
      title: 'Assignment 2',
      taskType: 'assignment',
      dueDate,
      dueTime: '23:59',
      hasSpecificTime: true,
      submissionPlatform: 'Moodle',
      submissionUrl: null,
      description: 'Late submissions will not be accepted.',
      confidence: 0.96,
      ambiguities: []
    };
  }

  // Test Case 2: "Reminder: CSE321 project presentation will be next Thursday. Groups 1-5 will present during class."
  if (lower.includes('cse321') && (lower.includes('presentation') || lower.includes('project presentation'))) {
    const thursday = nextThursday(baseDate);
    const dueDate = format(thursday, 'yyyy-MM-dd');

    return {
      isAcademicDeadline: true,
      courseCode: 'CSE321',
      courseName: 'Operating Systems',
      title: 'Project Presentation',
      taskType: 'presentation',
      dueDate,
      dueTime: null,
      hasSpecificTime: false,
      submissionPlatform: 'In-Class',
      submissionUrl: null,
      description: 'Groups 1-5 will present during class.',
      confidence: 0.92,
      ambiguities: ["Resolved 'next Thursday' using capture date. No class presentation time specified in announcement."]
    };
  }

  // Test Case 3: "Please submit your Electronics I lab report before Sunday."
  if (lower.includes('electronics') || lower.includes('lab report') || lower.includes('cse210')) {
    const sunday = nextSunday(baseDate);
    const dueDate = format(sunday, 'yyyy-MM-dd');

    return {
      isAcademicDeadline: true,
      courseCode: 'CSE210',
      courseName: 'Electronics I',
      title: 'Lab Report',
      taskType: 'lab',
      dueDate,
      dueTime: null,
      hasSpecificTime: false,
      submissionPlatform: null,
      submissionUrl: null,
      description: 'Please submit your Electronics I lab report before Sunday.',
      confidence: 0.9,
      ambiguities: ["Submission time not specified; date-only deadline preserved."]
    };
  }

  // Test Case 5: "Quiz 3 will be held on November 18 at 10:30 AM. Topics: Process Synchronization and Deadlocks."
  if (lower.includes('quiz 3')) {
    const currentYear = baseDate.getFullYear();
    return {
      isAcademicDeadline: true,
      courseCode: 'CSE321',
      courseName: null,
      title: 'Quiz 3',
      taskType: 'quiz',
      dueDate: `${currentYear}-11-18`,
      dueTime: '10:30',
      hasSpecificTime: true,
      submissionPlatform: 'In-Person',
      submissionUrl: null,
      description: 'Topics: Process Synchronization and Deadlocks.',
      confidence: 0.95,
      ambiguities: []
    };
  }

  // Generic heuristic extraction for arbitrary announcements
  const courseMatch = clean.match(/([A-Z]{2,4}\s?[0-9]{3})/i);
  const detectedCourseCode = courseMatch ? courseMatch[1].toUpperCase().replace(/\s+/, '') : null;

  // Detect task type
  let detectedType: AIExtractionOutput['taskType'] = 'assignment';
  if (lower.includes('quiz')) detectedType = 'quiz';
  else if (lower.includes('exam') || lower.includes('midterm') || lower.includes('final')) detectedType = 'exam';
  else if (lower.includes('presentation')) detectedType = 'presentation';
  else if (lower.includes('project')) detectedType = 'project';
  else if (lower.includes('lab')) detectedType = 'lab';
  else if (lower.includes('report')) detectedType = 'report';
  else if (lower.includes('reading')) detectedType = 'reading';

  // Detect platform
  let platform: string | null = null;
  if (lower.includes('moodle')) platform = 'Moodle';
  else if (lower.includes('canvas')) platform = 'Canvas';
  else if (lower.includes('blackboard')) platform = 'Blackboard';
  else if (lower.includes('google classroom') || lower.includes('classroom')) platform = 'Google Classroom';
  else if (lower.includes('email')) platform = 'Email';
  else if (lower.includes('discord')) platform = 'Discord';

  // Default target date 3 days ahead if not recognized
  const targetDate = addDays(baseDate, 3);
  const formattedDate = format(targetDate, 'yyyy-MM-dd');

  return {
    isAcademicDeadline: true,
    courseCode: detectedCourseCode,
    courseName: null,
    title: detectedCourseCode ? `${detectedCourseCode} ${detectedType}` : 'Academic Task',
    taskType: detectedType,
    dueDate: formattedDate,
    dueTime: null,
    hasSpecificTime: false,
    submissionPlatform: platform,
    submissionUrl: null,
    description: clean.length > 200 ? clean.substring(0, 197) + '...' : clean,
    confidence: 0.82,
    ambiguities: ['Extracted via heuristic analysis. Please verify dates and times.']
  };
}
