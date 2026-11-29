import { z } from 'zod';

export const CourseColorEnum = z.enum([
  'indigo',
  'emerald',
  'sky',
  'amber',
  'rose',
  'purple',
  'slate'
]);

export type CourseColor = z.infer<typeof CourseColorEnum>;

export const CreateCourseSchema = z.object({
  semesterId: z.string().min(1).nullable().optional(),
  courseCode: z.string().min(1, 'Course code is required').max(30),
  courseName: z.string().min(1, 'Course name is required').max(150),
  instructor: z.string().max(100).nullable().optional(),
  colorKey: CourseColorEnum.default('indigo')
});

export type CreateCourseInput = z.infer<typeof CreateCourseSchema>;

export const UpdateCourseSchema = CreateCourseSchema.partial();
export type UpdateCourseInput = z.infer<typeof UpdateCourseSchema>;
