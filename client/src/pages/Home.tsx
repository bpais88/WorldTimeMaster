import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ClockCard } from "@/components/ClockCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TimeConverter } from "@/components/TimeConverter";
import { CityInfo, TimezoneData, WeatherData } from "@/lib/types";
import { fetchCities } from "@/lib/weather";

export default function Home() {
  // Run a timer to update clocks every second
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch city data
  const { data: cities = [] } = useQuery<CityInfo[]>({
    queryKey: ["/api/cities"],
    queryFn: fetchCities,
  });

  // Fetch time data for all cities
  const { data: timezoneData, error: timezoneError } = useQuery<TimezoneData[]>({
    queryKey: ["/api/timezones"],
  });

  // Fetch weather data for all cities
  const { data: weatherData, error: weatherError } = useQuery<WeatherData[]>({
    queryKey: ["/api/weather"],
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-800 dark:text-gray-100">
          World Clock &amp; Weather
        </h1>
        <ThemeToggle />
      </header>

      {/* Time Converter */}
      {cities.length > 0 && (
        <TimeConverter cities={cities} />
      )}

      {/* Clock Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {cities.map((city) => {
          // Find the timezone data for this city
          const cityTimezoneData = timezoneData?.find(
            (tz) => tz.timezone === city.timezone
          );
          
          // Find the weather data for this city
          const cityWeatherData = weatherData?.find(
            (w) => w.city === city.name
          );
          
          return (
            <ClockCard
              key={city.timezone}
              city={city.name}
              timezone={city.timezone}
              acronym={city.acronym}
              timezoneData={cityTimezoneData}
              weatherData={cityWeatherData}
              error={timezoneError as Error | null}
              weatherError={weatherError as Error | null}
            />
          );
        })}
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Time data provided by WorldTimeAPI | Weather data provided by OpenWeatherMap</p>
      </footer>
    </div>
  );
}
