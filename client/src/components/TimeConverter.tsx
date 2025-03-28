import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CityInfo } from "@/lib/types";
import { format, parse, addHours } from "date-fns";
import { Clock, ArrowLeftRight } from "lucide-react";

interface TimeConverterProps {
  cities: CityInfo[];
}

export function TimeConverter({ cities }: TimeConverterProps) {
  const [sourceCity, setSourceCity] = useState<string | null>(null);
  const [targetCity, setTargetCity] = useState<string | null>(null);
  const [sourceTime, setSourceTime] = useState("09:00");
  const [convertedTime, setConvertedTime] = useState<string | null>(null);
  
  // Function to swap source and target cities
  const swapCities = () => {
    if (sourceCity && targetCity) {
      const tempCity = sourceCity;
      setSourceCity(targetCity);
      setTargetCity(tempCity);
    }
  };

  // Calculate time difference between two cities
  const convertTime = () => {
    if (!sourceCity || !targetCity) return;

    // Find the source and target city info
    const source = cities.find(city => city.name === sourceCity);
    const target = cities.find(city => city.name === targetCity);
    
    if (!source || !target) return;
    
    try {
      // Create a date object with the selected time in the source timezone
      const [hours, minutes] = sourceTime.split(":").map(Number);
      
      // Create a date object at the specified time today
      const today = new Date();
      const sourceDate = new Date(
        today.getFullYear(),
        today.getMonth(),
        today.getDate(),
        hours,
        minutes
      );
      
      // Get the time difference between the two timezones
      const sourceTimezoneStr = source.timezone;
      const targetTimezoneStr = target.timezone;
      
      // Convert source time to UTC
      const sourceOptions = { timeZone: sourceTimezoneStr, hour12: false };
      const sourceLocalTime = new Date(sourceDate.toLocaleString('en-US', sourceOptions));
      const sourceUtcTime = new Date(sourceLocalTime.getTime() + sourceLocalTime.getTimezoneOffset() * 60 * 1000);
      
      // Convert UTC time to target timezone
      const targetOptions = { timeZone: targetTimezoneStr, hour12: false };
      // We use a new date to avoid DST issues
      const targetDateString = sourceUtcTime.toLocaleString('en-US', targetOptions);
      const targetTime = new Date(targetDateString);
      
      // Format the time (HH:MM)
      const formattedTime = format(targetTime, "HH:mm");
      setConvertedTime(formattedTime);
      
      console.log(`Converted ${sourceTime} in ${sourceCity} to ${formattedTime} in ${targetCity}`);
    } catch (error) {
      console.error('Time conversion error:', error);
      // Fallback to a more direct method
      convertTimeSimpleMethod();
    }
  };

  // A simpler but less accurate method that doesn't account for DST
  const convertTimeSimpleMethod = () => {
    if (!sourceCity || !targetCity) return;

    // Get the timezone offsets
    const sourceTzOffset = getTimezoneOffsetHours(cities.find(city => city.name === sourceCity)?.timezone || "");
    const targetTzOffset = getTimezoneOffsetHours(cities.find(city => city.name === targetCity)?.timezone || "");
    
    // Calculate the time difference in hours
    const tzDifference = targetTzOffset - sourceTzOffset;
    
    // Parse the source time
    const [hours, minutes] = sourceTime.split(":").map(Number);
    
    // Add the difference to the source time
    let targetHours = hours + tzDifference;
    
    // Handle day wrapping
    if (targetHours >= 24) {
      targetHours -= 24;
    } else if (targetHours < 0) {
      targetHours += 24;
    }
    
    // Format the result
    const result = `${targetHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    setConvertedTime(result);
  };

  // Get the approximate timezone offset in hours
  const getTimezoneOffsetHours = (timeZone: string): number => {
    try {
      // These are approximate offsets; actual values may vary due to DST
      const timezoneMap: Record<string, number> = {
        'Europe/Amsterdam': 1, // CET/CEST (UTC+1/UTC+2)
        'America/Los_Angeles': -8, // PST/PDT (UTC-8/UTC-7)
        'Asia/Singapore': 8, // SGT (UTC+8)
        'America/Sao_Paulo': -3, // BRT/BRST (UTC-3/UTC-2)
        'Asia/Kolkata': 5.5, // IST (UTC+5:30)
      };
      
      return timezoneMap[timeZone] || 0;
    } catch (error) {
      console.error('Error getting timezone offset:', error);
      return 0;
    }
  };

  // Generate time options for select
  const timeOptions = () => {
    const options = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        options.push(
          format(new Date().setHours(hour, minute), "HH:mm")
        );
      }
    }
    return options;
  };

  useEffect(() => {
    // Set defaults when cities are loaded
    if (cities.length > 0 && !sourceCity && !targetCity) {
      // Find San Francisco as default source city
      const sfIndex = cities.findIndex(city => city.name === "San Francisco");
      if (sfIndex !== -1) {
        setSourceCity("San Francisco");
      } else {
        setSourceCity(cities[0].name);
      }
      
      // Find Amsterdam as default target city
      const amsterdamIndex = cities.findIndex(city => city.name === "Amsterdam");
      if (amsterdamIndex !== -1) {
        setTargetCity("Amsterdam");
      } else {
        setTargetCity(cities[cities.length > 1 ? 1 : 0].name);
      }
    }
  }, [cities, sourceCity, targetCity]);

  // Convert time when defaults are set
  useEffect(() => {
    if (sourceCity && targetCity) {
      convertTime();
    }
  }, [sourceCity, targetCity, sourceTime]);

  return (
    <Card className="w-full mb-8 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Time Converter
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="source-city">If it's this time in</Label>
            <Select 
              value={sourceCity || ""} 
              onValueChange={setSourceCity}
            >
              <SelectTrigger id="source-city">
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent>
                {cities.map(city => (
                  <SelectItem key={`source-${city.name}`} value={city.name}>
                    {city.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="source-time">Time</Label>
            <div className="flex items-center gap-2">
              <Input
                id="source-time"
                type="time"
                value={sourceTime}
                onChange={(e) => setSourceTime(e.target.value)}
                className="w-full"
              />
            </div>
            
            {/* Swap Button - Shown on mobile */}
            <div className="flex justify-center md:hidden mt-4">
              <Button 
                onClick={swapCities}
                variant="outline" 
                size="sm" 
                className="flex items-center gap-1"
              >
                <ArrowLeftRight className="h-4 w-4" />
                <span>Swap Cities</span>
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="target-city">What time is it in</Label>
            <Select 
              value={targetCity || ""} 
              onValueChange={setTargetCity}
            >
              <SelectTrigger id="target-city">
                <SelectValue placeholder="Select city" />
              </SelectTrigger>
              <SelectContent>
                {cities.map(city => (
                  <SelectItem key={`target-${city.name}`} value={city.name}>
                    {city.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          {/* Swap Button - Floating position for desktop */}
          <Button
            onClick={swapCities}
            variant="outline"
            size="icon"
            className="absolute left-1/2 top-10 -translate-x-1/2 hidden md:flex h-8 w-8 rounded-full shadow-md border border-gray-200 dark:border-gray-700 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-white transition-colors"
            title="Swap cities"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>
        </div>
        
        {convertedTime && (
          <div className="mt-4 text-center">
            <p className="text-lg">
              When it's <span className="font-bold">{sourceTime}</span> in <span className="font-bold">{sourceCity}</span>,
              it's <span className="font-bold text-primary">{convertedTime}</span> in <span className="font-bold">{targetCity}</span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}