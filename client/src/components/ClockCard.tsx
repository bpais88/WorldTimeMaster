import { format } from "date-fns";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { getLocalTime } from "@/lib/time";

// Define the timezone data interface
interface TimezoneData {
  timezone: string;
  datetime: string;
  rawOffset: number;
  dstOffset: number;
  utcDatetime?: string;
  utcOffset?: string;
}

interface ClockCardProps {
  city: string;
  timezone: string;
  timezoneData?: TimezoneData;
  error: Error | null;
}

export function ClockCard({ city, timezone, timezoneData, error }: ClockCardProps) {
  const [time, setTime] = useState("--:--:--");
  const [date, setDate] = useState("--");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initial update
    updateClock();
    
    // Update clock every second
    const interval = setInterval(updateClock, 1000);
    
    return () => clearInterval(interval);
    
    function updateClock() {
      try {
        if (error) {
          throw new Error("Failed to fetch timezone data");
        }
        
        // Get the current time for this timezone
        const now = getLocalTime(timezone, timezoneData);
        
        // Format the time and date
        setTime(format(now, "HH:mm:ss"));
        setDate(format(now, "EEEE, MMMM d, yyyy"));
        
        setIsLoading(false);
      } catch (err) {
        setTime("--:--:--");
        setDate("Could not load time data");
        setIsLoading(false);
      }
    }
  }, [timezone, timezoneData, error]);

  return (
    <Card className="clock-card rounded-xl p-6 bg-white dark:bg-gray-700 shadow-md transition-all hover:shadow-lg">
      <div className="flex flex-col items-center text-center">
        <h2 className="text-xl font-medium text-gray-700 dark:text-gray-200 mb-2">
          {city}
        </h2>
        <div className={`clock-time text-4xl md:text-5xl font-bold mb-2 ${isLoading ? 'text-gray-300 dark:text-gray-600' : 'text-primary'}`}>
          {time}
        </div>
        <div className="clock-date text-base text-gray-500 dark:text-gray-300">
          {date}
        </div>
      </div>
    </Card>
  );
}
