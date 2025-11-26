"use server";

import { generateConciseContent } from "@/ai/flows/generate-concise-content";
import { z } from "zod";

const inputSchema = z.object({
  topic: z.string().min(3, "Topic must be at least 3 characters long."),
  style: z.string().optional(),
  includeSpeakerNotes: z.boolean().optional(),
});

export async function generatePresentationAction(values: z.infer<typeof inputSchema>) {
  const validatedFields = inputSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      error: "Invalid input.",
    };
  }

  try {
    const presentation = await generateConciseContent(validatedFields.data);
    return { data: presentation };
  } catch (error) {
    console.error("Error generating presentation:", error);
    return {
      error: "Failed to generate presentation. Please try again.",
    };
  }
}
