
// ======================================
// 1. API CONFIGURATION
// ======================================

const API_KEY = "9b6cdb6dd37ad8ae70f3fa6547b5ceaf";

const CURRENT_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL =
    "https://api.openweathermap.org/data/2.5/forecast";


// ======================================
// 2. GLOBAL VARIABLES
// ======================================

let currentUnit = "C";

let lastWeatherData = null;

let lastForecastData = null;


// ======================================
// 3. HTML ELEMENTS
// ======================================

const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");

const message = document.getElementById("message");

const weatherContent =
    document.getElementById("weatherContent");

const unitToggle =
    document.getElementById("unitToggle");


// ======================================
// 4. EVENT LISTENERS
// ======================================

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});

unitToggle.addEventListener("click", toggleTemperature);


// ======================================
// 5. TEMPERATURE CONVERSION
// ======================================

function convertTemperature(celsius) {

    if (currentUnit === "F") {
        return (celsius * 9 / 5) + 32;
    }

    return celsius;

}

function formatTemperature(celsius) {

    return `${Math.round(convertTemperature(celsius))}Â°${currentUnit}`;

}


// ======================================
// 6. SEARCH WEATHER
// ======================================

async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {

        message.textContent = "Please enter a city name!";

        weatherContent.classList.add("hidden");

        return;
    }

    if (API_KEY === "YOUR_NEW_API_KEY" || API_KEY.trim() === "") {

        message.textContent = "Please configure your API key.";

        return;
    }

    loading.classList.remove("hidden");

    loading.style.display = "block";

    weatherContent.classList.add("hidden");

    message.textContent = "";

    searchBtn.disabled = true;

    try {

        const [weatherResponse, forecastResponse] =
            await Promise.all([

                fetch(
                    `${CURRENT_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
                ),

                fetch(
                    `${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
                )

            ]);


        // Current weather error handling

        if (!weatherResponse.ok) {

            const errorData = await weatherResponse.json();

            if (weatherResponse.status === 404) {

                throw new Error(
                    "City not found! Please enter a valid city."
                );

            }

            throw new Error(
                errorData.message || "Unable to get weather data."
            );

        }


        // Forecast error handling

        if (!forecastResponse.ok) {

            throw new Error(
                "Unable to load weather forecast."
            );

        }


        // Convert JSON data

        const weatherData = await weatherResponse.json();

        const forecastData = await forecastResponse.json();


        // Save weather data

        lastWeatherData = weatherData;
        localStorage.setItem("lastCity", weatherData.name);

        lastForecastData = forecastData;


        // Display weather information

        displayWeather(weatherData);

        displayHourlyForecast(forecastData);

        displayForecast(forecastData);

        displayWeatherAlerts(weatherData);

        displayWeatherEffects(weatherData);

        displayChanceOfRain(forecastData);


        // Show active page content
        const forecastPageEl = document.getElementById("forecastPage");
        if (forecastPageEl && !forecastPageEl.classList.contains("hidden")) {
            renderForecastPage(forecastData, weatherData);
        } else {
            weatherContent.classList.remove("hidden");
        }

    }

    catch (error) {

        message.textContent = error.message;

        weatherContent.classList.add("hidden");

    }

    finally {

        loading.classList.add("hidden");

        loading.style.display = "none";

        searchBtn.disabled = false;

    }

}


// ======================================
// 7. WEATHER ICON FUNCTION
// ======================================

function getWeatherIcon(condition, iconCode) {

    if (condition === "Clear") return "â˜€ï¸";

    if (condition === "Clouds") return "â˜ï¸";

    if (condition === "Rain") return "ðŸŒ§ï¸";

    if (condition === "Drizzle") return "ðŸŒ¦ï¸";

    if (condition === "Thunderstorm") return "â›ˆï¸";

    if (condition === "Snow") return "â„ï¸";

    if (condition === "Mist" || condition === "Fog") {
        return "ðŸŒ«ï¸";
    }

    return iconCode && iconCode.endsWith("n")
        ? "ðŸŒ™"
        : "ðŸŒ¤ï¸";

}


// ======================================
// 8. FORMAT SUNRISE AND SUNSET TIME
// ======================================

function formatTime(timestamp, timezone) {

    const date = new Date((timestamp + timezone) * 1000);

    return date.toLocaleTimeString("en-US", {

        hour: "2-digit",

        minute: "2-digit",

        hour12: true,

        timeZone: "UTC"

    });

}


// ======================================
// 9. DISPLAY CURRENT WEATHER
// ======================================

function displayWeather(data) {

    // City name

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;


    // Current date

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-US", {

            weekday: "long",

            year: "numeric",

            month: "long",

            day: "numeric"

        });


    // Temperature

    document.getElementById("temperature").textContent =
        formatTemperature(data.main.temp);


    // Feels like

    document.getElementById("feelsLike").textContent =
        formatTemperature(data.main.feels_like);


    // Weather icon

    const iconCode = data.weather[0].icon;

    document.getElementById("weatherIcon").innerHTML = `

        <img
            src="https://openweathermap.org/img/wn/${iconCode}@2x.png"
            alt="${data.weather[0].description}"
        >

    `;


    // Weather description

    document.getElementById("description").textContent =
        data.weather[0].description;


    // Humidity

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;


    // Wind speed

    document.getElementById("wind").textContent =
        `${data.wind.speed} m/s`;


    // Atmospheric pressure

    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;


    // Sunrise

    document.getElementById("sunrise").textContent =
        formatTime(data.sys.sunrise, data.timezone);


    // Sunset

    document.getElementById("sunset").textContent =
        formatTime(data.sys.sunset, data.timezone);


    // Visibility

    document.getElementById("visibility").textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

}


// ======================================
// 10. DISPLAY HOURLY FORECAST
// ======================================

let currentChartMode = "today";

document.querySelectorAll(".chart-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".chart-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        currentChartMode = tab.dataset.chart;

        if (lastForecastData) {
            displayHourlyForecast(lastForecastData);
        }
    });
});

