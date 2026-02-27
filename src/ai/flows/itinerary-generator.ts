'use server';
/**
 * @fileOverview A Genkit flow for generating comprehensive trip itineraries with strict budget enforcement and category separation.
 *
 * - generateItinerary - A function that handles the trip itinerary generation process.
 * - ItineraryGeneratorInput - The input type for the generateItinerary function.
 * - ItineraryGeneratorOutput - The return type for the generateItinerary function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { addDays, format } from 'date-fns';

// Input Schema
const ItineraryGeneratorInputSchema = z.object({
  destination: z.string().describe('The travel destination.'),
  numberOfDays: z.number().int().min(1).describe('The duration of the trip in days.'),
  budget: z.number().min(0).describe('The total budget for the entire trip in Indian Rupees (INR).'),
  numberOfPeople: z.number().int().min(1).describe('The number of people traveling.'),
  interests: z.array(z.string()).describe('A list of interests (e.g., food, adventure, nature, nightlife).'),
  transportMode: z.string().describe('The primary mode of transport (e.g., flight, train, car, bike).'),
  startDate: z.string().describe('The start date of the trip in YYYY-MM-DD format.'),
  language: z.string().optional().default('en').describe('The language in which the itinerary should be generated.'),
});
export type ItineraryGeneratorInput = z.infer<typeof ItineraryGeneratorInputSchema>;

// Output Schema
const ItineraryDaySchema = z.object({
  day: z.number().int().min(1).describe('The sequential day number of the trip.'),
  date: z.string().describe('The date for this day of the itinerary in YYYY-MM-DD format.'),
  weatherForecast: z.string().describe('A short weather forecast for this day.'),
  activities: z.array(z.string()).describe('A list of activities planned for the day.'),
  places: z.array(z.string()).describe('A list of recommended places to visit for the day.'),
  foodSuggestions: z.array(z.string()).describe('A list of food suggestions or restaurants for the day.'),
  estimatedDayCost: z.number().describe('The estimated cost for local activities and food for ALL travelers on this specific day in Indian Rupees (INR).'),
});

const ItineraryGeneratorOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A day-wise breakdown of the trip.'),
  totalBookingsCost: z.number().describe('Estimated total cost for major bookings (Transport + Hotel) in INR.'),
  totalDailyExpensesCost: z.number().describe('Total sum of all daily estimated costs (Food + Local Activities) in INR.'),
  overallEstimatedCost: z.number().describe('The grand total estimated cost for the entire trip in Indian Rupees (INR).'),
  overallTravelPlan: z.string().describe('A VERY CONCISE, one-sentence summary of the overall travel plan.'),
  recommendedPlaces: z.array(z.string()).describe('Additional recommended places not necessarily tied to a specific day.'),
});
export type ItineraryGeneratorOutput = z.infer<typeof ItineraryGeneratorOutputSchema>;

// Helper function to simulate weather.
function simulateWeatherForecast(date: Date, destination: string): string {
  const month = date.getMonth();
  if (destination.toLowerCase().includes('beach') || destination.toLowerCase().includes('coast')) {
    if (month >= 5 && month <= 9) return `Sunny with a high of 32°C. Perfect for beaches!`;
    return `Mild with some clouds, around 24°C.`;
  }
  if (month >= 5 && month <= 7) return `Warm and sunny, high 35°C.`;
  if (month >= 0 && month <= 2) return `Pleasant, around 18°C.`;
  return `Pleasant, partly cloudy, high 26°C.`;
}

const prompt = ai.definePrompt({
  name: 'itineraryGeneratorPrompt',
  input: { schema: ItineraryGeneratorInputSchema.extend({
    dailyWeatherForecasts: z.array(z.object({
      date: z.string(),
      forecast: z.string()
    }))
  })},
  output: { schema: ItineraryGeneratorOutputSchema },
  prompt: `You are an expert travel planner. Create an amazing, day-wise trip itinerary in the language: {{{language}}}.

STRICT BUDGET ENFORCEMENT: The total budget for the ENTIRE trip is ₹{{{budget}}} for {{{numberOfPeople}}} people. 
You must separate the budget into TWO SLOTS:
1. Bookings: Major upfront costs (Round-trip transport + Hotel stay for all days).
2. Daily Expenses: Local activities, food, and local commute for each day.

The "overallEstimatedCost" (totalBookingsCost + totalDailyExpensesCost) MUST NOT EXCEED ₹{{{budget}}}.

User Preferences:
Destination: {{{destination}}}
Days: {{{numberOfDays}}}
Budget: ₹{{{budget}}} (Total Hard Limit)
People: {{{numberOfPeople}}}
Interests: {{#each interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Transport: {{{transportMode}}}
Start Date: {{{startDate}}}

Weather Forecasts:
{{#each dailyWeatherForecasts}}
- {{{this.date}}}: {{{this.forecast}}}
{{/each}}

Ensure the breakdown is realistic for the market and strictly within the ₹{{{budget}}} limit.`,
});

const itineraryGeneratorFlow = ai.defineFlow(
  {
    name: 'itineraryGeneratorFlow',
    inputSchema: ItineraryGeneratorInputSchema,
    outputSchema: ItineraryGeneratorOutputSchema,
  },
  async (input) => {
    const parsedStartDate = new Date(input.startDate);
    const dailyWeatherForecasts = [];

    for (let i = 0; i < input.numberOfDays; i++) {
      const currentDate = addDays(parsedStartDate, i);
      const formattedDate = format(currentDate, 'yyyy-MM-dd');
      const forecast = simulateWeatherForecast(currentDate, input.destination);
      dailyWeatherForecasts.push({ date: formattedDate, forecast });
    }

    const { output } = await prompt({ ...input, dailyWeatherForecasts });
    return output!;
  }
);

export async function generateItinerary(input: ItineraryGeneratorInput): Promise<ItineraryGeneratorOutput> {
  return itineraryGeneratorFlow(input);
}
