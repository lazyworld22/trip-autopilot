'use server';
/**
 * @fileOverview A Genkit flow for generating and re-planning comprehensive trip plans.
 *
 * - generateItinerary - Handles initial trip planning.
 * - rePlanItinerary - Handles modifications to an existing trip plan.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { addDays, format } from 'date-fns';

// --- Shared Schemas ---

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

// --- Initial Generation Flow ---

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
export type ItineraryGeneratorOutput = z.infer<typeof ItineraryGeneratorOutputSchema>;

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

export async function generateItinerary(input: ItineraryGeneratorInput): Promise<ItineraryGeneratorOutput> {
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

// --- Re-planning Flow ---

const RePlanInputSchema = z.object({
  currentTrip: z.any().describe('The current trip plan object.'),
  changeRequest: z.string().describe('The user\'s request for a change or addition.'),
  language: z.string().optional().default('en').describe('The language for the output.'),
});
export type RePlanInput = z.infer<typeof RePlanInputSchema>;

const rePlanPrompt = ai.definePrompt({
  name: 'rePlanPrompt',
  input: { schema: RePlanInputSchema },
  output: { schema: ItineraryGeneratorOutputSchema },
  prompt: `You are an expert travel auditor and re-planner. 

The user has an existing travel plan for {{{currentTrip.meta.destination}}}.
Current Plan Summary: {{{currentTrip.overallTravelPlan}}}
Total Budget: ₹{{{currentTrip.meta.budget}}}
Transport: {{{currentTrip.meta.transportMode}}}

The user wants to make the following change or addition:
"{{{changeRequest}}}"

Your task is to regenerate the entire day-wise trip plan incorporating this change. 
CRITICAL REQUIREMENTS:
1. STRICT BUDGET ADHERENCE: The new total cost (Slot 1 + Slot 2) MUST stay within the original budget of ₹{{{currentTrip.meta.budget}}}.
2. MAINTAIN CONTINUITY: Keep as much of the original plan as possible, but adjust the specific day(s) or surrounding activities to accommodate the request.
3. MARKET AUDIT: Re-validate that the new plan remains realistic for {{{currentTrip.meta.transportMode}}} to {{{currentTrip.meta.destination}}}.
4. Provide output in: {{{language}}}.

Current Itinerary Context:
{{#each currentTrip.itinerary}}
Day {{this.day}} ({{this.date}}): {{this.theme}}
Activities: {{#each this.activities}}- {{this}} {{/each}}
{{/each}}`,
});

export async function rePlanItinerary(input: RePlanInput): Promise<ItineraryGeneratorOutput> {
  const { output } = await rePlanPrompt(input);
  return output!;
}

// --- Helpers ---

function simulateWeatherForecast(date: Date, destination: string): string {
  const month = date.getMonth();
  if (destination.toLowerCase().includes('beach')) {
    if (month >= 5 && month <= 9) return `Sunny 32°C. Perfect for beaches.`;
    return `Mild 24°C, some clouds.`;
  }
  return `Pleasant 26°C, partly cloudy.`;
}
