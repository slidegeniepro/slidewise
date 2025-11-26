'use server';

/**
 * @fileOverview Generates concise bullet points and speaker notes from user-provided text or topic.
 *
 * - generateConciseContent - A function that generates concise content for a presentation.
 * - GenerateConciseContentInput - The input type for the generateConciseContent function.
 * - GenerateConciseContentOutput - The return type for the generateConciseContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateConciseContentInputSchema = z.object({
  topic: z
    .string()
    .describe('The topic or text to generate concise bullet points and speaker notes from.'),
  style: z
    .string()
    .optional()
    .describe('The preferred style of the content (e.g., formal, academic, creative, minimalistic).'),
  includeSpeakerNotes: z
    .boolean()
    .default(false)
    .describe('Whether to include speaker notes in the output.'),
});
export type GenerateConciseContentInput = z.infer<
  typeof GenerateConciseContentInputSchema
>;

const GenerateConciseContentOutputSchema = z.object({
  title: z.string().describe('The title of the presentation.'),
  slides: z.array(
    z.object({
      slideTitle: z.string().describe('The title of the slide.'),
      bulletPoints: z
        .array(z.string())
        .describe('Concise bullet points for the slide.'),
      speakerNotes: z
        .string()
        .optional()
        .describe('Speaker notes for the slide.'),
      visualSuggestion: z
        .string()
        .optional()
        .describe('Suggested image or visual aid for the slide.'),
    })
  ).describe('An array of slides with content and speaker notes.'),
});
export type GenerateConciseContentOutput = z.infer<
  typeof GenerateConciseContentOutputSchema
>;

export async function generateConciseContent(
  input: GenerateConciseContentInput
): Promise<GenerateConciseContentOutput> {
  return generateConciseContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateConciseContentPrompt',
  input: {schema: GenerateConciseContentInputSchema},
  output: {schema: GenerateConciseContentOutputSchema},
  prompt: `You are an AI assistant that creates fully-structured, visually clean PowerPoint presentations with zero effort from the user.

You will generate:
1. A clear title slide
2. Well-organized content slides
3. Bullet points only (no long paragraphs)
4. Optional images or visuals suggestions
5. A conclusion slide
6. Speaker notes (if requested)

Rules:
- Keep the number of slides reasonable based on the topic (usually 8–15).
- Use simple, professional, and easy-to-read language.
- Do not invent false information; stay factual.
- Follow the user’s preferred style if provided (e.g., formal, academic, creative, minimalistic). If no style is provided, use a professional style.

Topic: {{{topic}}}
Style: {{{style}}}
Include speaker notes: {{{includeSpeakerNotes}}}

Final output must be in a format ready to convert to a PPT file.


Your response should be in JSON format.
`,
});

const generateConciseContentFlow = ai.defineFlow(
  {
    name: 'generateConciseContentFlow',
    inputSchema: GenerateConciseContentInputSchema,
    outputSchema: GenerateConciseContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
