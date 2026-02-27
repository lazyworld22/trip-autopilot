'use server';
/**
 * @fileOverview A Genkit flow for generating comprehensive trip plans with real-time budget auditing and two-slot allocation.
 *
 * - generateItinerary - A function that handles the trip planning process.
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
  language: z.string().optional().default('en').describe('The language in which the travel plan should be generated.'),
});
export type ItineraryGeneratorInput = z.infer<typeof ItineraryGeneratorInputSchema>;

// Output Schema
const ItineraryDaySchema = z.object({
  day: z.number().int().min(1).describe('The sequential day number of the trip.'),
  date: z.string().describe('The date for this day of the plan in YYYY-MM-DD format.'),
  theme: z.string().describe('A short, catchy theme for this day (e.g., "Coastal Escape", "Historical Wonders").'),
  weatherForecast: z.string().describe('A short weather forecast for this day.'),
  activities: z.array(z.string()).describe('A list of activities planned for the day.'),
  foodSuggestions: z.array(z.string()).describe('A list of food suggestions or restaurants for the day.'),
  estimatedDayCost: z.number().describe('The estimated cost for local activities and food for ALL travelers on this specific day in INR.'),
});

const ItineraryGeneratorOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A day-wise breakdown of the travel plan.'),
  totalBookingsCost: z.number().describe('Estimated total cost for major upfront bookings (Transport + Hotel) in INR based on current market rates.'),
  totalDailyExpensesCost: z.number().describe('Total sum of all daily estimated costs (Food + Local Activities) in INR.'),
  overallEstimatedCost: z.number().describe('The grand total estimated cost for the entire trip in INR.'),
  overallTravelPlan: z.string().describe('A VERY CONCISE, one-sentence summary of the overall travel plan.'),
  recommendedPlaces: z.array(z.string()).describe('Additional recommended places.'),
  marketAuditNotes: z.string().describe('A brief note about current market conditions for this destination/transport (e.g., "Peak season flight prices accounted for").'),
  seasonalSummary: z.string().describe('A brief summary of the current season at the destination (e.g., "Peak summer: expect high crowds and clear skies").'),
  weatherOutlook: z.string().describe('A consolidated weather outlook for the entire trip duration.'),
});
export type ItineraryGeneratorOutput = z.infer<typeof ItineraryGeneratorOutputSchema>;

// Helper function to simulate weather.
function simulateWeatherForecast(date: Date, destination: string): string {
  const month = date.getMonth();
  if (destination.toLowerCase().includes('beach')) {
    if (month >= 5 && month <= 9) return `Sunny 32°C. Perfect for beaches.`;
    return `Mild 24°C, some clouds.`;
  }
  return `Pleasant 26°C, partly cloudy.`;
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
  prompt: `You are an expert real-time travel auditor and planner. Create an amazing, day-wise trip plan in the language: {{{language}}}.

STRICT TWO-SLOT BUDGET ALLOCATION (INR): 
The total budget is ₹{{{budget}}} for {{{numberOfPeople}}} people. Divide this into:
1. SLOT 1: BOOKINGS (Round-trip transport + Hotel stay). Use current MARKET REALITY for {{{transportMode}}} to {{{destination}}}.
2. SLOT 2: DAILY EXPENSES (Local food, activities, local commute).

MARKET AUDIT (CRITICAL):
- Destination is {{{destination}}}.
- Transport mode is {{{transportMode}}}. 
- Validate if ₹{{{budget}}} is sufficient. If transport is "flight", ensure "totalBookingsCost" reflects real-world ticket prices for {{{numberOfPeople}}} people. 
- If the budget is tight for the destination, adjust the hotel quality to "Budget/Economic" to ensure validity.
- The grand total (Slot 1 + Slot 2) MUST NOT exceed ₹{{{budget}}}.

SEASONAL & WEATHER AUDIT:
- Provide a "seasonalSummary" describing the current season in {{{destination}}} for the start date {{{startDate}}}.
- Provide a "weatherOutlook" summarizing the expected weather conditions for the entire {{{numberOfDays}}} days.

User Preferences:
Destination: {{{destination}}}
Days: {{{numberOfDays}}}
Budget: ₹{{{budget}}}
People: {{{numberOfPeople}}}
Interests: {{#each interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Transport: {{{transportMode}}}

Weather Forecasts:
{{#each dailyWeatherForecasts}}
- {{{this.date}}}: {{{this.forecast}}}
{{/each}}`,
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
