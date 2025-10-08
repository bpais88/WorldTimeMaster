import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Since this is a frontend-only application with no user data storage needs,
// we'll keep the minimal schema that was provided in the template
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Weather data interfaces
export interface WeatherData {
  temperature: number;
  description: string;
  icon: string;
  humidity: number;
  windSpeed: number;
  city: string;
  country: string;
}

export interface TimezoneData {
  timezone: string;
  datetime: string;
  rawOffset: number;
  dstOffset: number;
  utcDatetime?: string;
  utcOffset?: string;
}

// City information
export interface CityInfo {
  name: string;
  timezone: string;
  acronym: string;
  lat: number;
  lon: number;
}
