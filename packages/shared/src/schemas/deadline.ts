import { z } from 'zod';
import { TaskTypeEnum } from './ai';

export const DeadlineStatusEnum = z.enum(['upcoming', 'completed', 'overdue']);
export type DeadlineStatus = z.infer<typeof DeadlineStatusEnum>;

export const DeadlinePriorityEnum = z.enum(['low', 'medium', 'high']);
export type DeadlinePriority = z.infer<typeof DeadlinePriorityEnum>;

export const CreateDeadlineSchema = z.object({
  courseId: z.string().min(1).nullable().optional(),
  semesterId: z.string().min(1).nullable().optional(),
  title: z.string().min(1, 'Title is required').max(255),
  taskType: TaskTypeEnum.default('assignment'),
  description: z.string().max(4000).nullable().optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid due date (YYYY-MM-DD) is required'),
  dueTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Valid due time (HH:mm) is required')
    .nullable()
    .optional(),
  hasSpecificTime: z.boolean().default(false),
  submissionPlatform: z.string().max(100).nullable().optional(),
  submissionUrl: z.string().url().nullable().or(z.literal('')).optional(),
  sourceType: z.enum(['manual', 'pasted_text', 'chrome_extension']).default('manual'),
  sourceUrl: z.string().url().nullable().or(z.literal('')).optional(),
  sourceText: z.string().max(10000).nullable().optional(),
  priority: DeadlinePriorityEnum.default('medium')
});

export type CreateDeadlineInput = z.infer<typeof CreateDeadlineSchema>;

export const UpdateDeadlineSchema = CreateDeadlineSchema.partial().extend({
  status: DeadlineStatusEnum.optional(),
  completedAt: z.string().datetime().nullable().optional()
});

export type UpdateDeadlineInput = z.infer<typeof UpdateDeadlineSchema>;