function displayHourlyForecast(data) {
    const container = document.getElementById("hourlyForecast");
    if (!container) return;

    container.innerHTML = "";

    let pointsData = [];

    if (currentChartMode === "week") {
        const dailyMap = {};
        data.list.forEach(item => {
            const dateKey = item.dt_txt.split(" ")[0];
            if (!dailyMap[dateKey] || item.dt_txt.includes("12:00:00")) {
                dailyMap[dateKey] = item;
            }
        });

        pointsData = Object.values(dailyMap).slice(0, 5).map(item => ({
            label: new Date(item.dt * 1000).toLocaleDateString("en-US", { weekday: "short" }),
            temp: Math.round(convertTemperature(item.main.temp))
        }));
    } else {
        pointsData = data.list.slice(0, 8).map(item => ({
            label: new Date(item.dt * 1000)
                .toLocaleTimeString("en-US", { hour: "2-digit", hour12: true })
                .toLowerCase(),
            temp: Math.round(convertTemperature(item.main.temp))
        }));
    }

    if (pointsData.length < 2) return;

    const width = 640;
    const height = 155;
    const padX = 34;
    const padTop = 34;
    const padBottom = 32;

    const temps = pointsData.map(p => p.temp);
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const range = Math.max(maxTemp - minTemp, 1);

    const coords = pointsData.map((p, i) => {
        const x = padX + (i / (pointsData.length - 1)) * (width - padX * 2);
        const y = padTop + (1 - (p.temp - minTemp) / range) * (height - padTop - padBottom);
        return { x, y, ...p };
    });

    // Smooth cubic Bezier path
    let linePath = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[i];
        const p1 = coords[i + 1];
        const cp1x = p0.x + (p1.x - p0.x) * 0.45;
        const cp2x = p0.x + (p1.x - p0.x) * 0.55;
        linePath += ` C ${cp1x} ${p0.y}, ${cp2x} ${p1.y}, ${p1.x} ${p1.y}`;
    }

    const bottomY = height - padBottom + 10;
    const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${bottomY} L ${coords[0].x} ${bottomY} Z`;

    const dotsAndLabels = coords.map(c => `
        <text x="${c.x}" y="${c.y - 12}" text-anchor="middle" fill="#1E1E1C" font-size="12" font-weight="600">${c.temp}Â°</text>
        <circle cx="${c.x}" cy="${c.y}" r="4" fill="#ffffff" stroke="#2F6BFF" stroke-width="2.2" />
        <text x="${c.x}" y="${height - 8}" text-anchor="middle" fill="#5E5A52" font-size="11.5" font-weight="500">${c.label}</text>
    `).join("");

    container.innerHTML = `
        <svg class="temp-chart-svg" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="#2F6BFF" stop-opacity="0.28" />
                    <stop offset="100%" stop-color="#2F6BFF" stop-opacity="0.0" />
                </linearGradient>
            </defs>
            <path d="${areaPath}" fill="url(#tempAreaGrad)" />
            <path d="${linePath}" fill="none" stroke="#2F6BFF" stroke-width="2.4" stroke-linecap="round" />
            ${dotsAndLabels}
        </svg>
    `;
}


// ======================================
// 11. DISPLAY 5-DAY FORECAST
// ======================================

function displayChanceOfRain(data) {
    const container = document.getElementById("chanceOfRain");
    if (!container) return;

    container.innerHTML = "";

    const slots = data.list.slice(0, 6);
    const pops = slots.map(item => Math.round((item.pop || 0) * 100));
    const maxPop = Math.max(...pops);
    const peakIndex = pops.indexOf(maxPop);

    slots.forEach((item, i) => {
        const timeText = new Date(item.dt * 1000).toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true
        });

        const pop = pops[i];
        const isPeak = maxPop > 0 && i === peakIndex;

        const row = document.createElement("div");
        row.className = `rain-item${isPeak ? " is-peak" : ""}`;
        row.style.animationDelay = `${i * 0.05}s`;

        row.innerHTML = `
            <span class="rain-item-time">${timeText}</span>
            <div class="rain-item-bar">
                <div class="rain-item-fill" style="width: ${pop}%"></div>
            </div>
            <span class="rain-item-pct">${pop}%</span>
        `;

        container.appendChild(row);
    });

    const summary = document.getElementById("rainSummary");
    const peak = document.getElementById("rainPeak");

    const peakTime = new Date(slots[peakIndex].dt * 1000).toLocaleTimeString("en-US", {
        hour: "numeric",
        hour12: true
    });

    if (summary) {
        if (maxPop === 0) {
            summary.textContent = "Dry conditions Â· Next 18h";
        } else if (maxPop < 30) {
            summary.textContent = `Low chance Â· Peak at ${peakTime}`;
        } else if (maxPop < 60) {
            summary.textContent = `Moderate chance Â· Peak at ${peakTime}`;
        } else {
            summary.textContent = `High chance Â· Peak at ${peakTime}`;
        }
    }

    if (peak) {
        peak.textContent = `Peak ${maxPop}%`;
    }
}

function displayForecast(data) {
    const forecastContainer = document.getElementById("forecast");
    forecastContainer.innerHTML = "";

    // Group forecast by date
    const dailyMap = {};

    data.list.forEach(item => {
        const dateKey = item.dt_txt.split(" ")[0];

        if (!dailyMap[dateKey]) {
            dailyMap[dateKey] = {
                dt: item.dt,
                min: item.main.temp_min,
                max: item.main.temp_max,
                pop: item.pop || 0,
                icon: item.weather[0].icon,
                description: item.weather[0].description
            };
        } else {
            const day = dailyMap[dateKey];
            day.min = Math.min(day.min, item.main.temp_min);
            day.max = Math.max(day.max, item.main.temp_max);
            day.pop = Math.max(day.pop, item.pop || 0);

            if (item.dt_txt.includes("12:00:00")) {
                day.icon = item.weather[0].icon;
                day.description = item.weather[0].description;
            }
        }
    });

    const days = Object.values(dailyMap).slice(0, 3);

    // Overall min/max for the range bars
    const allMins = days.map(d => convertTemperature(d.min));
    const allMaxs = days.map(d => convertTemperature(d.max));
    const overallMin = Math.min(...allMins);
    const overallMax = Math.max(...allMaxs);
    const overallRange = Math.max(overallMax - overallMin, 1);

    const todayString = new Date().toDateString();

    days.forEach((day, index) => {
        const date = new Date(day.dt * 1000);
        const isToday = date.toDateString() === todayString;

        const dayName = isToday
            ? "Today"
            : date.toLocaleDateString("en-US", { weekday: "long" });

        const dateLabel = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
        });

        const minTemp = convertTemperature(day.min);
        const maxTemp = convertTemperature(day.max);

        const barLeft = ((minTemp - overallMin) / overallRange) * 100;
        const barWidth = Math.max(((maxTemp - minTemp) / overallRange) * 100, 10);

        const popPercent = Math.round(day.pop * 100);

        const card = document.createElement("div");
        card.className = `day-card${isToday ? " is-today" : ""}`;
        card.style.animationDelay = `${index * 0.09}s`;

        card.innerHTML = `
            <div class="day-top">
                <div class="day-icon">
                    <img src="https://openweathermap.org/img/wn/${day.icon}@2x.png" alt="${day.description}">
                </div>

                <div class="day-info">
                    <div class="day-name">${dayName}</div>
                    <div class="day-meta">${dateLabel} Â· <span>${day.description}</span></div>
                </div>

                <div class="day-pop" title="Chance of rain">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
                    </svg>
                    ${popPercent}%
                </div>
            </div>

            <div class="day-range">
                <span class="range-min">${Math.round(minTemp)}Â°</span>
                <div class="range-track">
                    <div class="range-fill" style="left: ${barLeft}%; width: ${barWidth}%;"></div>
                </div>
                <span class="range-max">${Math.round(maxTemp)}Â°</span>
            </div>
        `;

        forecastContainer.appendChild(card);
    });
}
// ======================================
// 12. CELSIUS / FAHRENHEIT TOGGLE
// ======================================

function toggleTemperature() {

    // Change temperature unit

    currentUnit = currentUnit === "C" ? "F" : "C";


    // Update button text

    unitToggle.textContent =
        currentUnit === "C" ? "Â°C / Â°F" : "Â°F / Â°C";


    // Refresh weather information

    if (lastWeatherData && lastForecastData) {

        displayWeather(lastWeatherData);

        displayHourlyForecast(lastForecastData);

        displayForecast(lastForecastData);

        const forecastPageEl = document.getElementById("forecastPage");
        if (forecastPageEl && !forecastPageEl.classList.contains("hidden")) {
            renderForecastPage(lastForecastData, lastWeatherData);
        }
        if (locationsPage && !locationsPage.classList.contains("hidden")) {
            renderLocationsPage();
        }
        if (analyticsPage && !analyticsPage.classList.contains("hidden")) {
            renderAnalyticsPage(lastForecastData, lastWeatherData);
        }

    }
}

function displayWeatherAlerts(data) {

    const alertsContainer =
        document.getElementById("weatherAlerts");

    alertsContainer.innerHTML = "";

    const condition = data.weather[0].main;
    const description = data.weather[0].description;
    const temperature = data.main.temp;

    let alerts = [];

    if (condition === "Thunderstorm") {
        alerts.push({
            type: "danger",
            title: "Thunderstorm Alert",
            message: "Thunderstorm conditions detected. Stay indoors if possible."
        });
    }

    if (condition === "Rain" && data.rain) {
        alerts.push({
            type: "warning",
            title: "Rain Warning",
            message: "Rain is currently reported. Carry an umbrella."
        });
    }

    if (condition === "Snow") {
        alerts.push({
            type: "warning",
            title: "Snow Alert",
            message: "Snow conditions are reported."
        });
    }

    if (temperature >= 35) {
        alerts.push({
            type: "warning",
            title: "High Temperature",
            message: "High temperatures reported. Stay hydrated and avoid prolonged heat exposure."
        });
    }

    if (temperature <= 5) {
        alerts.push({
            type: "warning",
            title: "Low Temperature",
            message: "Cold conditions reported. Dress warmly."
        });
    }

    if (alerts.length === 0) {
        alerts.push({
            type: "success",
            title: "Weather Conditions Normal",
            message: `Current condition: ${description}`
        });
    }

    alerts.forEach(alert => {

        const card = document.createElement("div");

        card.className = `alert-card ${alert.type}`;

        card.innerHTML = `
            <h3>${alert.title}</h3>
            <p>${alert.message}</p>
        `;

        alertsContainer.appendChild(card);

    });
}

// ======================================
// WEATHER ANIMATION EFFECTS
// ======================================

function displayWeatherEffects(data) {
    // Remove previous weather effects
    document.body.classList.remove(
        "weather-rain",
        "weather-snow",
        "weather-clear",
        "weather-clouds",
        "weather-cold"
    );

    const condition = data.weather[0].main;
    const tempCelsius = data.main.temp;

    if (
        condition === "Rain" ||
        condition === "Drizzle" ||
        condition === "Thunderstorm"
    ) {
        document.body.classList.add("weather-rain");
        startWeatherParticles("rain");
    } else if (condition === "Snow") {
        document.body.classList.add("weather-snow");
        startWeatherParticles("snow");
    } else if (tempCelsius <= 5) {
        // Freezing/cold weather gets a winter scene even on clear/cloudy days
        document.body.classList.add("weather-cold");
        startWeatherParticles("snow");
    } else if (condition === "Clear") {
        document.body.classList.add("weather-clear");
        startWeatherParticles("clear");
    } else if (condition === "Clouds") {
        document.body.classList.add("weather-clouds");
        startWeatherParticles("clouds");
    } else {
        startWeatherParticles("none");
    }
}
// ======================================
// 15. GPS LOCATION, SAVED CITIES & SIDEBAR
// ======================================

const gpsBtn = document.getElementById("gpsBtn");
const addCityBtn = document.getElementById("addCityBtn");

// Fetch weather by coordinates (GPS)
async function fetchWeatherByCoords(lat, lon) {
    loading.classList.remove("hidden");
    loading.style.display = "block";
    weatherContent.classList.add("hidden");
    message.textContent = "";

    try {
        const [weatherResponse, forecastResponse] = await Promise.all([
            fetch(`${CURRENT_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
            fetch(`${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
        ]);

        if (!weatherResponse.ok || !forecastResponse.ok) {
            throw new Error("Unable to fetch weather for your location.");
        }

        const weatherData = await weatherResponse.json();
        const forecastData = await forecastResponse.json();

        lastWeatherData = weatherData;
        localStorage.setItem("lastCity", weatherData.name);
        lastForecastData = forecastData;

        displayWeather(weatherData);
        displayHourlyForecast(forecastData);
        displayForecast(forecastData);
        displayChanceOfRain(forecastData);
        displayWeatherAlerts(weatherData);
        displayWeatherEffects(weatherData);

        const forecastPageEl = document.getElementById("forecastPage");
        if (forecastPageEl && !forecastPageEl.classList.contains("hidden")) {
            renderForecastPage(forecastData, weatherData);
        } else {
            weatherContent.classList.remove("hidden");
        }
    } catch (error) {
        message.textContent = error.message;
    } finally {
        loading.classList.add("hidden");
        loading.style.display = "none";
    }
}

if (gpsBtn) {
    gpsBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
            message.textContent = "Geolocation is not supported by your browser.";
            return;
        }

        message.textContent = "Detecting your location...";
        gpsBtn.classList.add("locating");

        navigator.geolocation.getCurrentPosition(
            async position => {
                await fetchWeatherByCoords(
                    position.coords.latitude,
                    position.coords.longitude
                );
                gpsBtn.classList.remove("locating");
            },
            () => {
                message.textContent = "Location permission denied. Please search a city manually.";
                gpsBtn.classList.remove("locating");
            }
        );
    });
}
// Saved Cities (localStorage)
function getSavedCities() {
    return JSON.parse(localStorage.getItem("savedCities") || "[]");
}

function renderSavedCities() {
    const mainPanel = document.querySelector(".main-panel");
    const heroRow = document.querySelector(".hero-row");
    if (!mainPanel || !heroRow) return;

    let container = document.getElementById("savedCities");
    if (!container) {
        container = document.createElement("div");
        container.id = "savedCities";
        container.className = "saved-cities";
        mainPanel.insertBefore(container, heroRow);
    }

    const cities = getSavedCities();
    container.innerHTML = "";

    cities.forEach(city => {
        const pill = document.createElement("div");
        pill.className = "saved-city-pill";
        pill.innerHTML = `
            <span>${city}</span>
            <span class="remove-city" title="Remove">Ã—</span>
        `;

        pill.addEventListener("click", e => {
            if (e.target.classList.contains("remove-city")) {
                const updated = getSavedCities().filter(c => c !== city);
                localStorage.setItem("savedCities", JSON.stringify(updated));
                renderSavedCities();
                return;
            }
            cityInput.value = city;
            searchWeather();
        });

        container.appendChild(pill);
    });
}

// Sidebar Navigation Active State + Smooth Scroll
document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
        btn.classList.add("active");

        const section = btn.dataset.section;
        if (section === "home") {
            switchPage("home");
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (section === "forecast") {
            switchPage("forecast");
        } else if (section === "locations") {
            switchPage("locations");
        } else if (section === "analytics") {
            switchPage("analytics");
        } else if (section === "calendar") {
            switchPage("calendar");
        } else if (section === "settings") {
            switchPage("settings");
        }
    });
});

// Auto-load default city on startup
window.addEventListener("DOMContentLoaded", () => {
    const savedUnit = localStorage.getItem("preferredUnit");
    if (savedUnit === "F") {
        currentUnit = "F";
        unitToggle.textContent = "Â°F / Â°C";
    }
    const fx = document.getElementById("weatherEffects");
    if (fx && localStorage.getItem("weatherEffectsEnabled") === "false") {
        fx.style.display = "none";
    }
    renderSavedCities();
    const saved = getSavedCities();
    const defaultCity = localStorage.getItem("defaultCity");
    cityInput.value = defaultCity || localStorage.getItem("lastCity") || saved[0] || "Colombo";
    searchWeather();
});
// ======================================
// 16. CITY SEARCH AUTOCOMPLETE
// ======================================

const citySuggestions = document.getElementById("citySuggestions");
let suggestTimer = null;

async function fetchCitySuggestions(query) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
        );
        if (!res.ok) return;

        const cities = await res.json();
        citySuggestions.innerHTML = "";

        if (!cities.length) {
            citySuggestions.classList.add("hidden");
            return;
        }

        cities.forEach(city => {
            const li = document.createElement("li");
            li.className = "suggestion-item";

            const locationMeta = [city.state, city.country].filter(Boolean).join(", ");
            li.innerHTML = `
                <span class="suggestion-name">${city.name}</span>
                <span class="suggestion-meta">${locationMeta}</span>
            `;

            li.addEventListener("click", () => {
                cityInput.value = `${city.name}, ${city.country}`;
                citySuggestions.classList.add("hidden");
                fetchWeatherByCoords(city.lat, city.lon);
            });

            citySuggestions.appendChild(li);
        });

        citySuggestions.classList.remove("hidden");
    } catch {
        citySuggestions.classList.add("hidden");
    }
}

cityInput.addEventListener("input", () => {
    const query = cityInput.value.trim();
    clearTimeout(suggestTimer);

    if (query.length < 2) {
        citySuggestions.classList.add("hidden");
        return;
    }

    suggestTimer = setTimeout(() => {
        fetchCitySuggestions(query);
    }, 300);
});

// Close suggestions on Escape or clicking outside
document.addEventListener("click", e => {
    if (!e.target.closest(".search-wrapper")) {
        citySuggestions.classList.add("hidden");
    }
});

cityInput.addEventListener("keydown", e => {
    if (e.key === "Escape" || e.key === "Enter") {
        citySuggestions.classList.add("hidden");
    }
});
// ======================================
// 17. COUNTRY -> CITY SELECTOR
// ======================================

const countrySelect = document.getElementById("countrySelect");
const citySelect = document.getElementById("citySelect");

const fallbackCountries = {
    "Sri Lanka": ["Colombo", "Kandy", "Galle", "Negombo", "Jaffna", "Matara", "Nuwara Eliya"],
    "United States": ["New York", "Los Angeles", "Chicago", "Miami", "Seattle", "Austin"],
    "United Kingdom": ["London", "Manchester", "Birmingham", "Edinburgh", "Liverpool"],
    "India": ["Mumbai", "New Delhi", "Bengaluru", "Chennai", "Hyderabad", "Kolkata"],
    "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
    "Japan": ["Tokyo", "Osaka", "Kyoto", "Yokohama", "Sapporo"],
    "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah"],
    "New Zealand": ["Auckland", "Wellington", "Christchurch", "Hamilton", "Queenstown"]
};

let countryCitiesMap = { ...fallbackCountries };
let countryIsoMap = {
    "Sri Lanka": "LK",
    "United States": "US",
    "United Kingdom": "GB",
    "India": "IN",
    "Australia": "AU",
    "Japan": "JP",
    "United Arab Emirates": "AE",
    "New Zealand": "NZ"
};

function populateCountries() {
    if (!countrySelect) return;

    const previousValue = countrySelect.value;
    const names = Object.keys(countryCitiesMap).sort();
    countrySelect.innerHTML = `<option value="">Country</option>`;

    names.forEach(country => {
        const opt = document.createElement("option");
        opt.value = country;
        opt.textContent = country;
        countrySelect.appendChild(opt);
    });

    if (previousValue && countryCitiesMap[previousValue]) {
        countrySelect.value = previousValue;
    }
}

async function loadAllCountries() {
    populateCountries();

    try {
        const res = await fetch("https://countriesnow.space/api/v0.1/countries");
        if (!res.ok) return;

        const json = await res.json();
        if (!json.data || !Array.isArray(json.data)) return;

        const map = {};
        const isoMap = {};
        json.data.forEach(entry => {
            if (entry.country && Array.isArray(entry.cities) && entry.cities.length) {
                map[entry.country] = entry.cities;
                if (entry.iso2) {
                    isoMap[entry.country] = entry.iso2;
                }
            }
        });

        if (Object.keys(map).length > 0) {
            countryCitiesMap = map;
            countryIsoMap = { ...countryIsoMap, ...isoMap };
            populateCountries();
        }
    } catch {
        // Keep fallbackCountries if offline or API fails
    }
}

if (countrySelect && citySelect) {
    countrySelect.addEventListener("change", () => {
        const selectedCountry = countrySelect.value;
        citySelect.innerHTML = `<option value="">City</option>`;

        if (!selectedCountry || !countryCitiesMap[selectedCountry]) {
            citySelect.disabled = true;
            return;
        }

        const cities = [...new Set(countryCitiesMap[selectedCountry])].sort();
        cities.forEach(city => {
            const opt = document.createElement("option");
            opt.value = city;
            opt.textContent = city;
            citySelect.appendChild(opt);
        });

        citySelect.disabled = false;
    });

    citySelect.addEventListener("change", () => {
        const selectedCity = citySelect.value;
        const selectedCountry = countrySelect.value;
        if (!selectedCity) return;

        const iso = countryIsoMap[selectedCountry];
        cityInput.value = iso ? `${selectedCity},${iso}` : selectedCity;
        searchWeather();
    });

    loadAllCountries();
}
// ======================================
// 18. ADD CITY MODAL
// ======================================

const addCityModal = document.getElementById("addCityModal");
const modalCityInput = document.getElementById("modalCityInput");
const modalSuggestions = document.getElementById("modalSuggestions");
const modalError = document.getElementById("modalError");
const modalSaveBtn = document.getElementById("modalSaveBtn");
const modalCancelBtn = document.getElementById("modalCancelBtn");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalCard = addCityModal ? addCityModal.querySelector(".modal-card") : null;

let modalSuggestTimer = null;

function openAddCityModal() {
    addCityModal.classList.remove("hidden");
    addCityModal.setAttribute("aria-hidden", "false");
    modalCityInput.value = "";
    modalError.textContent = "";
    modalCityInput.classList.remove("input-error");
    modalSuggestions.classList.add("hidden");
    document.querySelectorAll(".city-chip").forEach(c => c.classList.remove("selected"));
    setTimeout(() => modalCityInput.focus(), 80);
}

function closeAddCityModal() {
    addCityModal.classList.add("hidden");
    addCityModal.setAttribute("aria-hidden", "true");
    modalSuggestions.classList.add("hidden");
}

function showModalError(text) {
    modalError.textContent = text;
    modalCityInput.classList.add("input-error");
    modalCard.classList.remove("shake");
    void modalCard.offsetWidth; // restart the animation
    modalCard.classList.add("shake");
}

function saveCityFromModal() {
    const cleanCity = modalCityInput.value.trim();

    if (!cleanCity) {
        showModalError("Please enter a city name.");
        return;
    }

    const cities = getSavedCities();

    if (cities.some(c => c.toLowerCase() === cleanCity.toLowerCase())) {
        showModalError(`"${cleanCity}" is already in your saved cities.`);
        return;
    }

    cities.push(cleanCity);
    localStorage.setItem("savedCities", JSON.stringify(cities));
    renderSavedCities();

    cityInput.value = cleanCity;
    closeAddCityModal();
    searchWeather();
}

async function fetchModalSuggestions(query) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`
        );
        if (!res.ok) return;

        const cities = await res.json();
        modalSuggestions.innerHTML = "";

        if (!cities.length) {
            modalSuggestions.classList.add("hidden");
            return;
        }

        cities.forEach(city => {
            const li = document.createElement("li");
            li.className = "modal-suggestion";

            const name = document.createElement("strong");
            name.textContent = city.name;

            const meta = document.createElement("small");
            meta.textContent = [city.state, city.country].filter(Boolean).join(", ");

            li.append(name, meta);

            li.addEventListener("click", () => {
                modalCityInput.value = city.name;
                modalSuggestions.classList.add("hidden");
                modalError.textContent = "";
                modalCityInput.classList.remove("input-error");
                modalCityInput.focus();
            });

            modalSuggestions.appendChild(li);
        });

        modalSuggestions.classList.remove("hidden");
    } catch {
        modalSuggestions.classList.add("hidden");
    }
}

