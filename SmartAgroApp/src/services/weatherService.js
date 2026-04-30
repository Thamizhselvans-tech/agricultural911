import axios from 'axios';

const WEATHER_API_KEY = 'e217144a0ed04e62b2e120212261702';
const BASE_URL = 'https://api.weatherapi.com/v1';

/**
 * Fetch current weather for given coordinates
 * @param {number} lat
 * @param {number} lng
 * @returns {Promise<Object>} Weather data
 */
export const fetchWeather = async (lat, lng) => {
  try {
    const response = await axios.get(`${BASE_URL}/current.json`, {
      params: {
        key: WEATHER_API_KEY,
        q: `${lat},${lng}`,
        aqi: 'no',
      },
      timeout: 10000,
    });
    return {success: true, data: response.data};
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error?.message || error.message,
    };
  }
};

/**
 * Parse weather icon condition to local emoji
 */
export const getWeatherEmoji = conditionCode => {
  if (conditionCode >= 1000 && conditionCode <= 1003) return '☀️';
  if (conditionCode >= 1004 && conditionCode <= 1030) return '⛅';
  if (conditionCode >= 1063 && conditionCode <= 1087) return '🌧️';
  if (conditionCode >= 1114 && conditionCode <= 1147) return '❄️';
  if (conditionCode >= 1150 && conditionCode <= 1207) return '🌧️';
  if (conditionCode >= 1210 && conditionCode <= 1282) return '🌨️';
  if (conditionCode >= 1273 && conditionCode <= 1282) return '⛈️';
  return '🌤️';
};

/**
 * Get farming advice based on weather
 */
export const getFarmingAdvice = current => {
  const temp = current.temp_c;
  const humidity = current.humidity;
  const windKph = current.wind_kph;
  const conditionCode = current.condition.code;

  const advice = [];

  if (temp > 40) advice.push('⚠️ Extreme heat! Irrigate crops early morning or evening.');
  else if (temp > 35) advice.push('🌡️ High heat. Ensure adequate irrigation.');
  else if (temp < 5) advice.push('🥶 Frost risk. Protect sensitive crops.');

  if (humidity > 80) advice.push('💧 High humidity. Watch for fungal diseases.');
  else if (humidity < 30) advice.push('🏜️ Low humidity. Increase irrigation frequency.');

  if (windKph > 40) advice.push('💨 Strong winds. Postpone spraying operations.');

  if (conditionCode >= 1063 && conditionCode <= 1207)
    advice.push('🌧️ Rain expected. Hold off on irrigation and fertilizer application.');

  if (advice.length === 0) advice.push('✅ Good conditions for field operations.');

  return advice;
};
