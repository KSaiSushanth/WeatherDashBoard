// ===== CONFIGURATION =====
const CONFIG = {
  API_KEY: "b9a2bf838f057be2f318c9fda29bfd41",
  BASE_URL: "https://api.openweathermap.org/data/2.5",
  UNITS: "metric"
};

// ===== DOM ELEMENTS =====
const elements = {
  cityInput: document.getElementById("cityInput"),
  themeToggle: document.getElementById("themeToggle"),
  errorMessage: document.getElementById("errorMessage"),
  errorText: document.getElementById("errorText"),
  loading: document.getElementById("loading"),
  mainWeather: document.getElementById("mainWeather"),
  forecastSection: document.getElementById("forecastSection"),

  // Main weather elements
  cityName: document.getElementById("cityName"),
  currentDate: document.getElementById("currentDate"),
  weatherIconMain: document.getElementById("weatherIconMain"),
  tempMain: document.getElementById("tempMain"),
  weatherDesc: document.getElementById("weatherDesc"),
  feelsLike: document.getElementById("feelsLike"),
  humidity: document.getElementById("humidity"),
  windSpeed: document.getElementById("windSpeed"),
  pressure: document.getElementById("pressure"),
  visibility: document.getElementById("visibility"),
  cloudiness: document.getElementById("cloudiness"),

  // Forecast
  forecastGrid: document.getElementById("forecastGrid")
};

// ===== INITIALIZATION =====
window.onload = () => {
  initializeApp();
  createBackgroundParticles();
  getLocationWeather();
};

function initializeApp() {
  // Theme toggle functionality
  elements.themeToggle.addEventListener("click", toggleTheme);

  // Enter key support for search
  elements.cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      getWeather();
    }
  });

  // Load saved theme
  const savedTheme = localStorage.getItem("theme") || "dark";
  document.body.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);
}

// ===== THEME MANAGEMENT =====
function toggleTheme() {
  const currentTheme = document.body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  document.body.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  elements.themeToggle.textContent = theme === "dark" ? "🌙" : "☀️";
}

// ===== BACKGROUND PARTICLES =====
function createBackgroundParticles() {
  const particlesContainer = document.getElementById("particles");
  const particleCount = 20;

  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement("div");
    particle.className = "particle";

    const size = Math.random() * 5 + 2;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 20}s`;
    particle.style.animationDuration = `${Math.random() * 10 + 15}s`;

    particlesContainer.appendChild(particle);
  }
}

// ===== UI STATE MANAGEMENT =====
function showLoading() {
  elements.loading.classList.add("active");
  elements.mainWeather.classList.add("hidden");
  elements.forecastSection.classList.add("hidden");
  hideError();
}

function hideLoading() {
  elements.loading.classList.remove("active");
}

function showError(message) {
  elements.errorText.textContent = message;
  elements.errorMessage.classList.add("active");
  hideLoading();

  // Auto-hide error after 5 seconds
  setTimeout(() => {
    hideError();
  }, 5000);
}

function hideError() {
  elements.errorMessage.classList.remove("active");
}

function showWeatherData() {
  elements.mainWeather.classList.remove("hidden");
  elements.forecastSection.classList.remove("hidden");
  hideLoading();
}

// ===== WEATHER FETCHING =====
async function getWeather() {
  const city = elements.cityInput.value.trim();

  if (!city) {
    showError("Please enter a city name!");
    return;
  }

  showLoading();

  try {
    // Fetch current weather
    const weatherData = await fetchWeatherByCity(city);
    displayCurrentWeather(weatherData);

    // Fetch 5-day forecast
    const forecastData = await fetchForecastByCity(city);
    displayForecast(forecastData);

    showWeatherData();
  } catch (error) {
    showError(error.message);
  }
}

async function getLocationWeather() {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }

  showLoading();

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude } = position.coords;

        // Fetch current weather
        const weatherData = await fetchWeatherByCoords(latitude, longitude);
        displayCurrentWeather(weatherData);

        // Fetch 5-day forecast
        const forecastData = await fetchForecastByCoords(latitude, longitude);
        displayForecast(forecastData);

        showWeatherData();
      } catch (error) {
        showError(error.message);
      }
    },
    () => {
      hideLoading();
      showError("Unable to retrieve your location. Please search for a city instead.");
    }
  );
}

// ===== API CALLS =====
async function fetchWeatherByCity(city) {
  const url = `${CONFIG.BASE_URL}/weather?q=${city}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`City "${city}" not found. Please check the spelling and try again.`);
  }

  return await response.json();
}