if (addCityModal && addCityBtn) {
    addCityBtn.addEventListener("click", openAddCityModal);

    modalSaveBtn.addEventListener("click", saveCityFromModal);
    modalCancelBtn.addEventListener("click", closeAddCityModal);
    modalCloseBtn.addEventListener("click", closeAddCityModal);

    // Click outside the card closes the modal
    addCityModal.addEventListener("click", e => {
        if (e.target === addCityModal) {
            closeAddCityModal();
        }
    });

    // Typing: live suggestions + clear error
    modalCityInput.addEventListener("input", () => {
        modalError.textContent = "";
        modalCityInput.classList.remove("input-error");
        document.querySelectorAll(".city-chip").forEach(c => c.classList.remove("selected"));

        const query = modalCityInput.value.trim();
        clearTimeout(modalSuggestTimer);

        if (query.length < 2) {
            modalSuggestions.classList.add("hidden");
            return;
        }

        modalSuggestTimer = setTimeout(() => fetchModalSuggestions(query), 300);
    });

    // Enter = save, Escape = close
    modalCityInput.addEventListener("keydown", e => {
        if (e.key === "Enter") {
            e.preventDefault();
            modalSuggestions.classList.add("hidden");
            saveCityFromModal();
        }
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !addCityModal.classList.contains("hidden")) {
            closeAddCityModal();
        }
    });

    // Popular city chips
    document.querySelectorAll(".city-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            document.querySelectorAll(".city-chip").forEach(c => c.classList.remove("selected"));
            chip.classList.add("selected");
            modalCityInput.value = chip.textContent.trim();
            modalError.textContent = "";
            modalCityInput.classList.remove("input-error");
            modalSuggestions.classList.add("hidden");
        });
    });
}

