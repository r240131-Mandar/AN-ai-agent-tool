/**
 * Tool 2: Weather Lookup
 * Retrieves real-time weather using Open-Meteo API.
 */

import { WeatherResult } from '../../src/types';

// Predefined city coordinates dictionary as requested
export const CITY_COORDINATES: Record<string, { lat: number; lon: number; displayName: string }> = {
  mumbai: { lat: 19.0760, lon: 72.8777, displayName: 'Mumbai' },
  delhi: { lat: 28.6139, lon: 77.2090, displayName: 'Delhi' },
  pune: { lat: 18.5204, lon: 73.8567, displayName: 'Pune' },
  bangalore: { lat: 12.9716, lon: 77.5946, displayName: 'Bangalore' },
  bengaluru: { lat: 12.9716, lon: 77.5946, displayName: 'Bengaluru' },
  chennai: { lat: 13.0827, lon: 80.2707, displayName: 'Chennai' },
  hyderabad: { lat: 17.3850, lon: 78.4867, displayName: 'Hyderabad' },
  kolkata: { lat: 22.5726, lon: 88.3639, displayName: 'Kolkata' },
  ahmedabad: { lat: 23.0225, lon: 72.5714, displayName: 'Ahmedabad' },
  london: { lat: 51.5074, lon: -0.1278, displayName: 'London' },
  'new york': { lat: 40.7128, lon: -74.0060, displayName: 'New York' },
  newyork: { lat: 40.7128, lon: -74.0060, displayName: 'New York' },
  tokyo: { lat: 35.6762, lon: 139.6503, displayName: 'Tokyo' },
  paris: { lat: 48.8566, lon: 2.3522, displayName: 'Paris' },
  singapore: { lat: 1.3521, lon: 103.8198, displayName: 'Singapore' },
  dubai: { lat: 25.2048, lon: 55.2708, displayName: 'Dubai' },
  sydney: { lat: -33.8688, lon: 151.2093, displayName: 'Sydney' },
  berlin: { lat: 52.5200, lon: 13.4050, displayName: 'Berlin' },
  'san francisco': { lat: 37.7749, lon: -122.4194, displayName: 'San Francisco' },
};

export const WMO_WEATHER_CODES: Record<number, { condition: string; icon: string }> = {
  0: { condition: 'Clear Sky', icon: 'Sun' },
  1: { condition: 'Mainly Clear', icon: 'SunMedium' },
  2: { condition: 'Partly Cloudy', icon: 'CloudSun' },
  3: { condition: 'Overcast', icon: 'Cloud' },
  45: { condition: 'Fog', icon: 'CloudFog' },
  48: { condition: 'Depositing Rime Fog', icon: 'CloudFog' },
  51: { condition: 'Light Drizzle', icon: 'CloudDrizzle' },
  53: { condition: 'Moderate Drizzle', icon: 'CloudDrizzle' },
  55: { condition: 'Dense Drizzle', icon: 'CloudDrizzle' },
  61: { condition: 'Slight Rain', icon: 'CloudRain' },
  63: { condition: 'Moderate Rain', icon: 'CloudRain' },
  65: { condition: 'Heavy Rain', icon: 'CloudRain' },
  71: { condition: 'Slight Snow', icon: 'CloudSnow' },
  73: { condition: 'Moderate Snow', icon: 'CloudSnow' },
  75: { condition: 'Heavy Snow', icon: 'CloudSnow' },
  77: { condition: 'Snow Grains', icon: 'CloudSnow' },
  80: { condition: 'Slight Rain Showers', icon: 'CloudRain' },
  81: { condition: 'Moderate Rain Showers', icon: 'CloudRain' },
  82: { condition: 'Violent Rain Showers', icon: 'CloudLightning' },
  85: { condition: 'Slight Snow Showers', icon: 'CloudSnow' },
  86: { condition: 'Heavy Snow Showers', icon: 'CloudSnow' },
  95: { condition: 'Thunderstorm', icon: 'CloudLightning' },
  96: { condition: 'Thunderstorm with Slight Hail', icon: 'CloudLightning' },
  99: { condition: 'Thunderstorm with Heavy Hail', icon: 'CloudLightning' },
};

export function getSupportedCitiesList(): string[] {
  return Object.values(CITY_COORDINATES).map((c) => c.displayName);
}

export async function executeWeather(cityInput: string): Promise<WeatherResult> {
  if (!cityInput || typeof cityInput !== 'string' || !cityInput.trim()) {
    return {
      success: false,
      error: 'Missing city',
      message: 'Please specify a city name (e.g., Mumbai, Delhi, London).',
    };
  }

  // Normalize city input: strip punctuation, lowercase
  const normalizedCity = cityInput
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .trim();

  const cityData = CITY_COORDINATES[normalizedCity];

  if (!cityData) {
    return {
      success: false,
      city: cityInput.trim(),
      error: 'Unknown city',
      message: "I don't currently have coordinates for that city. Try Mumbai, Delhi, Pune, London, or another supported city.",
    };
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${cityData.lat}&longitude=${cityData.lon}&current_weather=true`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'SmartToolAI-PleximusHackathon',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        success: false,
        city: cityData.displayName,
        error: `HTTP Error ${response.status}`,
        message: 'The weather service is temporarily unavailable. Please try again.',
      };
    }

    const data = await response.json();

    if (!data || !data.current_weather) {
      return {
        success: false,
        city: cityData.displayName,
        error: 'Missing weather data',
        message: 'Unable to parse current weather response from Open-Meteo.',
      };
    }

    const current = data.current_weather;
    const weatherCode = Number(current.weathercode ?? current.weather_code ?? 0);
    const weatherInfo = WMO_WEATHER_CODES[weatherCode] || { condition: 'Current Weather', icon: 'Sun' };

    return {
      success: true,
      city: cityData.displayName,
      latitude: cityData.lat,
      longitude: cityData.lon,
      temperature: current.temperature,
      wind_speed: current.windspeed ?? current.wind_speed,
      weather_code: weatherCode,
      weather_condition: weatherInfo.condition,
      weather_icon: weatherInfo.icon,
      time: current.time,
    };
  } catch (err: unknown) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      success: false,
      city: cityData.displayName,
      error: isAbort ? 'Request timeout' : 'Network error',
      message: 'The weather service is temporarily unavailable. Please try again.',
    };
  }
}
