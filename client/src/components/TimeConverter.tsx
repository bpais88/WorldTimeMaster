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
      // Use an improved calculation method that properly handles DST
      calculateTimeWithIntlAPI();
    } catch (error) {
      console.error('Error in primary time conversion method:', error);
      // Fallback to our direct calculation method
      calculateTimeDirectly();
    }
  };

  // Modern approach using Intl.DateTimeFormat API
  const calculateTimeWithIntlAPI = () => {
    if (!sourceCity || !targetCity) return;

    // Find the source and target city info
    const source = cities.find(city => city.name === sourceCity);
    const target = cities.find(city => city.name === targetCity);
    
    if (!source || !target) return;
    
    try {
      // Parse source time
      const [hours, minutes] = sourceTime.split(":").map(Number);
      
      // Create a fixed date (using the current day)
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth();
      const day = now.getDate();
      
      // Create a date object for the specified source time
      const fixedDate = new Date(year, month, day, hours, minutes, 0, 0);
      
      // Convert the fixed date to the source timezone (to ensure we handle DST correctly)
      const sourceFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: source.timezone,
        year: 'numeric', month: 'numeric', day: 'numeric', 
        hour: 'numeric', minute: 'numeric', second: 'numeric',
        hour12: false
      });
      
      // Get the parts and reconstruct a date string in source timezone
      const sourceParts = sourceFormatter.formatToParts(fixedDate);
      const sourceDateStr = partsToDatestamp(sourceParts);
      
      // Create an equivalent timestamp that represents the source time in source timezone
      const sourceTimestamp = new Date(sourceDateStr).getTime();
      
      // Now convert that exact moment to the target timezone
      const targetFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: target.timezone,
        hour: '2-digit', minute: '2-digit',
        hour12: false
      });
      
      // Get the formatted time in the target timezone
      const targetTime = targetFormatter.format(new Date(sourceTimestamp));
      
      setConvertedTime(targetTime);
      console.log(`Converted ${sourceTime} in ${sourceCity} to ${targetTime} in ${targetCity}`);
    } catch (error) {
      console.error('Time conversion error with Intl API:', error);
      // Fall back to direct calculation
      calculateTimeDirectly();
    }
  };
  
  // Helper function to convert DateTimeFormat parts to a date string
  const partsToDatestamp = (parts: Intl.DateTimeFormatPart[]) => {
    const partValues: Record<string, string> = {};
    
    // Extract values from parts
    parts.forEach(part => {
      if (part.type !== 'literal') {
        partValues[part.type] = part.value;
      }
    });
    
    // Format as ISO string parts
    const year = partValues.year;
    const month = partValues.month.padStart(2, '0');
    const day = partValues.day.padStart(2, '0');
    const hour = partValues.hour.padStart(2, '0');
    const minute = partValues.minute.padStart(2, '0');
    const second = partValues.second?.padStart(2, '0') || '00';
    
    // Create ISO-like timestamp
    return `${year}-${month}-${day}T${hour}:${minute}:${second}`;
  };

  // Direct calculation approach as a backup
  const calculateTimeDirectly = () => {
    if (!sourceCity || !targetCity) return;

    // Get the timezone offsets (including DST adjustments)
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
    console.log(`Directly calculated: ${sourceTime} in ${sourceCity} to ${result} in ${targetCity}`);
  };

  // Get the current timezone offset in hours, accounting for DST
  const getTimezoneOffsetHours = (timeZone: string): number => {
    try {
      // Create formatter for the specified timezone
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone,
        timeZoneName: 'shortOffset'
      });
      
      // Get timezone offset string (like "GMT+1" or "GMT-8")
      const timeZoneName = formatter.formatToParts(new Date())
        .find(part => part.type === 'timeZoneName')?.value || '';
      
      // Extract the offset value
      const match = timeZoneName.match(/GMT([+-])(\d+)(?::(\d+))?/);
      if (!match) {
        // Fallback to hardcoded values if parsing fails
        const fallbackMap: Record<string, number> = {
          'Europe/Amsterdam': 1, // CET/CEST (UTC+1/UTC+2)
          'America/Los_Angeles': -8, // PST/PDT (UTC-8/UTC-7)
          'Asia/Singapore': 8, // SGT (UTC+8)
          'America/Sao_Paulo': -3, // BRT/BRST (UTC-3/UTC-2)
          'Asia/Kolkata': 5.5, // IST (UTC+5:30)
        };
        return fallbackMap[timeZone] || 0;
      }
      
      // Calculate the offset in hours
      const sign = match[1] === '-' ? -1 : 1;
      const hours = parseInt(match[2], 10) || 0;
      const minutes = parseInt(match[3] || '0', 10) / 60;
      
      return sign * (hours + minutes);
    } catch (error) {
      console.error('Error getting timezone offset:', error);
      // Fallback to hardcoded values
      const fallbackMap: Record<string, number> = {
        'Europe/Amsterdam': 1, // CET/CEST (UTC+1/UTC+2)
        'America/Los_Angeles': -8, // PST/PDT (UTC-8/UTC-7)
        'Asia/Singapore': 8, // SGT (UTC+8)
        'America/Sao_Paulo': -3, // BRT/BRST (UTC-3/UTC-2)
        'Asia/Kolkata': 5.5, // IST (UTC+5:30)
      };
      return fallbackMap[timeZone] || 0;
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