// ======================================
// 19. DEDICATED 5-DAY FORECAST PAGE (SPA)
// ======================================

const forecastPage = document.getElementById("forecastPage");
let selectedForecastDate = null;

const locationsPage = document.getElementById("locationsPage");

const analyticsPage = document.getElementById("analyticsPage");
const calendarPage = document.getElementById("calendarPage");
const settingsPage = document.getElementById("settingsPage");

const PAGE_ANIMATIONS = [
    "anim-home",
    "anim-forecast",
    "anim-locations",
    "anim-analytics",
    "anim-calendar",
    "anim-settings"
];

function animatePageEnter(el, animClass) {
    if (!el || !animClass) return;
    el.classList.remove(...PAGE_ANIMATIONS);
    void el.offsetWidth; // Force reflow to replay animation
    el.classList.add(animClass);
}

function switchPage(section) {
    if (!weatherContent) return;

    weatherContent.classList.add("hidden");
    forecastPage?.classList.add("hidden");
    locationsPage?.classList.add("hidden");
    analyticsPage?.classList.add("hidden");
    calendarPage?.classList.add("hidden");
    settingsPage?.classList.add("hidden");

    let activeEl = null;
    let animClass = "anim-home";

    if (section === "forecast") {
        activeEl = forecastPage;
        animClass = "anim-forecast";
        forecastPage?.classList.remove("hidden");
        if (lastForecastData && lastWeatherData) {
            renderForecastPage(lastForecastData, lastWeatherData);
        }
    } else if (section === "locations") {
        activeEl = locationsPage;
        animClass = "anim-locations";
        locationsPage?.classList.remove("hidden");
        renderLocationsPage();
    } else if (section === "analytics") {
        activeEl = analyticsPage;
        animClass = "anim-analytics";
        analyticsPage?.classList.remove("hidden");
        if (lastForecastData && lastWeatherData) {
            renderAnalyticsPage(lastForecastData, lastWeatherData);
        }
    } else if (section === "calendar") {
        activeEl = calendarPage;
        animClass = "anim-calendar";
        calendarPage?.classList.remove("hidden");
        if (lastForecastData && lastWeatherData) {
            renderCalendarPage(lastForecastData, lastWeatherData);
        }
    } else if (section === "settings") {
        activeEl = settingsPage;
        animClass = "anim-settings";
        settingsPage?.classList.remove("hidden");
        renderSettingsPage();
    } else {
        if (lastWeatherData) {
            activeEl = weatherContent;
            animClass = "anim-home";
            weatherContent.classList.remove("hidden");
        }
    }

    animatePageEnter(activeEl, animClass);
}

