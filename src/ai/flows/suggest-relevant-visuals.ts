'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting relevant images or visual aids to enhance presentation slides.
 *
 * - suggestRelevantVisuals - A function that suggests relevant visuals for a given slide description.
 * - SuggestRelevantVisualsInput - The input type for the suggestRelevantVisuals function.
 * - SuggestRelevantVisualsOutput - The return type for the suggestRelevantVisuals function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRelevantVisualsInputSchema = z.object({
  slideDescription: z.string().describe('The description of the slide content.'),
});
export type SuggestRelevantVisualsInput = z.infer<typeof SuggestRelevantVisualsInputSchema>;

const SuggestRelevantVisualsOutputSchema = z.object({
  visualSuggestions: z
    .array(z.string())
    .describe('An array of suggested image keywords or visual aids.'),
});
export type SuggestRelevantVisualsOutput = z.infer<typeof SuggestRelevantVisualsOutputSchema>;

export async function suggestRelevantVisuals(
  input: SuggestRelevantVisualsInput
): Promise<SuggestRelevantVisualsOutput> {
  return suggestRelevantVisualsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRelevantVisualsPrompt',
  input: {schema: SuggestRelevantVisualsInputSchema},
  output: {schema: SuggestRelevantVisualsOutputSchema},
  prompt: `You are an AI assistant that suggests relevant images or visual aids for presentation slides.
  Given the description of the slide content, suggest a few relevant image keywords or visual aids that can enhance the slide.
  Return the suggestions as a JSON array of strings.

  Slide Description: {{{slideDescription}}}`,
});

const suggestRelevantVisualsFlow = ai.defineFlow(
  {
    name: 'suggestRelevantVisualsFlow',
    inputSchema: SuggestRelevantVisualsInputSchema,
    outputSchema: SuggestRelevantVisualsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
