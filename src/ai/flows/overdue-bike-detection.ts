'use server';

/**
 * @fileOverview This file defines a Genkit flow for detecting overdue e-bikes based on rental data.
 *
 * It includes:
 * - `detectOverdueBikes`: A function to initiate the overdue bike detection process.
 * - `DetectOverdueBikesInput`: The input type for the `detectOverdueBikes` function.
 * - `DetectOverdueBikesOutput`: The output type for the `detectOverdueBikes` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectOverdueBikesInputSchema = z.object({
  rentalData: z
    .string()
    .describe(
      'A JSON string containing an array of rental objects, each with bikeId, renterId, startTime, and expectedEndTime fields.'
    ),
});
export type DetectOverdueBikesInput = z.infer<typeof DetectOverdueBikesInputSchema>;

const DetectOverdueBikesOutputSchema = z.object({
  overdueBikes: z
    .array(z.string())
    .describe('An array of bikeIds that are identified as likely overdue.'),
  reasoning: z.string().describe('The reasoning behind the overdue bike identification.'),
});
export type DetectOverdueBikesOutput = z.infer<typeof DetectOverdueBikesOutputSchema>;

export async function detectOverdueBikes(
  input: DetectOverdueBikesInput
): Promise<DetectOverdueBikesOutput> {
  return detectOverdueBikesFlow(input);
}

const detectOverdueBikesPrompt = ai.definePrompt({
  name: 'detectOverdueBikesPrompt',
  input: {schema: DetectOverdueBikesInputSchema},
  output: {schema: DetectOverdueBikesOutputSchema},
  prompt: `You are an expert in analyzing rental data to identify potentially overdue e-bikes.

Analyze the following rental data (provided as a JSON string):

\`\`\`json
{{{rentalData}}}
\`\`\`

Identify any bikes that are likely to be overdue based on the expectedEndTime and any other relevant factors.
Consider that the current time is now. Focus on bikes where expectedEndTime has passed.

Return a JSON object with an array of 
      bikeIds that are identified as likely overdue
and provide clear reasoning for your identification.
`,
});

const detectOverdueBikesFlow = ai.defineFlow(
  {
    name: 'detectOverdueBikesFlow',
    inputSchema: DetectOverdueBikesInputSchema,
    outputSchema: DetectOverdueBikesOutputSchema,
  },
  async input => {
    try {
      JSON.parse(input.rentalData);
    } catch (e) {
      throw new Error('Invalid JSON provided in rentalData: ' + e);
    }
    const {output} = await detectOverdueBikesPrompt(input);
    return output!;
  }
);
