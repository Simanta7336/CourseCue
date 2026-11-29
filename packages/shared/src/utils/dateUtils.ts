import { format, parseISO, isToday, isTomorrow, isPast, isBefore, addDays, startOfDay, endOfDay, differenceInDays, differenceInHours, differenceInMinutes } from 'date-fns';

export interface UrgencyInfo {
  isOverdue: boolean;
  isDueToday: boolean;
  isDueTomorrow: boolean;
  isDueThisWeek: boolean;
  relativeText: string;
  badgeVariant: 'overdue' | 'due-soon' | 'upcoming' | 'completed';
}

/**
 * Formats a deadline's due date and time cleanly.
 * Preserves the critical invariant: when hasSpecificTime is false, do not invent 11:59 PM.
 */
export function formatDeadlineDue(dueDateStr: string, dueTimeStr: string | null, hasSpecificTime: boolean): string {
  try {
    const parsedDate = parseISO(dueDateStr);
    const dateFormatted = format(parsedDate, 'MMM d, yyyy');

    if (!hasSpecificTime || !dueTimeStr) {
      return `${dateFormatted} • Time not specified`;
    }

    // Format HH:mm into h:mm a
    const [hours, minutes] = dueTimeStr.split(':').map(Number);
    const dateWithTime = new Date(parsedDate);
    dateWithTime.setHours(hours, minutes, 0, 0);

    const timeFormatted = format(dateWithTime, 'h:mm a');
    return `${dateFormatted} • ${timeFormatted}`;
  } catch {
    return dueDateStr;
  }
}

/**
 * Computes urgency and relative remaining time.
 */
export function getDeadlineUrgency(
  dueDateStr: string,
  dueTimeStr: string | null,
  hasSpecificTime: boolean,
  isCompleted: boolean = false,
  now: Date = new Date()
): UrgencyInfo {
  if (isCompleted) {
    return {
      isOverdue: false,
      isDueToday: false,
      isDueTomorrow: false,
      isDueThisWeek: false,
      relativeText: 'Completed',
      badgeVariant: 'completed'
    };
  }

  const parsedDate = parseISO(dueDateStr);
  const targetDate = new Date(parsedDate);

  if (hasSpecificTime && dueTimeStr) {
    const [h, m] = dueTimeStr.split(':').map(Number);
    targetDate.setHours(h, m, 59, 999);
  } else {
    // For date-only deadlines, end of that calendar day marks overdue
    targetDate.setHours(23, 59, 59, 999);
  }

  const isOverdue = isPast(targetDate) && !isCompleted;
  const today = isToday(parsedDate);
  const tomorrow = isTomorrow(parsedDate);
  const daysDiff = differenceInDays(targetDate, now);
  const hoursDiff = differenceInHours(targetDate, now);
  const minutesDiff = differenceInMinutes(targetDate, now);

  const isDueThisWeek = daysDiff >= 0 && daysDiff <= 7;

  let relativeText = '';
  let badgeVariant: UrgencyInfo['badgeVariant'] = 'upcoming';

  if (isOverdue) {
    badgeVariant = 'overdue';
    const overdueDays = Math.abs(daysDiff);
    if (overdueDays === 0) {
      relativeText = 'Overdue by a few hours';
    } else if (overdueDays === 1) {
      relativeText = 'Overdue by 1 day';
    } else {
      relativeText = `Overdue by ${overdueDays} days`;
    }
  } else if (today) {
    badgeVariant = 'due-soon';
    if (hasSpecificTime && hoursDiff > 0) {
      relativeText = `Due today (${hoursDiff}h left)`;
    } else if (hasSpecificTime && minutesDiff > 0) {
      relativeText = `Due in ${minutesDiff} mins`;
    } else {
      relativeText = 'Due today';
    }
  } else if (tomorrow) {
    badgeVariant = 'due-soon';
    relativeText = 'Due tomorrow';
  } else if (daysDiff <= 7) {
    badgeVariant = daysDiff <= 2 ? 'due-soon' : 'upcoming';
    relativeText = `${daysDiff} days left`;
  } else {
    badgeVariant = 'upcoming';
    relativeText = `In ${daysDiff} days`;
  }

  return {
    isOverdue,
    isDueToday: today,
    isDueTomorrow: tomorrow,
    isDueThisWeek,
    relativeText,
    badgeVariant
  };
}

/**
 * Chronological grouping for Dashboard "Next Up" section:
 * 'Today' | 'Tomorrow' | 'This Week' | 'Later' | 'Overdue'
 */
export function groupDeadlinesChronologically<T extends { due_date: string; due_time: string | null; has_specific_time: boolean; status: string }>(
  items: T[],
  now: Date = new Date()
): {
  overdue: T[];
  today: T[];
  tomorrow: T[];
  thisWeek: T[];
  later: T[];
} {
  const overdue: T[] = [];
  const today: T[] = [];
  const tomorrow: T[] = [];
  const thisWeek: T[] = [];
  const later: T[] = [];

  const startOfToday = startOfDay(now);
  const startOfTomorrow = startOfDay(addDays(now, 1));
  const endOfThisWeek = endOfDay(addDays(now, 7));

  for (const item of items) {
    if (item.status === 'completed') continue;

    const parsedDate = parseISO(item.due_date);
    const deadlineDateTime = new Date(parsedDate);
    if (item.has_specific_time && item.due_time) {
      const [h, m] = item.due_time.split(':').map(Number);
      deadlineDateTime.setHours(h, m, 59, 999);
    } else {
      deadlineDateTime.setHours(23, 59, 59, 999);
    }

    if (isBefore(deadlineDateTime, now)) {
      overdue.push(item);
    } else if (isToday(parsedDate)) {
      today.push(item);
    } else if (isTomorrow(parsedDate)) {
      tomorrow.push(item);
    } else if (isBefore(deadlineDateTime, endOfThisWeek)) {
      thisWeek.push(item);
    } else {
      later.push(item);
    }
  }

  return { overdue, today, tomorrow, thisWeek, later };
}
