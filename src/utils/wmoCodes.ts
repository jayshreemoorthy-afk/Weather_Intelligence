import { WMOCondition } from '../types/weather';

export const WMO_CODES: Record<number, {
  label: string;
  description: string;
  iconDay: string;
  iconNight: string;
  category: 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'thunderstorm';
}> = {
  0: { label: 'Clear Sky', description: 'Sunny and clear conditions', iconDay: 'Sun', iconNight: 'Moon', category: 'clear' },
  1: { label: 'Mainly Clear', description: 'Mostly clear skies with gentle sunlight', iconDay: 'SunDim', iconNight: 'MoonStar', category: 'clear' },
  2: { label: 'Partly Cloudy', description: 'Scattered clouds in the sky', iconDay: 'CloudSun', iconNight: 'CloudMoon', category: 'cloudy' },
  3: { label: 'Overcast', description: 'Dense cloud cover overhead', iconDay: 'Cloud', iconNight: 'Cloud', category: 'cloudy' },
  45: { label: 'Foggy', description: 'Reduced visibility due to mist/fog', iconDay: 'CloudFog', iconNight: 'CloudFog', category: 'fog' },
  48: { label: 'Depositing Rime Fog', description: 'Icy fog depositing frost on surfaces', iconDay: 'CloudFog', iconNight: 'CloudFog', category: 'fog' },
  51: { label: 'Light Drizzle', description: 'Light fine rain misting', iconDay: 'CloudDrizzle', iconNight: 'CloudDrizzle', category: 'rain' },
  53: { label: 'Moderate Drizzle', description: 'Steady fine rainfall', iconDay: 'CloudDrizzle', iconNight: 'CloudDrizzle', category: 'rain' },
  55: { label: 'Dense Drizzle', description: 'Heavy fine drizzling rain', iconDay: 'CloudRain', iconNight: 'CloudRain', category: 'rain' },
  56: { label: 'Light Freezing Drizzle', description: 'Cold drizzling rain freezing on contact', iconDay: 'CloudSnow', iconNight: 'CloudSnow', category: 'snow' },
  57: { label: 'Dense Freezing Drizzle', description: 'Heavy freezing drizzle causing icy patches', iconDay: 'Snowflake', iconNight: 'Snowflake', category: 'snow' },
  61: { label: 'Slight Rain', description: 'Light rainfall showers', iconDay: 'CloudRain', iconNight: 'CloudRain', category: 'rain' },
  63: { label: 'Moderate Rain', description: 'Continuous moderate rain showers', iconDay: 'CloudRain', iconNight: 'CloudRain', category: 'rain' },
  65: { label: 'Heavy Rain', description: 'Heavy downpour and rain', iconDay: 'CloudRainWind', iconNight: 'CloudRainWind', category: 'rain' },
  66: { label: 'Light Freezing Rain', description: 'Cold rain freezing upon impact', iconDay: 'CloudSnow', iconNight: 'CloudSnow', category: 'snow' },
  67: { label: 'Heavy Freezing Rain', description: 'Freezing rain creating icy conditions', iconDay: 'Snowflake', iconNight: 'Snowflake', category: 'snow' },
  71: { label: 'Slight Snow Fall', description: 'Light gentle snow flurries', iconDay: 'CloudSnow', iconNight: 'CloudSnow', category: 'snow' },
  73: { label: 'Moderate Snow Fall', description: 'Steady snowfall fluttering down', iconDay: 'Snowflake', iconNight: 'Snowflake', category: 'snow' },
  75: { label: 'Heavy Snow Fall', description: 'Heavy snow storm with low visibility', iconDay: 'Snowflake', iconNight: 'Snowflake', category: 'snow' },
  77: { label: 'Snow Grains', description: 'Tiny icy frozen snow grains', iconDay: 'Snowflake', iconNight: 'Snowflake', category: 'snow' },
  80: { label: 'Slight Rain Showers', description: 'Brief gentle rain showers', iconDay: 'CloudSunRain', iconNight: 'CloudMoonRain', category: 'rain' },
  81: { label: 'Moderate Rain Showers', description: 'Passing rain showers', iconDay: 'CloudRain', iconNight: 'CloudRain', category: 'rain' },
  82: { label: 'Violent Rain Showers', description: 'Intense torrential rain showers', iconDay: 'CloudRainWind', iconNight: 'CloudRainWind', category: 'rain' },
  85: { label: 'Slight Snow Showers', description: 'Passing light snow flurries', iconDay: 'CloudSnow', iconNight: 'CloudSnow', category: 'snow' },
  86: { label: 'Heavy Snow Showers', description: 'Strong blizzard-like snow showers', iconDay: 'Snowflake', iconNight: 'Snowflake', category: 'snow' },
  95: { label: 'Thunderstorm', description: 'Thunderstorm with lightning activity', iconDay: 'CloudLightning', iconNight: 'CloudLightning', category: 'thunderstorm' },
  96: { label: 'Thunderstorm w/ Light Hail', description: 'Thunderstorm with small hail pellets', iconDay: 'CloudHail', iconNight: 'CloudHail', category: 'thunderstorm' },
  99: { label: 'Thunderstorm w/ Heavy Hail', description: 'Severe thunderstorm with large hail', iconDay: 'CloudHail', iconNight: 'CloudHail', category: 'thunderstorm' },
};

