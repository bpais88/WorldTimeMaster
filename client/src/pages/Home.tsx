import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ClockCard } from "@/components/ClockCard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { fetchTimeData } from "@/lib/time";

// Define timezone data interface
interface TimezoneData {
  timezone: string;
  datetime: string;
  rawOffset: number;
  dstOffset: number;
  utcDatetime?: string;
  utcOffset?: string;
}

// Define the city data
const CITIES = [
  { name: "Amsterdam", timezone: "Europe/Amsterdam" },
  { name: "San Francisco", timezone: "America/Los_Angeles" },
  { name: "Singapore", timezone: "Asia/Singapore" },
  { name: "São Paulo", timezone: "America/Sao_Paulo" },
  { name: "Delhi", timezone: "Asia/Kolkata" },
];

export default function Home() {
  // Run a timer to update clocks every second
  const [, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Fetch time data for all cities
  const { data: timezoneData, error } = useQuery<TimezoneData[]>({
    queryKey: ["/api/timezones"],
  });

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl min-h-screen">
      {/* Header */}
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-800 dark:text-gray-100">
          World Clock
        </h1>
        <ThemeToggle />
      </header>

      {/* Clock Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {CITIES.map((city) => (
          <ClockCard
            key={city.timezone}
            city={city.name}
            timezone={city.timezone}
            timezoneData={
              timezoneData ? 
                timezoneData.find((tz) => tz.timezone === city.timezone) : 
                undefined
            }
            error={error as Error | null}
          />
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Time data provided by WorldTimeAPI</p>
      </footer>
    </div>
  );
}
