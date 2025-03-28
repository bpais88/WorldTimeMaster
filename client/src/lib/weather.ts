import { getQueryFn } from "./queryClient";
import { CityInfo, WeatherData } from "./types";

// Function to fetch weather data from the backend
export const fetchWeatherData = getQueryFn<WeatherData[]>({
  route: "/api/weather",
  on401: "throw"
});

// Function to fetch city information from the backend
export const fetchCities = getQueryFn<CityInfo[]>({
  route: "/api/cities",
  on401: "throw"
});

// Helper function to get the appropriate weather icon URL
export function getWeatherIconUrl(iconCode: string): string {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}