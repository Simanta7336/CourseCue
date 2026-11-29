import { AIExtractionOutput, AIExtractionOutputSchema, ExtractDeadlineRequest } from '@coursecue/shared';
import { extractWithGemini } from './gemini';
import { extractWithMockAI } from './mockProvider';

export async function extractDeadline(req: ExtractDeadlineRequest): Promise<AIExtractionOutput> {
  const providerMode = (process.env.AI_PROVIDER_MODE || 'mock').toLowerCase();
  const captureTimestamp = req.captureTimestamp || new Date().toISOString();
  const timezone = req.timezone || 'UTC';

  let rawOutput: AIExtractionOutput;

  if (providerMode === 'real') {
    if (!process.env.GEMINI_API_KEY) {
      console.warn('AI_PROVIDER_MODE is "real" but GEMINI_API_KEY is not set. Falling back to mock AI provider.');
      rawOutput = extractWithMockAI(req.text, { captureTimestamp, timezone });
    } else {
      rawOutput = await extractWithGemini(req.text, { captureTimestamp, timezone });
    }
  } else {
    // Default development / test mode: Mock AI
    rawOutput = extractWithMockAI(req.text, { captureTimestamp, timezone });
  }

  // Ensure output passes Zod schema
  return AIExtractionOutputSchema.parse(rawOutput);
}