async function fetchWeatherByCoords(lat, lon) {
  const url = `${CONFIG.BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch weather data for your location.");
  }

  return await response.json();
}

async function fetchForecastByCity(city) {
  const url = `${CONFIG.BASE_URL}/forecast?q=${city}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch forecast data.");
  }

  return await response.json();
}

async function fetchForecastByCoords(lat, lon) {
  const url = `${CONFIG.BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}&units=${CONFIG.UNITS}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch forecast data.");
  }

  return await response.json();
}

// ===== DATA DISPLAY =====
function displayCurrentWeather(data) {
  // Location and date
  elements.cityName.textContent = `${data.name}, ${data.sys.country}`;
  elements.currentDate.textContent = formatDate(new Date());

  // Temperature
  elements.tempMain.textContent = Math.round(data.main.temp);
  elements.feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;

  // Weather description and icon
  elements.weatherDesc.textContent = data.weather[0].description;
  elements.weatherIconMain.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
  elements.weatherIconMain.alt = data.weather[0].description;

  // Weather details
  elements.humidity.textContent = `${data.main.humidity}%`;
  elements.windSpeed.textContent = `${data.wind.speed} m/s`;
  elements.pressure.textContent = `${data.main.pressure} hPa`;
  elements.visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
  elements.cloudiness.textContent = `${data.clouds.all}%`;

  // Update background based on weather
  updateBackgroundGradient(data.weather[0].main);
}

function displayForecast(data) {
  // Clear existing forecast
  elements.forecastGrid.innerHTML = "";

  // Get one forecast per day (at 12:00 PM)
  const dailyForecasts = data.list.filter(item =>
    item.dt_txt.includes("12:00:00")
  ).slice(0, 5);

  dailyForecasts.forEach(forecast => {
    const forecastCard = createForecastCard(forecast);
    elements.forecastGrid.appendChild(forecastCard);
  });
}

function createForecastCard(forecast) {
  const card = document.createElement("div");
  card.className = "forecast-card";

  const date = new Date(forecast.dt * 1000);
  const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
  const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  card.innerHTML = `
    <div class="forecast-day">${dayName}</div>
    <div class="forecast-date">${dateStr}</div>
    <img 
      class="forecast-icon" 
      src="https://openweathermap.org/img/wn/${forecast.weather[0].icon}@2x.png" 
      alt="${forecast.weather[0].description}"
    >
    <div class="forecast-temp">${Math.round(forecast.main.temp)}°C</div>
    <div class="forecast-desc">${forecast.weather[0].description}</div>
  `;

  return card;
}

// ===== UTILITY FUNCTIONS =====
function formatDate(date) {
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return date.toLocaleDateString("en-US", options);
}

function updateBackgroundGradient(weatherType) {
  const gradients = {
    Clear: "linear-gradient(135deg, #f7971e 0%, #ffd200 100%)",
    Clouds: "linear-gradient(135deg, #d7d2cc 0%, #304352 100%)",
    Rain: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    Drizzle: "linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)",
    Thunderstorm: "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)",
    Snow: "linear-gradient(135deg, #E0EAFC 0%, #CFDEF3 100%)",
    Mist: "linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)",
    Smoke: "linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)",
    Haze: "linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)",
    Dust: "linear-gradient(135deg, #d7d2cc 0%, #304352 100%)",
    Fog: "linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)",
    Sand: "linear-gradient(135deg, #d7d2cc 0%, #304352 100%)",
    Ash: "linear-gradient(135deg, #606c88 0%, #3f4c6b 100%)",
    Squall: "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)",
    Tornado: "linear-gradient(135deg, #2c3e50 0%, #4ca1af 100%)"
  };

  const gradient = gradients[weatherType] || "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
  document.body.style.background = gradient;
}
