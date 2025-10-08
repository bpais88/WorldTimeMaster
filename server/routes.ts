import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { CityInfo, WeatherData } from "../shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Define city data with coordinates for weather API
  const cities: CityInfo[] = [
    { name: "Amsterdam", timezone: "Europe/Amsterdam", acronym: "CET", lat: 52.3676, lon: 4.9041 },
    { name: "San Francisco", timezone: "America/Los_Angeles", acronym: "PT", lat: 37.7749, lon: -122.4194 },
    { name: "New York", timezone: "America/New_York", acronym: "ET", lat: 40.7128, lon: -74.0060 },
    { name: "Singapore", timezone: "Asia/Singapore", acronym: "SGT", lat: 1.3521, lon: 103.8198 },
    { name: "São Paulo", timezone: "America/Sao_Paulo", acronym: "BRT", lat: -23.5505, lon: -46.6333 },
    { name: "Delhi", timezone: "Asia/Kolkata", acronym: "IST", lat: 28.7041, lon: 77.1025 }
  ];

  // Endpoint to fetch time data for all timezones
  app.get("/api/timezones", async (req, res) => {
    try {
      const timezones = cities.map(city => city.timezone);
      
      const promises = timezones.map(timezone => 
        fetch(`https://worldtimeapi.org/api/timezone/${timezone}`)
          .then(response => {
            if (!response.ok) {
              throw new Error(`Failed to fetch data for ${timezone}`);
            }
            return response.json();
          })
          .then(data => ({
            timezone,
            datetime: data.datetime,
            rawOffset: data.raw_offset,
            dstOffset: data.dst_offset,
            utcDatetime: data.utc_datetime,
            utcOffset: data.utc_offset
          }))
          .catch(err => {
            console.error(`Error fetching time for ${timezone}:`, err);
            return null;
          })
      );

      const results = await Promise.all(promises);
      const filteredResults = results.filter(Boolean);
      
      if (filteredResults.length === 0) {
        return res.status(500).json({ error: "Failed to fetch timezone data" });
      }
      
      return res.json(filteredResults);
    } catch (error) {
      console.error("Error fetching timezone data:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Endpoint to fetch weather data for all cities
  app.get("/api/weather", async (req, res) => {
    try {
      const apiKey = process.env.OPENWEATHER_API_KEY;
      if (!apiKey) {
        console.error("OpenWeather API key is not configured");
        return res.status(500).json({ 
          error: "OpenWeather API key is not configured",
          message: "Please set the OPENWEATHER_API_KEY environment variable"
        });
      }

      console.log("Making weather API requests with key:", apiKey.substring(0, 3) + "..." + apiKey.substring(apiKey.length - 3));

      const promises = cities.map(city => 
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${city.lat}&lon=${city.lon}&units=metric&appid=${apiKey}`)
          .then(async response => {
            if (!response.ok) {
              const text = await response.text();
              console.error(`Failed response from OpenWeather API for ${city.name}:`, text);
              throw new Error(`Failed to fetch weather for ${city.name} - Status: ${response.status}`);
            }
            return response.json();
          })
          .then(data => {
            console.log(`Weather data received for ${city.name}`);
            return {
              city: city.name,
              country: data.sys.country,
              temperature: data.main.temp,
              description: data.weather[0].description,
              icon: data.weather[0].icon,
              humidity: data.main.humidity,
              windSpeed: data.wind.speed
            } as WeatherData;
          })
          .catch(err => {
            console.error(`Error fetching weather for ${city.name}:`, err);
            return null;
          })
      );

      const results = await Promise.all(promises);
      const filteredResults = results.filter(Boolean);
      
      if (filteredResults.length === 0) {
        // If all requests failed, return error
        return res.status(500).json({ 
          error: "Failed to fetch weather data",
          message: "The OpenWeather API may be down or the API key may be invalid"
        });
      }

      // Return successful results, even if some failed
      return res.json(filteredResults);
    } catch (error) {
      console.error("Error fetching weather data:", error);
      return res.status(500).json({ 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Endpoint to get city data (for frontend initialization)
  app.get("/api/cities", (req, res) => {
    return res.json(cities);
  });

  const httpServer = createServer(app);
  return httpServer;
}
