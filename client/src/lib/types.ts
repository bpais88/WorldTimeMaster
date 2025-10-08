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