import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CityInfo } from "@/lib/types";
import { format, parse, addHours } from "date-fns";
import { Clock } from "lucide-react";

interface TimeConverterProps {
  cities: CityInfo[];
}

export function TimeConverter({ cities }: TimeConverterProps) {
  const [sourceCity, setSourceCity] = useState<string | null>(null);
  const [targetCity, setTargetCity] = useState<string | null>(null);
  const [sourceTime, setSourceTime] = useState("09:00");
  const [convertedTime, setConvertedTime] = useState<string | null>(null);

  // Calculate time difference between two cities
  const convertTime = () => {
    if (!sourceCity || !targetCity) return;

    // Find the source and target city info
    const source = cities.find(city => city.name === sourceCity);
    const target = cities.find(city => city.name === targetCity);
    
    if (!source || !target) return;
    
    // Parse the input time
    const timeFormat = "HH:mm";
    const parsedTime = parse(sourceTime, timeFormat, new Date());
    
    // Get the offset between timezones
    const sourceOffset = getTimezoneOffset(source.timezone);
    const targetOffset = getTimezoneOffset(target.timezone);
    const offsetDiff = targetOffset - sourceOffset;
    
    // Calculate the time in the target city
    const targetTime = addHours(parsedTime, offsetDiff);
    setConvertedTime(format(targetTime, timeFormat));
  };

  // Get the current offset for a timezone
  const getTimezoneOffset = (timezone: string): number => {
    try {
      // Create Date in the given timezone
      const date = new Date().toLocaleString("en-US", { timeZone: timezone });
      const localDate = new Date(date);
      
      // Get UTC time for this date
      const utcDate = new Date(
        localDate.getUTCFullYear(),
        localDate.getUTCMonth(),
        localDate.getUTCDate(),
        localDate.getUTCHours(),
        localDate.getUTCMinutes(),
        localDate.getUTCSeconds()
      );
      
      // Return the hour difference
      return (localDate.getTime() - utcDate.getTime()) / (1000 * 60 * 60);
    } catch (error) {
      console.error("Error getting timezone offset:", error);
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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