export function getWMOCondition(code: number, isDay: number = 1): WMOCondition {
  const match = WMO_CODES[code] || {
    label: 'Unknown Weather',
    description: 'Current weather condition code ' + code,
    iconDay: 'Cloud',
    iconNight: 'Cloud',
    category: 'cloudy' as const,
  };

  const isDaytime = Boolean(isDay);
  const icon = isDaytime ? match.iconDay : match.iconNight;

  // Dynamic themes based on weather category and day/night
  let bgTheme = {
    gradient: 'from-blue-50 via-sky-50 to-amber-50 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950',
    cardBg: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80',
    accentColor: 'text-amber-500 dark:text-amber-400',
    textColor: 'text-slate-800 dark:text-slate-100',
  };

  if (!isDaytime) {
    bgTheme = {
      gradient: 'from-slate-900 via-indigo-950 to-slate-950',
      cardBg: 'bg-slate-900/90 backdrop-blur-md border border-indigo-900/40',
      accentColor: 'text-indigo-400',
      textColor: 'text-slate-100',
    };
  } else {
    switch (match.category) {
      case 'clear':
        bgTheme = {
          gradient: 'from-sky-400/20 via-amber-300/10 to-blue-500/10 dark:from-slate-950 dark:via-amber-950/20 dark:to-slate-900',
          cardBg: 'bg-white/85 dark:bg-slate-900/80 backdrop-blur-md border border-amber-200/50 dark:border-slate-800',
          accentColor: 'text-amber-500 dark:text-amber-400',
          textColor: 'text-slate-900 dark:text-slate-100',
        };
        break;
      case 'cloudy':
        bgTheme = {
          gradient: 'from-slate-100 via-sky-100/50 to-slate-200/60 dark:from-slate-950 dark:via-slate-900 dark:to-zinc-950',
          cardBg: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800',
          accentColor: 'text-sky-600 dark:text-sky-400',
          textColor: 'text-slate-900 dark:text-slate-100',
        };
        break;
      case 'rain':
        bgTheme = {
          gradient: 'from-slate-200 via-blue-100 to-sky-200/50 dark:from-slate-950 dark:via-slate-900 dark:to-cyan-950/30',
          cardBg: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-blue-200/60 dark:border-slate-800',
          accentColor: 'text-blue-600 dark:text-blue-400',
          textColor: 'text-slate-900 dark:text-slate-100',
        };
        break;
      case 'snow':
        bgTheme = {
          gradient: 'from-sky-100 via-indigo-50 to-blue-100 dark:from-slate-950 dark:via-sky-950/40 dark:to-slate-900',
          cardBg: 'bg-white/90 dark:bg-slate-900/85 backdrop-blur-md border border-sky-200 dark:border-sky-900/50',
          accentColor: 'text-cyan-600 dark:text-cyan-300',
          textColor: 'text-slate-900 dark:text-slate-100',
        };
        break;
      case 'thunderstorm':
        bgTheme = {
          gradient: 'from-slate-300 via-indigo-200 to-purple-200 dark:from-slate-950 dark:via-purple-950/30 dark:to-slate-900',
          cardBg: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-purple-200/60 dark:border-purple-900/50',
          accentColor: 'text-purple-600 dark:text-purple-400',
          textColor: 'text-slate-900 dark:text-slate-100',
        };
        break;
      case 'fog':
        bgTheme = {
          gradient: 'from-gray-200 via-slate-100 to-zinc-200 dark:from-slate-950 dark:via-zinc-900 dark:to-slate-900',
          cardBg: 'bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-gray-300 dark:border-slate-800',
          accentColor: 'text-teal-600 dark:text-teal-400',
          textColor: 'text-slate-900 dark:text-slate-100',
        };
        break;
    }
  }

  return {
    code,
    label: match.label,
    description: match.description,
    icon,
    category: match.category,
    bgTheme,
  };
}
