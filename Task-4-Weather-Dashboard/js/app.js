const form = document.querySelector('#search-form');
const cityInput = document.querySelector('#city-input');
const errorMessage = document.querySelector('#search-error');
const loadingState = document.querySelector('#loading-state');
const weatherDisplay = document.querySelector('#weather-display');
const emptyState = document.querySelector('#empty-state');
const weatherContent = document.querySelector('#weather-content');

const weatherCodes = {
  0: ['☀', 'Clear sky'], 1: ['🌤', 'Mainly clear'], 2: ['⛅', 'Partly cloudy'], 3: ['☁', 'Overcast'],
  45: ['🌫', 'Foggy'], 48: ['🌫', 'Rime fog'], 51: ['🌦', 'Light drizzle'], 53: ['🌦', 'Drizzle'], 55: ['🌧', 'Heavy drizzle'],
  61: ['🌧', 'Slight rain'], 63: ['🌧', 'Rain'], 65: ['🌧', 'Heavy rain'], 71: ['🌨', 'Slight snow'], 73: ['🌨', 'Snowfall'], 75: ['🌨', 'Heavy snow'],
  80: ['🌦', 'Rain showers'], 81: ['🌧', 'Rain showers'], 82: ['⛈', 'Heavy rain showers'], 95: ['⛈', 'Thunderstorm'], 96: ['⛈', 'Thunderstorm with hail'], 99: ['⛈', 'Thunderstorm with hail']
};

function showLoading() {
  weatherContent.setAttribute('aria-busy', 'true');
  loadingState.hidden = false; weatherDisplay.hidden = true; emptyState.hidden = true; errorMessage.hidden = true;
}

function showError(message) {
  weatherContent.setAttribute('aria-busy', 'false');
  loadingState.hidden = true; weatherDisplay.hidden = true; emptyState.hidden = false;
  errorMessage.textContent = message; errorMessage.hidden = false;
}

function windCompass(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(degrees / 45) % 8];
}

function renderWeather(place, current) {
  const [icon, condition] = weatherCodes[current.weather_code] || ['☁', 'Unknown conditions'];
  document.querySelector('#location-country').textContent = place.country || '';
  document.querySelector('#location-name').textContent = place.name;
  document.querySelector('#updated-time').textContent = `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  document.querySelector('#weather-icon').textContent = icon;
  document.querySelector('#condition-title').textContent = condition;
  document.querySelector('#temperature').textContent = Math.round(current.temperature_2m);
  document.querySelector('#feels-like').textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
  document.querySelector('#humidity').textContent = `${current.relative_humidity_2m}%`;
  document.querySelector('#wind-speed').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  document.querySelector('#wind-direction').textContent = windCompass(current.wind_direction_10m);
  weatherContent.setAttribute('aria-busy', 'false'); loadingState.hidden = true; emptyState.hidden = true; weatherDisplay.hidden = false;
}

async function fetchWeather(city) {
  showLoading();
  try {
    const locationResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    if (!locationResponse.ok) throw new Error('The location service is unavailable. Please try again.');
    const locationData = await locationResponse.json();
    if (!locationData.results?.length) throw new Error(`No city named “${city}” was found. Try another search.`);
    const place = locationData.results[0];
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m`;
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error('Weather data is temporarily unavailable. Please try again.');
    const weatherData = await weatherResponse.json();
    if (!weatherData.current) throw new Error('No current weather data is available for this city.');
    renderWeather(place, weatherData.current);
  } catch (error) {
    showError(error.message.includes('Failed to fetch') ? 'Unable to connect. Check your internet connection and try again.' : error.message);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();
  if (!city) { showError('Please enter a city name to search.'); cityInput.focus(); return; }
  fetchWeather(city);
});

fetchWeather('Hyderabad');