function renderForecastPage(forecastData, weatherData) {
    const cityTitle = document.getElementById("forecastPageCity");
    const grid = document.getElementById("extendedForecastGrid");
    if (!grid) return;

    if (cityTitle && weatherData) {
        cityTitle.textContent = `${weatherData.name}, ${weatherData.sys.country} â€” 5-Day Forecast`;
    }

    const dailyGroups = {};

    forecastData.list.forEach(item => {
        const dateKey = item.dt_txt.split(" ")[0];
        if (!dailyGroups[dateKey]) {
            dailyGroups[dateKey] = {
                dateKey,
                dt: item.dt,
                min: item.main.temp_min,
                max: item.main.temp_max,
                pop: item.pop || 0,
                wind: item.wind.speed,
                icon: item.weather[0].icon,
                description: item.weather[0].description,
                items: [item]
            };
        } else {
            const g = dailyGroups[dateKey];
            g.min = Math.min(g.min, item.main.temp_min);
            g.max = Math.max(g.max, item.main.temp_max);
            g.pop = Math.max(g.pop, item.pop || 0);
            g.items.push(item);

            if (item.dt_txt.includes("12:00:00")) {
                g.icon = item.weather[0].icon;
                g.description = item.weather[0].description;
                g.wind = item.wind.speed;
            }
        }
    });

    const days = Object.values(dailyGroups).slice(0, 5);
    if (!selectedForecastDate || !dailyGroups[selectedForecastDate]) {
        selectedForecastDate = days[0]?.dateKey;
    }

    grid.innerHTML = "";
    const todayStr = new Date().toDateString();

    days.forEach((day, idx) => {
        const dateObj = new Date(day.dt * 1000);
        const isToday = dateObj.toDateString() === todayStr;
        const dayName = isToday ? "Today" : dateObj.toLocaleDateString("en-US", { weekday: "short" });
        const dateLabel = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric" });

        const card = document.createElement("div");
        card.className = `ext-day-card${day.dateKey === selectedForecastDate ? " active" : ""}`;
        card.style.animationDelay = `${idx * 0.06}s`;

        card.innerHTML = `
            <div class="ext-day-name">${dayName}</div>
            <div class="ext-day-date">${dateLabel}</div>
            <img src="https://openweathermap.org/img/wn/${day.icon}@2x.png" alt="${day.description}">
            <div class="ext-day-desc">${day.description}</div>
            <div class="ext-temps">
                <span>â†‘ ${Math.round(convertTemperature(day.max))}Â°</span>
                <span class="low">â†“ ${Math.round(convertTemperature(day.min))}Â°</span>
            </div>
            <div class="ext-stats">
                <span>ðŸ’§ ${Math.round(day.pop * 100)}%</span>
                <span>ðŸ’¨ ${day.wind} m/s</span>
            </div>
        `;

        card.addEventListener("click", () => {
            selectedForecastDate = day.dateKey;
            renderForecastPage(forecastData, weatherData);
        });

        grid.appendChild(card);
    });

    const activeDay = dailyGroups[selectedForecastDate];
    if (activeDay) {
        renderDayBreakdown(activeDay);
    }
}

