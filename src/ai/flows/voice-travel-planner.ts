'use server';
/**
 * @fileOverview A Genkit flow for voice-based travel planning with multilingual support.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const VoiceTravelPlannerInputSchema = z.object({
  userRequestText: z.string().describe('The user\'s travel request, potentially in a regional language.'),
  inputLanguage: z.string().describe('The language of the userRequestText (e.g., "en", "hi", "te").'),
  outputLanguage: z.string().describe('The desired language for the generated travel plan (e.g., "en", "hi", "te").'),
});
export type VoiceTravelPlannerInput = z.infer<typeof VoiceTravelPlannerInputSchema>;

// Output Schemas
const ItineraryActivitySchema = z.object({
  time: z.string().describe('Suggested time for the activity.'),
  description: z.string().describe('Description of the activity.'),
  estimatedCost: z.number().optional().describe('Estimated cost in INR.'),
  notes: z.string().optional().describe('Notes for the activity.'),
});

const ItineraryDaySchema = z.object({
  day: z.number().describe('Day number.'),
  theme: z.string().optional().describe('Theme for the day.'),
  activities: z.array(ItineraryActivitySchema).describe('Activities for the day.'),
  foodSuggestions: z.array(z.string()).optional().describe('Food suggestions.'),
});

const TravelPlanOutputSchema = z.object({
  destination: z.string().describe('The destination.'),
  numberOfDays: z.number().describe('Number of days.'),
  budget: z.number().optional().describe('Budget in INR.'),
  numberOfPeople: z.number().optional().default(1).describe('Number of people.'),
  interests: z.array(z.string()).optional().describe('Interests.'),
  transportMode: z.string().optional().describe('Transport mode (flight, train, car, bike).'),
  dayWiseItinerary: z.array(ItineraryDaySchema).describe('Day-wise itinerary.'),
  totalEstimatedCost: z.number().optional().describe('Total estimated cost in INR.'),
  currency: z.string().default('INR').describe('The currency of the estimated costs (INR).'),
});

const VoiceTravelPlannerOutputSchema = z.object({
  finalItinerary: z.string().describe('Formatted itinerary in the output language.'),
  rawItineraryObject: TravelPlanOutputSchema.describe('Structured itinerary object.'),
});
export type VoiceTravelPlannerOutput = z.infer<typeof VoiceTravelPlannerOutputSchema>;

async function translateText(text: string, sourceLang: string, targetLang: string): Promise<string> {
  if (sourceLang === targetLang) return text;
  const { text: translatedText } = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: `Translate from ${sourceLang} to ${targetLang}. Return ONLY translated text: "${text}"`,
    config: { temperature: 0.1 },
  });
  return translatedText || '';
}

const itineraryGeneratorPrompt = ai.definePrompt({
  name: 'itineraryGeneratorPrompt',
  input: { schema: z.object({ englishUserRequest: z.string() }) },
  output: { schema: TravelPlanOutputSchema },
  prompt: `You are an expert travel agent. Based on the request, generate an optimized travel plan.
  IMPORTANT: All costs must be estimated in Indian Rupees (INR).
  Extract destination, days, budget (convert to INR if necessary), number of people, interests, and transport mode.
  
  If the user request is vague, provide reasonable estimates based on popular travel patterns in India.
  Ensure the total cost stays within the provided budget.
  
  User Request: "{{englishUserRequest}}"`,
});

export async function voiceTravelPlanner(input: VoiceTravelPlannerInput): Promise<VoiceTravelPlannerOutput> {
  const englishRequest = await translateText(input.userRequestText, input.inputLanguage, 'en');
  
  const { output } = await itineraryGeneratorPrompt({ englishUserRequest: englishRequest });
  if (!output) throw new Error('Failed to generate itinerary.');

  let englishFullText = `Plan for ${output.destination}:\n`;
  englishFullText += `Duration: ${output.numberOfDays} days\nBudget: ₹${output.budget || 'N/A'}\n\n`;

  for (const day of output.dayWiseItinerary) {
    englishFullText += `Day ${day.day}: ${day.theme || ''}\n`;
    for (const act of day.activities) {
      englishFullText += `- ${act.time}: ${act.description} (₹${act.estimatedCost || 0})\n`;
    }
    englishFullText += '\n';
  }

  const finalItinerary = await translateText(englishFullText, 'en', input.outputLanguage);

  return { finalItinerary, rawItineraryObject: output };
}

const voiceTravelPlannerFlow = ai.defineFlow(
  {
    name: 'voiceTravelPlannerFlow',
    inputSchema: VoiceTravelPlannerInputSchema,
    outputSchema: VoiceTravelPlannerOutputSchema,
  },
  async (input) => voiceTravelPlanner(input)
);
