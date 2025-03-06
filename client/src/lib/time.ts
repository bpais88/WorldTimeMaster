import { getQueryFn } from "./queryClient";

// Function to get the local time for a specific timezone
export function getLocalTime(timezone: string, timezoneData?: any): Date {
  if (timezoneData) {
    // Use the timezone data from the API response
    const offsetSeconds = timezoneData.rawOffset + (timezoneData.dstOffset || 0);
    const now = new Date();
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utcTime + (offsetSeconds * 1000));
  } else {
    // Fallback to browser's timezone conversion if API data is not available
    const now = new Date();
    return new Date(now.toLocaleString("en-US", { timeZone: timezone }));
  }
}

// Function to fetch timezone data from WorldTimeAPI
export async function fetchTimeData() {
  const timezones = [
    "Europe/Amsterdam",
    "America/Los_Angeles",
    "Asia/Singapore",
    "America/Sao_Paulo",
    "Asia/Kolkata"
  ];
  
  const promises = timezones.map(timezone => 
    fetch(`https://worldtimeapi.org/api/timezone/${timezone}`)
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to fetch data for ${timezone}`);
        }
        return res.json();
      })
      .then(data => ({
        timezone,
        datetime: data.datetime,
        rawOffset: data.raw_offset,
        dstOffset: data.dst_offset
      }))
      .catch(err => {
        console.error(`Error fetching time for ${timezone}:`, err);
        return null;
      })
  );

  const results = await Promise.all(promises);
  return results.filter(Boolean);
}
