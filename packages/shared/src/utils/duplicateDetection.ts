import { Deadline } from '../types';

export interface DuplicateCheckCandidate {
  courseId: string | null;
  title: string;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string | null;
}

export interface DuplicateDetectionResult {
  isDuplicate: boolean;
  confidence: number;
  existingDeadline: Deadline | null;
  reason: string | null;
}

/**
 * Calculates string similarity between 0 and 1 using token-based Jaccard similarity.
 */
export function stringSimilarity(strA: string, strB: string): number {
  const cleanA = strA.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const cleanB = strB.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();

  if (cleanA === cleanB) return 1.0;
  if (!cleanA || !cleanB) return 0.0;

  const tokensA = new Set(cleanA.split(/\s+/).filter(Boolean));
  const tokensB = new Set(cleanB.split(/\s+/).filter(Boolean));

  const intersection = new Set([...tokensA].filter(x => tokensB.has(x)));
  const union = new Set([...tokensA, ...tokensB]);

  return union.size > 0 ? intersection.size / union.size : 0;
}

/**
 * Detects if a candidate deadline is a duplicate of any existing deadline.
 */
export function detectDuplicateDeadline(
  candidate: DuplicateCheckCandidate,
  existingDeadlines: Deadline[]
): DuplicateDetectionResult {
  if (!existingDeadlines || existingDeadlines.length === 0) {
    return { isDuplicate: false, confidence: 0, existingDeadline: null, reason: null };
  }

  for (const existing of existingDeadlines) {
    // 1. If course matches (or both are unassigned)
    const courseMatches =
      (!candidate.courseId && !existing.course_id) ||
      (candidate.courseId && existing.course_id && candidate.courseId === existing.course_id);

    // 2. Exact same date
    const dateMatches = candidate.dueDate === existing.due_date;

    // 3. Title similarity
    const titleSim = stringSimilarity(candidate.title, existing.title);

    // High confidence duplicate: Same course, same date, similar title (> 0.5)
    if (courseMatches && dateMatches && titleSim >= 0.5) {
      return {
        isDuplicate: true,
        confidence: Math.min(1.0, 0.5 + titleSim * 0.5),
        existingDeadline: existing,
        reason: `Matches existing deadline "${existing.title}" on ${existing.due_date}`
      };
    }

    // Exact title and exact date, even if course wasn't set yet
    if (dateMatches && titleSim >= 0.8) {
      return {
        isDuplicate: true,
        confidence: 0.9,
        existingDeadline: existing,
        reason: `Identical task "${existing.title}" due on the same date`
      };
    }
  }

  return { isDuplicate: false, confidence: 0, existingDeadline: null, reason: null };
}
