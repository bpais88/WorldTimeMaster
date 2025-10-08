import { format } from "date-fns";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { getLocalTime } from "@/lib/time";
import { getWeatherIconUrl } from "@/lib/weather";
import { TimezoneData, WeatherData } from "@/lib/types";
import { Cloud, CloudRain, Snowflake, Sun, Wind } from "lucide-react";

interface ClockCardProps {
  city: string;
  timezone: string;
  acronym?: string;
  timezoneData?: TimezoneData;
  weatherData?: WeatherData;
  error: Error | null;
  weatherError?: Error | null;
}

export function ClockCard({ 
  city, 
  timezone, 
  acronym,
  timezoneData, 
  weatherData, 
  error,
  weatherError 
}: ClockCardProps) {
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

  // Function to get weather icon based on weather condition
  const getWeatherIcon = () => {
    if (!weatherData || weatherError) return <Cloud className="h-6 w-6 text-gray-400" />;
    
    const icon = weatherData.icon;
    if (icon.includes('01') || icon.includes('02')) {
      return <Sun className="h-6 w-6 text-yellow-400" />;
    } else if (icon.includes('09') || icon.includes('10')) {
      return <CloudRain className="h-6 w-6 text-blue-400" />;
    } else if (icon.includes('13')) {
      return <Snowflake className="h-6 w-6 text-blue-200" />;
    } else if (icon.includes('11')) {
      return <CloudRain className="h-6 w-6 text-purple-400" />;
    } else if (icon.includes('03') || icon.includes('04')) {
      return <Cloud className="h-6 w-6 text-gray-400" />;
    } else {
      return <Wind className="h-6 w-6 text-gray-400" />;
    }
  };

  return (
    <Card className="clock-card rounded-xl p-6 bg-white dark:bg-gray-700 shadow-md transition-all hover:shadow-lg overflow-hidden">
      <div className="flex flex-col items-center text-center">
        <div className="flex items-center gap-2 mb-2">
          <h2 className="text-xl font-medium text-gray-700 dark:text-gray-200">
            {city}
          </h2>
          {acronym && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded font-semibold">
              {acronym}
            </span>
          )}
          {weatherData && (
            <span className="text-xs bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded">
              {weatherData.country}
            </span>
          )}
        </div>
        
        <div className={`clock-time text-4xl md:text-5xl font-bold mb-2 ${isLoading ? 'text-gray-300 dark:text-gray-600' : 'text-primary'}`}>
          {time}
        </div>
        
        <div className="clock-date text-base text-gray-500 dark:text-gray-300 mb-4">
          {date}
        </div>
        
        {/* Weather section */}
        {weatherData ? (
          <div className="weather-section mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg w-full">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {weatherData.icon && (
                  <img 
                    src={getWeatherIconUrl(weatherData.icon)} 
                    alt={weatherData.description}
                    className="w-10 h-10"
                  />
                )}
                <div className="text-left">
                  <div className="text-lg font-semibold">
                    {Math.round(weatherData.temperature)}°C
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                    {weatherData.description}
                  </div>
                </div>
              </div>
              
              <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                <div>Humidity: {weatherData.humidity}%</div>
                <div>Wind: {weatherData.windSpeed} m/s</div>
              </div>
            </div>
          </div>
        ) : weatherError ? (
          <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg w-full text-center">
            <div className="flex items-center justify-center gap-2 text-amber-500">
              <Cloud className="h-5 w-5" />
              <span className="text-sm">Weather data currently unavailable</span>
            </div>
            <div className="text-xs text-gray-500 mt-1">Please check API connection</div>
          </div>
        ) : (
          <div className="animate-pulse mt-2 w-full">
            <div className="flex items-center justify-center gap-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <div className="rounded-full bg-gray-200 dark:bg-gray-600 h-8 w-8"></div>
              <div className="flex-1">
                <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded w-4/5"></div>
              </div>
              <div className="w-1/4">
                <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
                <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
