import { z } from 'zod';

export const ExtensionCaptureRequestSchema = z.object({
  text: z.string().min(1, 'Selected text cannot be empty').max(10000, 'Selected text exceeds maximum length'),
  sourceUrl: z.string().url().optional().or(z.literal('')),
  sourcePageTitle: z.string().max(255).optional(),
  captureTimestamp: z.string().datetime().optional()
});

export type ExtensionCaptureRequest = z.infer<typeof ExtensionCaptureRequestSchema>;

export const ExtensionCaptureResponseSchema = z.object({
  success: z.boolean(),
  captureId: z.string().min(1),
  reviewUrl: z.string(),
  status: z.enum(['pending', 'confirmed', 'dismissed']),
  message: z.string().optional()
});

export type ExtensionCaptureResponse = z.infer<typeof ExtensionCaptureResponseSchema>;

export const GenerateExtensionTokenSchema = z.object({
  label: z.string().min(1).max(100).default('Chrome Extension')
});

export type GenerateExtensionTokenInput = z.infer<typeof GenerateExtensionTokenSchema>;
