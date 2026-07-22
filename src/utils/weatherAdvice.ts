import { WeatherDataResponse } from '../types/weather';

export interface ActivityRating {
  name: string;
  iconName: string;
  score: number; // 0 to 10
  status: 'Ideal' | 'Good' | 'Moderate' | 'Challenging' | 'Avoid';
  reason: string;
}

export interface WeatherIntelligence {
  summary: string;
  clothingRecommendation: {
    title: string;
    details: string;
    iconName: string;
  };
  umbrellaNeeded: boolean;
  umbrellaReason: string;
  uvAdvice: {
    level: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
    value: number;
    action: string;
  };
  windAdvice: string;
  activities: ActivityRating[];
  alerts: Array<{
    type: 'warning' | 'info' | 'success';
    title: string;
    description: string;
  }>;
}

export function generateWeatherIntelligence(data: WeatherDataResponse): WeatherIntelligence {
  const current = data.current;
  const daily = data.daily;
  const temp = current.temperature_2m;
  const apparentTemp = current.apparent_temperature;
  const windSpeed = current.wind_speed_10m;
  const humidity = current.relative_humidity_2m;
  const code = current.weather_code;
  const maxUvToday = daily.uv_index_max?.[0] ?? 3;
  const maxRainProb = daily.precipitation_probability_max?.[0] ?? 0;
  const totalRainToday = daily.precipitation_sum?.[0] ?? 0;

  // 1. Clothing Recommendation
  let clothingTitle = 'Comfortable Casuals';
  let clothingDetails = 'Standard breathable attire suitable for current conditions.';
  let clothingIcon = 'Shirt';

  if (apparentTemp < 0) {
    clothingTitle = 'Heavy Winter Gear';
    clothingDetails = 'Thermal base layers, heavy insulated coat, gloves, and a beanie.';
    clothingIcon = 'Flame';
  } else if (apparentTemp < 10) {
    clothingTitle = 'Warm Layers';
    clothingDetails = 'Thick sweater or fleece jacket, scarf, and warm trousers.';
    clothingIcon = 'Shirt';
  } else if (apparentTemp < 18) {
    clothingTitle = 'Light Jacket / Layer';
    clothingDetails = 'Long sleeves or a light jacket/hoodie for mild cooler air.';
    clothingIcon = 'Shirt';
  } else if (apparentTemp < 26) {
    clothingTitle = 'Light & Breathable';
    clothingDetails = 'Short sleeve t-shirt, shorts or light denim.';
    clothingIcon = 'Sun';
  } else {
    clothingTitle = 'Hot Weather Attire';
    clothingDetails = 'Ultra-light breathable fabrics, sunglasses, and a sun hat.';
    clothingIcon = 'Sun';
  }

  // 2. Umbrella
  const isRainingNow = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
  const umbrellaNeeded = isRainingNow || maxRainProb >= 40 || totalRainToday > 1;
  let umbrellaReason = 'Dry conditions expected today.';
  if (isRainingNow) {
    umbrellaReason = 'It is currently raining. Umbrella & waterproof jacket required!';
  } else if (maxRainProb >= 50) {
    umbrellaReason = `High chance of precipitation today (${maxRainProb}%). Pack an umbrella.`;
  } else if (totalRainToday > 2) {
    umbrellaReason = `Light to moderate rain accumulated expected (~${totalRainToday.toFixed(1)} mm).`;
  }

  // 3. UV Advice
  let uvLevel: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme' = 'Low';
  let uvAction = 'Minimal sun protection required.';

  if (maxUvToday >= 11) {
    uvLevel = 'Extreme';
    uvAction = 'Avoid direct sun exposure between 10 AM - 4 PM. High SPF 50+ essential!';
  } else if (maxUvToday >= 8) {
    uvLevel = 'Very High';
    uvAction = 'Apply SPF 50+ sunscreen, wear protective sunglasses & wide hat.';
  } else if (maxUvToday >= 6) {
    uvLevel = 'High';
    uvAction = 'Wear SPF 30+ sunscreen and stay shaded during peak afternoon hours.';
  } else if (maxUvToday >= 3) {
    uvLevel = 'Moderate';
    uvAction = 'Apply basic sunscreen if spending over 30 minutes outdoors.';
  }

  // 4. Wind Advice
  let windAdvice = 'Gentle air breeze.';
  if (windSpeed > 40) {
    windAdvice = 'Gale-force wind gusts! Secure loose items and take care when walking outdoors.';
  } else if (windSpeed > 25) {
    windAdvice = 'Fresh breezy winds. May feel cooler than actual temperature.';
  } else if (windSpeed > 15) {
    windAdvice = 'Moderate pleasant breeze.';
  }

  // 5. Activity Ratings
  const activities: ActivityRating[] = [];

  // Outdoor Running
  let runScore = 8;
  if (temp < 0 || temp > 32) runScore -= 3;
  if (temp >= 10 && temp <= 20) runScore += 1;
  if (umbrellaNeeded) runScore -= 3;
  if (windSpeed > 25) runScore -= 2;
  if (humidity > 85) runScore -= 1;
  runScore = Math.max(1, Math.min(10, runScore));

  activities.push({
    name: 'Outdoor Running',
    iconName: 'Footprints',
    score: runScore,
    status: getActivityStatus(runScore),
    reason: runScore >= 7
      ? `Crisp ${temp}°C conditions ideal for pace running.`
      : `Challenging run due to ${umbrellaNeeded ? 'rain' : temp > 30 ? 'extreme heat' : 'wind/cold'}.`,
  });

  // Cycling
  let cycleScore = 8;
  if (windSpeed > 30) cycleScore -= 4;
  if (umbrellaNeeded) cycleScore -= 4;
  if (temp < 5 || temp > 33) cycleScore -= 2;
  cycleScore = Math.max(1, Math.min(10, cycleScore));

  activities.push({
    name: 'Cycling / Biking',
    iconName: 'Bike',
    score: cycleScore,
    status: getActivityStatus(cycleScore),
    reason: cycleScore >= 7
      ? 'Favorable wind speeds and road visibility.'
      : 'Brisk headwinds or wet pavement could reduce stability.',
  });

  // Outdoor Dining / Events
  let diningScore = 8;
  if (umbrellaNeeded) diningScore -= 5;
  if (temp < 15 || temp > 28) diningScore -= 3;
  if (windSpeed > 20) diningScore -= 2;
  diningScore = Math.max(1, Math.min(10, diningScore));

  activities.push({
    name: 'Outdoor Dining',
    iconName: 'Utensils',
    score: diningScore,
    status: getActivityStatus(diningScore),
    reason: diningScore >= 7
      ? 'Pleasant ambient temperature and clear skies.'
      : 'Indoor dining advised due to weather conditions.',
  });

  // Stargazing / Night sky
  const cloudCover = current.cloud_cover ?? 50;
  let starScore = 10 - Math.round(cloudCover / 10);
  if (umbrellaNeeded) starScore = 1;
  starScore = Math.max(1, Math.min(10, starScore));

  activities.push({
    name: 'Stargazing',
    iconName: 'Sparkles',
    score: starScore,
    status: getActivityStatus(starScore),
    reason: starScore >= 7
      ? `Low cloud cover (${cloudCover}%) provides crisp night sky visibility.`
      : `High cloud cover (${cloudCover}%) obscures astronomical views.`,
  });

  // 6. Alerts list
  const alerts: Array<{ type: 'warning' | 'info' | 'success'; title: string; description: string }> = [];

  if (umbrellaNeeded) {
    alerts.push({
      type: 'warning',
      title: 'Precipitation Alert',
      description: umbrellaReason,
    });
  }

  if (maxUvToday >= 7) {
    alerts.push({
      type: 'warning',
      title: 'High UV Radiation',
      description: `Peak UV index reaches ${maxUvToday}. ${uvAction}`,
    });
  }

  if (windSpeed >= 35) {
    alerts.push({
      type: 'warning',
      title: 'High Wind Warning',
      description: `Sustained winds up to ${windSpeed} km/h. Drive carefully and watch for debris.`,
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      type: 'success',
      title: 'Favorable Conditions',
      description: `Fair weather ahead with pleasant ${temp}°C temperature and calm winds.`,
    });
  }

  // Summary
  const summary = `${data.timezone ? data.timezone.split('/')[1]?.replace(/_/g, ' ') : 'Current area'} has ${current.temperature_2m}°C, felt as ${apparentTemp}°C. ${umbrellaNeeded ? 'Rain showers likely.' : 'Skies remain fair.'}`;

  return {
    summary,
    clothingRecommendation: {
      title: clothingTitle,
      details: clothingDetails,
      iconName: clothingIcon,
    },
    umbrellaNeeded,
    umbrellaReason,
    uvAdvice: {
      level: uvLevel,
      value: maxUvToday,
      action: uvAction,
    },
    windAdvice,
    activities,
    alerts,
  };
}

function getActivityStatus(score: number): 'Ideal' | 'Good' | 'Moderate' | 'Challenging' | 'Avoid' {
  if (score >= 9) return 'Ideal';
  if (score >= 7) return 'Good';
  if (score >= 5) return 'Moderate';
  if (score >= 3) return 'Challenging';
  return 'Avoid';
}
