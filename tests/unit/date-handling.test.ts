import { describe, it, expect } from 'vitest';
import {
  formatDeadlineDue,
  getDeadlineUrgency,
  groupDeadlinesChronologically
} from '@coursecue/shared';
import { addDays, format, subDays } from 'date-fns';

describe('Date & Time Handling Tests', () => {
  it('preserves date-only deadlines and does NOT invent 11:59 PM', () => {
    const formatted = formatDeadlineDue('2026-12-05', null, false);
    expect(formatted).toContain('Dec 5, 2026');
    expect(formatted).toContain('Time not specified');
    expect(formatted).not.toContain('11:59 PM');
  });

  it('formats deadlines with specific times accurately', () => {
    const formatted = formatDeadlineDue('2026-12-05', '23:59', true);
    expect(formatted).toContain('Dec 5, 2026');
    expect(formatted).toContain('11:59 PM');
  });

  it('correctly calculates urgency for overdue deadlines', () => {
    const pastDate = format(subDays(new Date(), 2), 'yyyy-MM-dd');
    const urgency = getDeadlineUrgency(pastDate, '10:00', true, false, new Date());

    expect(urgency.isOverdue).toBe(true);
    expect(urgency.badgeVariant).toBe('overdue');
    expect(urgency.relativeText).toContain('Overdue');
  });

  it('marks completed deadlines with completed badge variant', () => {
    const pastDate = format(subDays(new Date(), 2), 'yyyy-MM-dd');
    const urgency = getDeadlineUrgency(pastDate, '10:00', true, true, new Date());

    expect(urgency.isOverdue).toBe(false);
    expect(urgency.badgeVariant).toBe('completed');
    expect(urgency.relativeText).toBe('Completed');
  });

  it('correctly calculates urgency for deadlines due today', () => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const urgency = getDeadlineUrgency(todayStr, '23:59', true, false, new Date());

    expect(urgency.isDueToday).toBe(true);
    expect(urgency.badgeVariant).toBe('due-soon');
  });

  it('groups deadlines chronologically into today, tomorrow, thisWeek, later', () => {
    const now = new Date();
    const todayStr = format(now, 'yyyy-MM-dd');
    const tomorrowStr = format(addDays(now, 1), 'yyyy-MM-dd');
    const in4DaysStr = format(addDays(now, 4), 'yyyy-MM-dd');
    const in14DaysStr = format(addDays(now, 14), 'yyyy-MM-dd');

    const testDeadlines = [
      { id: '1', title: 'Task Today', due_date: todayStr, due_time: '23:59', has_specific_time: true, status: 'upcoming' },
      { id: '2', title: 'Task Tomorrow', due_date: tomorrowStr, due_time: null, has_specific_time: false, status: 'upcoming' },
      { id: '3', title: 'Task This Week', due_date: in4DaysStr, due_time: null, has_specific_time: false, status: 'upcoming' },
      { id: '4', title: 'Task Later', due_date: in14DaysStr, due_time: null, has_specific_time: false, status: 'upcoming' }
    ];

    const grouped = groupDeadlinesChronologically(testDeadlines, now);

    expect(grouped.today.length).toBe(1);
    expect(grouped.today[0].title).toBe('Task Today');

    expect(grouped.tomorrow.length).toBe(1);
    expect(grouped.tomorrow[0].title).toBe('Task Tomorrow');

    expect(grouped.thisWeek.length).toBe(1);
    expect(grouped.thisWeek[0].title).toBe('Task This Week');

    expect(grouped.later.length).toBe(1);
    expect(grouped.later[0].title).toBe('Task Later');
  });
});
