'use server';
/**
 * @fileOverview A Genkit flow for voice-based travel planning with multilingual support.
 *
 * - voiceTravelPlanner - A function that processes a voice-based travel request, translates it, generates an itinerary, and translates the response back.
 * - VoiceTravelPlannerInput - The input type for the voiceTravelPlanner function.
 * - VoiceTravelPlannerOutput - The return type for the voiceTravelPlanner function.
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

// Output Schemas for Itinerary
const ItineraryActivitySchema = z.object({
  time: z.string().describe('Suggested time for the activity (e.g., "9:00 AM", "Morning", "Evening").'),
  description: z.string().describe('Description of the activity or place.'),
  estimatedCost: z.number().optional().describe('Estimated cost for this specific activity in USD.'),
  notes: z.string().optional().describe('Any specific notes or recommendations for the activity.'),
});

const ItineraryDaySchema = z.object({
  day: z.number().describe('Day number of the trip (e.g., 1, 2).'),
  theme: z.string().optional().describe('An optional theme for the day (e.g., "Beach Exploration", "Historical Tour").'),
  activities: z.array(ItineraryActivitySchema).describe('List of activities for the day.'),
  foodSuggestions: z.array(z.string()).optional().describe('Recommendations for food or restaurants for the day.'),
});

const TravelPlanOutputSchema = z.object({
  destination: z.string().describe('The identified travel destination.'),
  numberOfDays: z.number().describe('Total number of days for the trip.'),
  budget: z.number().optional().describe('The identified budget for the trip in USD.'),
  interests: z.array(z.string()).optional().describe('Identified interests for the trip (e.g., "beaches", "nightlife", "food").'),
  transportMode: z.string().optional().describe('Identified mode of transport (e.g., "flight", "train", "car", "bike").'),
  dayWiseItinerary: z.array(ItineraryDaySchema).describe('A day-wise breakdown of the travel plan.'),
  totalEstimatedCost: z.number().optional().describe('The total estimated cost for the entire trip in USD.'),
  currency: z.string().default('USD').describe('The currency of the estimated costs.'),
});

const VoiceTravelPlannerOutputSchema = z.object({
  finalItinerary: z.string().describe('The complete generated travel plan, translated to the output language.'),
  rawItineraryObject: TravelPlanOutputSchema.describe('The structured travel plan object before final translation.'),
});
export type VoiceTravelPlannerOutput = z.infer<typeof VoiceTravelPlannerOutputSchema>;

// Helper for translation
async function translateText(text: string, sourceLang: string, targetLang: string): Promise<string> {
  if (sourceLang === targetLang) {
    return text;
  }
  const { text: translatedText } = await ai.generate({
    model: 'googleai/gemini-2.5-flash',
    prompt: `Translate the following text from ${sourceLang} to ${targetLang}. Only return the translated text and nothing else.`,
    config: {
      temperature: 0.1,
    },
  });
  return translatedText || '';
}

// Define the main prompt for itinerary generation
const itineraryGeneratorPrompt = ai.definePrompt({
  name: 'itineraryGeneratorPrompt',
  input: { schema: z.object({ englishUserRequest: z.string() }) },
  output: { schema: TravelPlanOutputSchema },
  prompt: `You are an expert travel agent. Based on the following user request, generate a detailed day-wise travel itinerary.
  Extract the destination, number of days, budget, interests, and transport mode from the request.
  Provide estimated costs for activities in USD. Ensure the plan stays within the specified budget if provided.
  If no transport mode is specified, suggest a suitable one.
  If no budget is specified, provide a reasonable estimate.
  Make sure the output is a valid JSON that strictly adheres to the provided schema. Do not include any explanatory text before or after the JSON.

  User Request: "{{englishUserRequest}}"`,
});

export async function voiceTravelPlanner(input: VoiceTravelPlannerInput): Promise<VoiceTravelPlannerOutput> {
  // 1. Translate user request to English
  const englishRequest = await translateText(input.userRequestText, input.inputLanguage, 'en');

  // 2. Generate Itinerary using the prompt
  let rawItineraryObject: z.infer<typeof TravelPlanOutputSchema>;
  try {
    const { output } = await itineraryGeneratorPrompt({
      englishUserRequest: englishRequest,
    });
    if (!output) {
      throw new Error('Failed to generate itinerary: no output from prompt.');
    }
    rawItineraryObject = output;
  } catch (error) {
    console.error('Error generating itinerary:', error);
    throw new Error('Could not generate a travel plan. Please try again with a more specific request.');
  }

  // 3. Format the structured itinerary into a human-readable string in English for final translation
  let fullItineraryInEnglish = `Here is your detailed travel plan for ${rawItineraryObject.destination}:\n\n`;
  fullItineraryInEnglish += `Duration: ${rawItineraryObject.numberOfDays} days\n`;
  if (rawItineraryObject.budget) {
    fullItineraryInEnglish += `Budget: ${rawItineraryObject.budget} ${rawItineraryObject.currency}\n`;
  }
  if (rawItineraryObject.interests && rawItineraryObject.interests.length > 0) {
    fullItineraryInEnglish += `Interests: ${rawItineraryObject.interests.join(', ')}\n`;
  }
  if (rawItineraryObject.transportMode) {
    fullItineraryInEnglish += `Transport: ${rawItineraryObject.transportMode}\n`;
  }
  if (rawItineraryObject.totalEstimatedCost) {
    fullItineraryInEnglish += `Total Estimated Cost: ${rawItineraryObject.totalEstimatedCost} ${rawItineraryObject.currency}\n\n`;
  } else {
    fullItineraryInEnglish += `Total Estimated Cost: Not available\n\n`;
  }


  for (const dayPlan of rawItineraryObject.dayWiseItinerary) {
    fullItineraryInEnglish += `Day ${dayPlan.day}${dayPlan.theme ? ` (${dayPlan.theme})` : ''}:\n`;
    for (const activity of dayPlan.activities) {
      fullItineraryInEnglish += `  - ${activity.time}: ${activity.description}`;
      if (activity.estimatedCost) {
        fullItineraryInEnglish += ` (Est. Cost: ${activity.estimatedCost} ${rawItineraryObject.currency})`;
      }
      if (activity.notes) {
        fullItineraryInEnglish += ` (Notes: ${activity.notes})`;
      }
      fullItineraryInEnglish += `\n`;
    }
    if (dayPlan.foodSuggestions && dayPlan.foodSuggestions.length > 0) {
      fullItineraryInEnglish += `  Food Suggestions: ${dayPlan.foodSuggestions.join(', ')}\n`;
    }
    fullItineraryInEnglish += '\n';
  }

  // 4. Translate the formatted itinerary back to the desired output language
  const finalItinerary = await translateText(fullItineraryInEnglish, 'en', input.outputLanguage);

  return {
    finalItinerary: finalItinerary,
    rawItineraryObject: rawItineraryObject,
  };
}

// Define the Genkit flow which wraps the main function
const voiceTravelPlannerFlow = ai.defineFlow(
  {
    name: 'voiceTravelPlannerFlow',
    inputSchema: VoiceTravelPlannerInputSchema,
    outputSchema: VoiceTravelPlannerOutputSchema,
  },
  async (input) => {
    return voiceTravelPlanner(input);
  }
);
