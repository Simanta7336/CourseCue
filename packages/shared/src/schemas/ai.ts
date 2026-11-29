import { z } from 'zod';

export const TaskTypeEnum = z.enum([
  'assignment',
  'quiz',
  'exam',
  'presentation',
  'project',
  'lab',
  'report',
  'viva',
  'reading',
  'other'
]);

export type TaskType = z.infer<typeof TaskTypeEnum>;

export const AIExtractionOutputSchema = z.object({
  isAcademicDeadline: z.boolean(),
  courseCode: z.string().nullable().transform(val => (val && val.trim().length > 0 ? val.trim() : null)),
  courseName: z.string().nullable().transform(val => (val && val.trim().length > 0 ? val.trim() : null)),
  title: z.string().nullable().transform(val => (val && val.trim().length > 0 ? val.trim() : null)),
  taskType: TaskTypeEnum.nullable().default(null),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be formatted as YYYY-MM-DD')
    .nullable()
    .default(null),
  dueTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be formatted as HH:mm in 24h format')
    .nullable()
    .default(null),
  hasSpecificTime: z.boolean().default(false),
  submissionPlatform: z.string().nullable().default(null),
  submissionUrl: z
    .string()
    .url()
    .nullable()
    .or(z.literal(''))
    .default(null)
    .transform(val => (val && val.trim().length > 0 ? val.trim() : null)),
  description: z.string().nullable().default(null),
  confidence: z.number().min(0).max(1).default(0.8),
  ambiguities: z.array(z.string()).default([])
});

export type AIExtractionOutput = z.infer<typeof AIExtractionOutputSchema>;

export const ExtractDeadlineRequestSchema = z.object({
  text: z.string().min(1, 'Announcement text cannot be empty').max(10000, 'Announcement text exceeds maximum allowed length'),
  captureTimestamp: z.string().datetime().optional(),
  timezone: z.string().default('UTC'),
  sourceType: z.enum(['pasted_text', 'chrome_extension', 'manual']).default('pasted_text'),
  sourceUrl: z.string().url().optional().or(z.literal('')),
  sourcePageTitle: z.string().optional()
});

export type ExtractDeadlineRequest = z.infer<typeof ExtractDeadlineRequestSchema>;