function renderDayBreakdown(dayGroup) {
    const title = document.getElementById("breakdownTitle");
    const grid = document.getElementById("dayBreakdownGrid");
    if (!grid) return;

    const dateLabel = new Date(dayGroup.dt * 1000).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric"
    });

    if (title) {
        title.textContent = `Hourly Breakdown â€” ${dateLabel}`;
    }

    grid.innerHTML = "";

    dayGroup.items.forEach((item, idx) => {
        const time = new Date(item.dt * 1000).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        });

        const card = document.createElement("div");
        card.className = "breakdown-card";
        card.style.animationDelay = `${idx * 0.04}s`;

        card.innerHTML = `
            <div class="breakdown-time">${time}</div>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="${item.weather[0].description}">
            <div class="breakdown-temp">${formatTemperature(item.main.temp)}</div>
            <div class="breakdown-desc">${item.weather[0].description}</div>
            <div class="breakdown-meta">
                <span>ðŸ’§ ${Math.round((item.pop || 0) * 100)}%</span>
                <span>ðŸ’¨ ${item.wind.speed} m/s</span>
            </div>
        `;

        grid.appendChild(card);
    });
}
// ======================================
// 20. DEDICATED LOCATIONS PAGE (SPA)
// ======================================

const locationsAddBtn = document.getElementById("locationsAddBtn");

if (locationsAddBtn) {
    locationsAddBtn.addEventListener("click", openAddCityModal);
}

