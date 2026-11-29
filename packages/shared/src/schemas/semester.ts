import { z } from 'zod';

export const BaseSemesterSchema = z.object({
  name: z.string().min(1, 'Semester name is required').max(100),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid start date (YYYY-MM-DD) is required'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid end date (YYYY-MM-DD) is required'),
  isActive: z.boolean().default(true)
});

export const CreateSemesterSchema = BaseSemesterSchema.refine(
  data => new Date(data.startDate) <= new Date(data.endDate),
  {
    message: 'End date must be after or on start date',
    path: ['endDate']
  }
);

export type CreateSemesterInput = z.infer<typeof CreateSemesterSchema>;

export const UpdateSemesterSchema = BaseSemesterSchema.partial();
export type UpdateSemesterInput = z.infer<typeof UpdateSemesterSchema>;
