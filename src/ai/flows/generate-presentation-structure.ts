'use server';

/**
 * @fileOverview Generates a presentation structure from a given topic.
 *
 * - generatePresentationStructure - A function that generates the presentation structure.
 * - GeneratePresentationStructureInput - The input type for the generatePresentationStructure function.
 * - GeneratePresentationStructureOutput - The return type for the generatePresentationStructure function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePresentationStructureInputSchema = z.object({
  topic: z.string().describe('The topic of the presentation.'),
  style: z
    .string()
    .optional()
    .describe('The preferred style of the presentation (e.g., formal, creative, minimalistic).'),
  numSlides: z
    .number()
    .optional()
    .describe('The desired number of slides in the presentation.'),
  includeSpeakerNotes: z
    .boolean()
    .optional()
    .describe('Whether to include speaker notes for each slide.'),
});
export type GeneratePresentationStructureInput = z.infer<typeof GeneratePresentationStructureInputSchema>;

const GeneratePresentationStructureOutputSchema = z.object({
  titleSlide: z.object({
    title: z.string().describe('The title of the presentation.'),
  }),
  contentSlides: z.array(
    z.object({
      title: z.string().describe('The title of the slide.'),
      bulletPoints: z.array(z.string()).describe('The bullet points for the slide.'),
      imageSuggestion: z
        .string()
        .optional()
        .describe('A suggestion for an image to include on the slide.'),
      speakerNotes: z.string().optional().describe('Speaker notes for the slide.'),
    })
  ),
  conclusionSlide: z.object({
    title: z.string().describe('The title of the conclusion slide.'),
    bulletPoints: z.array(z.string()).describe('The bullet points for the conclusion slide.'),
    imageSuggestion: z
      .string()
      .optional()
      .describe('A suggestion for an image to include on the slide.'),
    speakerNotes: z.string().optional().describe('Speaker notes for the slide.'),
  }),
});
export type GeneratePresentationStructureOutput = z.infer<typeof GeneratePresentationStructureOutputSchema>;

export async function generatePresentationStructure(
  input: GeneratePresentationStructureInput
): Promise<GeneratePresentationStructureOutput> {
  return generatePresentationStructureFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePresentationStructurePrompt',
  input: {schema: GeneratePresentationStructureInputSchema},
  output: {schema: GeneratePresentationStructureOutputSchema},
  prompt: `You are Slide Genie, an AI assistant that creates fully-structured PowerPoint presentations.

You will generate:
1.  A clear title slide
2.  Well-organized content slides with bullet points (no long paragraphs)
3.  Optional images or visuals suggestions for each slide
4.  A conclusion slide
5.  Speaker notes (if requested)

Rules:
- Keep the number of slides reasonable based on the topic (usually 8–15 unless the user requests more/less).
- Use simple, professional, and easy-to-read language.
- Do not invent false information; stay factual.
- Follow the user’s preferred style if provided (e.g., formal, academic, creative, minimalistic).

Topic: {{{topic}}}
Style: {{{style}}}
Number of Slides: {{{numSlides}}}
Include Speaker Notes: {{{includeSpeakerNotes}}}

Final Output Format: JSON (ready to convert to a PPT file)

Here is the structured presentation:
`,
});

const generatePresentationStructureFlow = ai.defineFlow(
  {
    name: 'generatePresentationStructureFlow',
    inputSchema: GeneratePresentationStructureInputSchema,
    outputSchema: GeneratePresentationStructureOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