async function renderLocationsPage() {
    const grid = document.getElementById("locationsGrid");
    if (!grid) return;

    const cities = getSavedCities();
    grid.innerHTML = "";

    if (cities.length === 0) {
        grid.innerHTML = `
            <div class="locations-empty">
                <p>No saved cities yet. Add your favorite cities to monitor their weather!</p>
                <button type="button" class="pill-btn" onclick="openAddCityModal()">+ Add Your First City</button>
            </div>
        `;
        return;
    }

    grid.innerHTML = `<p style="color: var(--text-muted); font-weight: 600;">Loading saved locations...</p>`;

    const results = await Promise.all(
        cities.map(async city => {
            try {
                const res = await fetch(
                    `${CURRENT_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
                );
                if (!res.ok) return { city, error: true };
                return { city, data: await res.json() };
            } catch {
                return { city, error: true };
            }
        })
    );

    grid.innerHTML = "";

    results.forEach((item, idx) => {
        const card = document.createElement("div");
        card.className = "location-card";
        card.style.animationDelay = `${idx * 0.06}s`;

        if (item.error || !item.data) {
            card.innerHTML = `
                <button class="location-remove" title="Remove">Ã—</button>
                <div class="location-card-city">${item.city}</div>
                <p style="margin-top: 10px; font-size: 13px; color: var(--text-muted);">Unable to load weather data.</p>
            `;
        } else {
            const d = item.data;
            card.innerHTML = `
                <button class="location-remove" title="Remove">Ã—</button>
                <div class="location-card-top">
                    <div>
                        <div class="location-card-city">${d.name}</div>
                        <div class="location-card-country">${d.sys.country}</div>
                    </div>
                </div>
                <div class="location-card-main">
                    <div class="location-card-temp">${formatTemperature(d.main.temp)}</div>
                    <img src="https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png" alt="${d.weather[0].description}">
                </div>
                <div class="location-card-footer">
                    <span class="location-card-desc">${d.weather[0].description}</span>
                    <span>ðŸ’§ ${d.main.humidity}% Â· ðŸ’¨ ${d.wind.speed} m/s</span>
                </div>
            `;
        }

        card.addEventListener("click", e => {
            if (e.target.closest(".location-remove")) {
                const updated = getSavedCities().filter(c => c !== item.city);
                localStorage.setItem("savedCities", JSON.stringify(updated));
                renderSavedCities();
                renderLocationsPage();
                return;
            }

            cityInput.value = item.city;
            document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
            document.querySelector('.nav-item[data-section="home"]')?.classList.add("active");
            switchPage("home");
            searchWeather();
        });

        grid.appendChild(card);
    });
}
// ======================================
// 21. DEDICATED ANALYTICS PAGE (SPA)
// ======================================

function renderAnalyticsPage(forecastData, weatherData) {
    const title = document.getElementById("analyticsCityTitle");
    const kpiContainer = document.getElementById("analyticsKpis");
    const chartContainer = document.getElementById("analyticsTempChart");
    const barsContainer = document.getElementById("analyticsHumidityBars");
    if (!kpiContainer || !chartContainer || !barsContainer) return;

    if (title && weatherData) {
        title.textContent = `${weatherData.name}, ${weatherData.sys.country} â€” Analytics`;
    }

    const slots = forecastData.list.slice(0, 8);
    const temps = slots.map(s => convertTemperature(s.main.temp));
    const feels = slots.map(s => convertTemperature(s.main.feels_like));
    const humidities = slots.map(s => s.main.humidity);
    const winds = slots.map(s => s.wind.speed);
    const pops = slots.map(s => Math.round((s.pop || 0) * 100));

    const avgTemp = Math.round(temps.reduce((a, b) => a + b, 0) / temps.length);
    const maxWind = Math.max(...winds).toFixed(1);
    const avgHumidity = Math.round(humidities.reduce((a, b) => a + b, 0) / humidities.length);
    const maxRain = Math.max(...pops);

    kpiContainer.innerHTML = `
        <div class="kpi-card">
            <span class="kpi-label">24h Avg Temp</span>
            <div class="kpi-value">${avgTemp}Â°${currentUnit}</div>
            <span class="kpi-sub">Range: ${Math.round(Math.min(...temps))}Â° â€“ ${Math.round(Math.max(...temps))}Â°</span>
        </div>
        <div class="kpi-card" style="animation-delay: 0.05s">
            <span class="kpi-label">Peak Wind</span>
            <div class="kpi-value">${maxWind} m/s</div>
            <span class="kpi-sub">Current: ${weatherData.wind.speed} m/s</span>
        </div>
        <div class="kpi-card" style="animation-delay: 0.1s">
            <span class="kpi-label">Avg Humidity</span>
            <div class="kpi-value">${avgHumidity}%</div>
            <span class="kpi-sub">Current: ${weatherData.main.humidity}%</span>
        </div>
        <div class="kpi-card" style="animation-delay: 0.15s">
            <span class="kpi-label">Max Rain Risk</span>
            <div class="kpi-value">${maxRain}%</div>
            <span class="kpi-sub">Next 24 hours</span>
        </div>
    `;

    // Dual Line SVG Chart (Actual vs Feels Like)
    const width = 520;
    const height = 185;
    const padX = 28;
    const padTop = 28;
    const padBottom = 30;

    const allVals = [...temps, ...feels];
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const range = Math.max(maxV - minV, 1);

    const buildCoords = arr =>
        arr.map((val, i) => ({
            x: padX + (i / (arr.length - 1)) * (width - padX * 2),
            y: padTop + (1 - (val - minV) / range) * (height - padTop - padBottom),
            val: Math.round(val),
            label: new Date(slots[i].dt * 1000)
                .toLocaleTimeString("en-US", { hour: "numeric", hour12: true })
                .toLowerCase()
        }));

    const buildPath = coords => {
        let d = `M ${coords[0].x} ${coords[0].y}`;
        for (let i = 0; i < coords.length - 1; i++) {
            const p0 = coords[i];
            const p1 = coords[i + 1];
            const cp1x = p0.x + (p1.x - p0.x) * 0.45;
            const cp2x = p0.x + (p1.x - p0.x) * 0.55;
            d += ` C ${cp1x} ${p0.y}, ${cp2x} ${p1.y}, ${p1.x} ${p1.y}`;
        }
        return d;
    };

    const actualCoords = buildCoords(temps);
    const feelsCoords = buildCoords(feels);
    const actualPath = buildPath(actualCoords);
    const feelsPath = buildPath(feelsCoords);

    const labelsHtml = actualCoords
        .map(
            c => `
        <text x="${c.x}" y="${c.y - 10}" text-anchor="middle" fill="#2F6BFF" font-size="11" font-weight="700">${c.val}Â°</text>
        <circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#ffffff" stroke="#2F6BFF" stroke-width="2" />
        <text x="${c.x}" y="${height - 8}" text-anchor="middle" fill="#5E5A52" font-size="10.5" font-weight="600">${c.label}</text>
    `
        )
        .join("");

    chartContainer.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: auto; display: block;">
            <path d="${feelsPath}" fill="none" stroke="#1E1E1C" stroke-width="2" stroke-dasharray="5 4" opacity="0.65" />
            <path d="${actualPath}" fill="none" stroke="#2F6BFF" stroke-width="2.6" stroke-linecap="round" />
            ${labelsHtml}
        </svg>
    `;

    // Humidity & Wind Bars
    barsContainer.innerHTML = "";
    slots.forEach((slot, i) => {
        const time = new Date(slot.dt * 1000)
            .toLocaleTimeString("en-US", { hour: "numeric", hour12: true })
            .toLowerCase();

        const row = document.createElement("div");
        row.className = "metric-row";
        row.innerHTML = `
            <span class="metric-time">${time}</span>
            <div class="metric-track">
                <div class="metric-fill" style="width: ${slot.main.humidity}%; animation-delay: ${i * 0.05}s"></div>
            </div>
            <span class="metric-val">${slot.main.humidity}% Â· ${slot.wind.speed}m/s</span>
        `;
        barsContainer.appendChild(row);
    });
}
// ======================================
// 22. DEDICATED CALENDAR PAGE (SPA)
// ======================================

let selectedCalendarDate = null;

function renderCalendarPage(forecastData, weatherData) {
    const title = document.getElementById("calendarTitle");
    const badge = document.getElementById("calendarCityBadge");
    const grid = document.getElementById("calendarGrid");
    const detailCard = document.getElementById("calendarDayDetail");
    if (!grid || !detailCard) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();

    if (title) {
        title.textContent = now.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });
    }

    if (badge && weatherData) {
        badge.textContent = `${weatherData.name}, ${weatherData.sys.country}`;
    }

    // Map forecast by YYYY-MM-DD
    const dailyMap = {};
    forecastData.list.forEach(item => {
        const key = item.dt_txt.split(" ")[0];
        if (!dailyMap[key]) {
            dailyMap[key] = {
                dateKey: key,
                dt: item.dt,
                min: item.main.temp_min,
                max: item.main.temp_max,
                pop: item.pop || 0,
                wind: item.wind.speed,
                humidity: item.main.humidity,
                icon: item.weather[0].icon,
                description: item.weather[0].description
            };
        } else {
            const d = dailyMap[key];
            d.min = Math.min(d.min, item.main.temp_min);
            d.max = Math.max(d.max, item.main.temp_max);
            d.pop = Math.max(d.pop, item.pop || 0);
            if (item.dt_txt.includes("12:00:00")) {
                d.icon = item.weather[0].icon;
                d.description = item.weather[0].description;
            }
        }
    });

    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const todayKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    if (!selectedCalendarDate || !dailyMap[selectedCalendarDate]) {
        selectedCalendarDate = dailyMap[todayKey] ? todayKey : Object.keys(dailyMap)[0];
    }

    grid.innerHTML = "";

    for (let i = 0; i < firstDayOfMonth; i++) {
        const empty = document.createElement("div");
        empty.className = "cal-cell empty";
        grid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
        const weather = dailyMap[dateKey];

        const cell = document.createElement("div");
        cell.className = "cal-cell";
        if (dateKey === todayKey) cell.classList.add("is-today");
        if (weather) cell.classList.add("has-weather");
        if (dateKey === selectedCalendarDate) cell.classList.add("selected");

        cell.innerHTML = `
            <span class="cal-day-num">${day}</span>
            ${weather
                ? `<div class="cal-weather">
                        <img src="https://openweathermap.org/img/wn/${weather.icon}.png" alt="${weather.description}">
                        <span class="cal-temp">${Math.round(convertTemperature(weather.max))}Â°</span>
                       </div>`
                : ""
            }
        `;

        if (weather) {
            cell.addEventListener("click", () => {
                selectedCalendarDate = dateKey;
                renderCalendarPage(forecastData, weatherData);
            });
        }

        grid.appendChild(cell);
    }

    const active = dailyMap[selectedCalendarDate];
    if (active) {
        const label = new Date(active.dt * 1000).toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric"
        });
        detailCard.innerHTML = `
            <div class="cal-detail-left">
                <img src="https://openweathermap.org/img/wn/${active.icon}@2x.png" alt="${active.description}">
                <div>
                    <h3>${label}</h3>
                    <p>${active.description}</p>
                </div>
            </div>
            <div class="cal-detail-stats">
                <span>â†‘ ${Math.round(convertTemperature(active.max))}Â° / â†“ ${Math.round(convertTemperature(active.min))}Â°</span>
                <span>ðŸ’§ ${Math.round(active.pop * 100)}%</span>
                <span>ðŸ’¨ ${active.wind} m/s</span>
            </div>
        `;
    }
}

// ======================================
// 23. DEDICATED SETTINGS PAGE (SPA)
// ======================================

const setUnitC = document.getElementById("setUnitC");
const setUnitF = document.getElementById("setUnitF");
const defaultCityInput = document.getElementById("defaultCityInput");
const saveDefaultCityBtn = document.getElementById("saveDefaultCityBtn");
const effectsToggle = document.getElementById("effectsToggle");
const clearSavedCitiesBtn = document.getElementById("clearSavedCitiesBtn");
const settingsStatus = document.getElementById("settingsStatus");

function showSettingsStatus(msg) {
    if (!settingsStatus) return;
    settingsStatus.textContent = msg;
    setTimeout(() => {
        if (settingsStatus.textContent === msg) settingsStatus.textContent = "";
    }, 2800);
}

function renderSettingsPage() {
    if (setUnitC && setUnitF) {
        setUnitC.classList.toggle("active", currentUnit === "C");
        setUnitF.classList.toggle("active", currentUnit === "F");
    }

    if (defaultCityInput) {
        defaultCityInput.value = localStorage.getItem("defaultCity") || "Colombo";
    }

    if (effectsToggle) {
        const enabled = localStorage.getItem("weatherEffectsEnabled") !== "false";
        effectsToggle.checked = enabled;
        const fx = document.getElementById("weatherEffects");
        if (fx) fx.style.display = enabled ? "block" : "none";
    }

    const savedCountText = document.getElementById("savedCountText");
    if (savedCountText) {
        const count = getSavedCities().length;
        savedCountText.textContent = `You have ${count} saved ${count === 1 ? "city" : "cities"}.`;
    }
}

function applyUnitFromSettings(unit) {
    if (currentUnit === unit) return;
    localStorage.setItem("preferredUnit", unit);
    toggleTemperature();
    renderSettingsPage();
    showSettingsStatus(`Temperature unit set to Â°${unit}.`);
}

if (setUnitC && setUnitF) {
    setUnitC.addEventListener("click", () => applyUnitFromSettings("C"));
    setUnitF.addEventListener("click", () => applyUnitFromSettings("F"));
}

if (saveDefaultCityBtn && defaultCityInput) {
    saveDefaultCityBtn.addEventListener("click", () => {
        const city = defaultCityInput.value.trim();
        if (!city) return;
        localStorage.setItem("defaultCity", city);
        showSettingsStatus(`Default startup city saved as "${city}".`);
    });
}

if (effectsToggle) {
    effectsToggle.addEventListener("change", () => {
        const enabled = effectsToggle.checked;
        localStorage.setItem("weatherEffectsEnabled", String(enabled));
        const fx = document.getElementById("weatherEffects");
        if (fx) fx.style.display = enabled ? "block" : "none";
        showSettingsStatus(`Weather effects ${enabled ? "enabled" : "disabled"}.`);
    });
}

if (clearSavedCitiesBtn) {
    clearSavedCitiesBtn.addEventListener("click", () => {
        localStorage.removeItem("savedCities");
        renderSavedCities();
        renderSettingsPage();
        showSettingsStatus("All saved cities cleared.");
    });
}

// ======================================
// 24. BUTTON CLICK RIPPLE ANIMATION
// ======================================

document.addEventListener("click", e => {
    const btn = e.target.closest(
        ".pill-btn, #searchBtn, .gps-btn, .nav-item, .seg-btn, .modal-btn, .danger-btn, .city-chip, .add-city-card"
    );
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple-circle";
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;

    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
});

// ======================================
// 25. NATURAL CANVAS WEATHER PARTICLES
// ======================================

const weatherCanvas = document.getElementById("weatherCanvas");
const wCtx = weatherCanvas ? weatherCanvas.getContext("2d") : null;
let weatherAnimId = null;
let weatherParticles = [];
let currentParticleMode = "none";

function resizeWeatherCanvas() {
    if (!weatherCanvas) return;
    weatherCanvas.width = window.innerWidth;
    weatherCanvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeWeatherCanvas);
resizeWeatherCanvas();

function createParticles(mode) {
    const w = weatherCanvas.width;
    const h = weatherCanvas.height;
    const list = [];

    if (mode === "rain") {
        for (let i = 0; i < 85; i++) {
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                len: 14 + Math.random() * 18,
                speed: 9 + Math.random() * 7,
                drift: -1.8,
                alpha: 0.16 + Math.random() * 0.25,
                width: 1 + Math.random() * 0.8
            });
        }
    } else if (mode === "snow") {
        for (let i = 0; i < 65; i++) {
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 2 + Math.random() * 4.5,
                speed: 0.6 + Math.random() * 1.3,
                angle: Math.random() * Math.PI * 2,
                sway: 0.3 + Math.random() * 0.7,
                alpha: 0.35 + Math.random() * 0.5
            });
        }
    } else if (mode === "clear") {
        for (let i = 0; i < 24; i++) {
            list.push({
                x: Math.random() * w,
                y: Math.random() * h,
                r: 2 + Math.random() * 5,
                vx: (Math.random() - 0.5) * 0.3,
                vy: -0.15 - Math.random() * 0.3,
                alpha: 0.1 + Math.random() * 0.22
            });
        }
    } else if (mode === "clouds") {
        for (let i = 0; i < 8; i++) {
            list.push({
                x: Math.random() * w,
                y: Math.random() * (h * 0.65),
                rx: 140 + Math.random() * 160,
                ry: 45 + Math.random() * 45,
                speed: 0.18 + Math.random() * 0.25,
                alpha: 0.05 + Math.random() * 0.06
            });
        }
    }
    return list;
}

