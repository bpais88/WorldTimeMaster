import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Endpoint to fetch time data for all timezones
  app.get("/api/timezones", async (req, res) => {
    try {
      const timezones = [
        "Europe/Amsterdam",
        "America/Los_Angeles",
        "Asia/Singapore",
        "America/Sao_Paulo",
        "Asia/Kolkata"
      ];
      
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

  const httpServer = createServer(app);
  return httpServer;
}
