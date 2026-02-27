'use server';
/**
 * @fileOverview A Genkit flow for generating comprehensive trip itineraries.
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
  budget: z.number().min(0).describe('The total budget for the trip.'),
  numberOfPeople: z.number().int().min(1).describe('The number of people traveling.'),
  interests: z.array(z.string()).describe('A list of interests (e.g., food, adventure, nature, nightlife).'),
  transportMode: z.string().describe('The primary mode of transport (e.g., flight, train, car, bike).'),
  startDate: z.string().describe('The start date of the trip in YYYY-MM-DD format.'),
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
  estimatedDayCost: z.number().describe('The estimated cost for this specific day.'),
});

const ItineraryGeneratorOutputSchema = z.object({
  itinerary: z.array(ItineraryDaySchema).describe('A day-wise breakdown of the trip.'),
  overallEstimatedCost: z.number().describe('The total estimated cost for the entire trip.'),
  overallTravelPlan: z.string().describe('A summary of the overall travel plan and recommendations.'),
  recommendedPlaces: z.array(z.string()).describe('Additional recommended places not necessarily tied to a specific day.'),
});
export type ItineraryGeneratorOutput = z.infer<typeof ItineraryGeneratorOutputSchema>;

// Helper function to simulate weather. In a real app, this would call an external API.
function simulateWeatherForecast(date: Date, destination: string): string {
  const month = date.getMonth(); // 0-11
  const day = date.getDate(); // 1-31

  // Basic simulation for demonstration purposes
  if (destination.toLowerCase().includes('beach') || destination.toLowerCase().includes('coast')) {
    if (month >= 5 && month <= 9) { // June to October
      return `Sunny with a high of 30°C. Perfect for beaches!`;
    } else if (month === 0 || month === 11) { // January, December
      return `Mild with some clouds, around 18°C. Good for walks, but maybe too cool for swimming.`;
    }
  }

  if (month >= 5 && month <= 7) { // June, July, August (Summer)
    return `Warm and sunny, high 28°C. Good for outdoor activities.`;
  } else if (month >= 8 && month <= 10) { // September, October, November (Autumn)
    return `Mild with a chance of rain, high 20°C. Bring a light jacket.`;
  } else if (month >= 0 && month <= 2) { // January, February, March (Winter)
    return `Cold, around 10°C, possibly some showers. Dress warmly.`;
  } else { // April, May (Spring)
    return `Pleasant, partly cloudy, high 22°C. Enjoy the blooming nature.`;
  }
}

const prompt = ai.definePrompt({
  name: 'itineraryGeneratorPrompt',
  input: { schema: ItineraryGeneratorInputSchema.extend({
    // Add processed weather information to the prompt input
    dailyWeatherForecasts: z.array(z.object({
      date: z.string().describe('The date for the forecast in YYYY-MM-DD format.'),
      forecast: z.string().describe('A short weather forecast string for the given date.')
    })).describe('An array of daily weather forecasts for the trip duration.')
  })},
  output: { schema: ItineraryGeneratorOutputSchema },
  prompt: `You are an expert, highly creative, and detailed travel planner. Your task is to create an amazing, day-wise trip itinerary based on user preferences and current weather conditions.

Here are the user's preferences:
Destination: {{{destination}}}
Number of Days: {{{numberOfDays}}}
Budget: {{{budget}}} (total for the trip)
Number of People: {{{numberOfPeople}}}
Interests: {{#each interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
Transport Mode: {{{transportMode}}}
Start Date: {{{startDate}}}

Current Weather Conditions for each day:
{{#each dailyWeatherForecasts}}
- Date {{{this.date}}}: {{{this.forecast}}}
{{/each}}

Given this information, generate a comprehensive, day-wise itinerary. For each day, include:
- A sequential day number.
- The specific date.
- A summary of the weather forecast for that day.
- A list of engaging activities tailored to interests and weather.
- Recommended places to visit.
- Specific food suggestions or restaurants.
- An estimated cost for that day, ensuring the total trip cost stays within the overall budget.

Finally, provide:
- The overall estimated cost for the entire trip.
- A concise summary of the overall travel plan and any general recommendations.
- A separate list of highly recommended places that might not be on the daily itinerary but are worth considering.

Ensure the itinerary is creative, practical, and optimized for the given constraints (destination, budget, interests, number of people, and transport mode). If bad weather is forecast, adjust activities to be suitable (e.g., indoor activities instead of outdoor beach visits). Be mindful of the budget and distribute costs appropriately across days. The output must be in the specified JSON format.
`,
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

    // Combine original input with the generated weather forecasts for the prompt
    const promptInput = {
      ...input,
      dailyWeatherForecasts,
    };

    const { output } = await prompt(promptInput);
    return output!;
  }
);

// Exported wrapper function
export async function generateItinerary(input: ItineraryGeneratorInput): Promise<ItineraryGeneratorOutput> {
  return itineraryGeneratorFlow(input);
}