function drawWeatherFrame() {
    if (!wCtx || !weatherCanvas) return;
    const w = weatherCanvas.width;
    const h = weatherCanvas.height;
    wCtx.clearRect(0, 0, w, h);

    if (currentParticleMode === "rain") {
        wCtx.lineCap = "round";
        weatherParticles.forEach(p => {
            const grad = wCtx.createLinearGradient(p.x, p.y, p.x + p.drift, p.y + p.len);
            grad.addColorStop(0, "rgba(180, 215, 255, 0)");
            grad.addColorStop(1, `rgba(120, 175, 255, ${p.alpha})`);
            wCtx.strokeStyle = grad;
            wCtx.lineWidth = p.width;
            wCtx.beginPath();
            wCtx.moveTo(p.x, p.y);
            wCtx.lineTo(p.x + p.drift, p.y + p.len);
            wCtx.stroke();

            p.x += p.drift;
            p.y += p.speed;
            if (p.y > h) {
                p.y = -p.len;
                p.x = Math.random() * (w + 60);
            }
        });
    } else if (currentParticleMode === "snow") {
        weatherParticles.forEach(p => {
            const grad = wCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
            grad.addColorStop(0.5, `rgba(235, 245, 255, ${p.alpha * 0.5})`);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            wCtx.fillStyle = grad;
            wCtx.beginPath();
            wCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            wCtx.fill();

            p.angle += 0.02;
            p.y += p.speed;
            p.x += Math.sin(p.angle) * p.sway;
            if (p.y > h + p.r) {
                p.y = -p.r;
                p.x = Math.random() * w;
            }
        });
    } else if (currentParticleMode === "clear") {
        weatherParticles.forEach(p => {
            const grad = wCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2);
            grad.addColorStop(0, `rgba(255, 224, 130, ${p.alpha})`);
            grad.addColorStop(1, "rgba(255, 224, 130, 0)");
            wCtx.fillStyle = grad;
            wCtx.beginPath();
            wCtx.arc(p.x, p.y, p.r * 2, 0, Math.PI * 2);
            wCtx.fill();

            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -20) {
                p.y = h + 20;
                p.x = Math.random() * w;
            }
        });
    } else if (currentParticleMode === "clouds") {
        weatherParticles.forEach(p => {
            const grad = wCtx.createRadialGradient(p.x, p.y, 10, p.x, p.y, p.rx);
            grad.addColorStop(0, `rgba(255, 255, 255, ${p.alpha})`);
            grad.addColorStop(1, "rgba(255, 255, 255, 0)");
            wCtx.fillStyle = grad;
            wCtx.beginPath();
            wCtx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
            wCtx.fill();

            p.x += p.speed;
            if (p.x - p.rx > w) {
                p.x = -p.rx;
            }
        });
    }

    if (currentParticleMode !== "none") {
        weatherAnimId = requestAnimationFrame(drawWeatherFrame);
    }
}

function startWeatherParticles(mode) {
    if (weatherAnimId) {
        cancelAnimationFrame(weatherAnimId);
        weatherAnimId = null;
    }
    currentParticleMode = mode;
    if (!wCtx || !weatherCanvas) return;
    wCtx.clearRect(0, 0, weatherCanvas.width, weatherCanvas.height);

    if (mode === "none") return;
    weatherParticles = createParticles(mode);
    drawWeatherFrame();
}