
// ======================================
// 1. API CONFIGURATION
// ======================================

// Add your NEW OpenWeatherMap API key here.
// Do not share your API key publicly.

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

    return `${Math.round(convertTemperature(celsius))}°${currentUnit}`;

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

        lastForecastData = forecastData;


        // Display weather information

        displayWeather(weatherData);

        displayHourlyForecast(forecastData);

        displayForecast(forecastData);

        displayWeatherAlerts(weatherData);

        displayWeatherEffects(weatherData);

        displayChanceOfRain(forecastData);


        // Show weather content
        weatherContent.classList.remove("hidden");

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

    if (condition === "Clear") return "☀️";

    if (condition === "Clouds") return "☁️";

    if (condition === "Rain") return "🌧️";

    if (condition === "Drizzle") return "🌦️";

    if (condition === "Thunderstorm") return "⛈️";

    if (condition === "Snow") return "❄️";

    if (condition === "Mist" || condition === "Fog") {
        return "🌫️";
    }

    return iconCode && iconCode.endsWith("n")
        ? "🌙"
        : "🌤️";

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

function displayHourlyForecast(data) {

    const container =
        document.getElementById("hourlyForecast");

    container.innerHTML = "";


    // Next 24 hours (8 periods)

    const hourlyData = data.list.slice(0, 8);


    hourlyData.forEach(item => {

        const time = new Date(item.dt * 1000);

        const timeText = time.toLocaleTimeString("en-US", {

            hour: "numeric",

            minute: "2-digit"

        });


        const iconCode = item.weather[0].icon;

        const temperature = formatTemperature(item.main.temp);


        // Create card

        const card = document.createElement("div");

        card.className = "hourly-card";


        const timeElement = document.createElement("p");

        timeElement.textContent = timeText;


        const icon = document.createElement("img");

        icon.src =
            `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

        icon.alt = item.weather[0].description;


        const temp = document.createElement("h3");

        temp.textContent = temperature;


        const description = document.createElement("p");

        description.textContent = item.weather[0].description;


        // Add elements

        card.append(
            timeElement,
            icon,
            temp,
            description
        );


        container.appendChild(card);

    });

}


// ======================================
// 11. DISPLAY 5-DAY FORECAST
// ======================================

function displayChanceOfRain(data) {
    const rainContainer = document.getElementById("chanceOfRain");
    if (!rainContainer) return;

    rainContainer.innerHTML = "";
    const slots = data.list.slice(0, 7);

    // Find peak rain probability
    let maxPop = 0;
    slots.forEach(item => {
        if ((item.pop || 0) > maxPop) {
            maxPop = item.pop || 0;
        }
    });

    slots.forEach(item => {
        const date = new Date(item.dt * 1000);
        const timeLabel = date
            .toLocaleTimeString("en-US", { hour: "2-digit", hour12: true })
            .toLowerCase();

        const popPercent = Math.round((item.pop || 0) * 100);
        // Keep a subtle visible bar even when 0% so the chart looks balanced
        const barWidth = Math.max(popPercent, 10);
        const isPeak = maxPop > 0 && (item.pop || 0) === maxPop;

        const row = document.createElement("div");
        row.className = "rain-row";
        row.innerHTML = `
            <span class="rain-time">${timeLabel}</span>
            <div class="rain-track" title="${popPercent}% chance of rain">
                <div class="rain-fill ${isPeak ? "peak" : ""}" style="width: ${barWidth}%"></div>
            </div>
        `;

        rainContainer.appendChild(row);
    });
}

function displayForecast(data) {
    const forecastContainer = document.getElementById("forecast");
    forecastContainer.innerHTML = "";

    const dailyMap = {};

    data.list.forEach(item => {
        const dateKey = item.dt_txt.split(" ")[0];
        if (!dailyMap[dateKey]) {
            dailyMap[dateKey] = {
                dt: item.dt,
                min: item.main.temp_min,
                max: item.main.temp_max,
                icon: item.weather[0].icon,
                description: item.weather[0].main
            };
        } else {
            dailyMap[dateKey].min = Math.min(dailyMap[dateKey].min, item.main.temp_min);
            dailyMap[dateKey].max = Math.max(dailyMap[dateKey].max, item.main.temp_max);
            if (item.dt_txt.includes("12:00:00")) {
                dailyMap[dateKey].icon = item.weather[0].icon;
                dailyMap[dateKey].description = item.weather[0].main;
            }
        }
    });

    const days = Object.values(dailyMap).slice(0, 3);

    days.forEach((day, index) => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
        const maxTemp = Math.round(convertTemperature(day.max));
        const minTemp = Math.round(convertTemperature(day.min));

        const card = document.createElement("div");
        card.className = "forecast-card";

        const tempPill = `
            <div class="forecast-temp-pill">
                <span>↑ ${maxTemp}°</span>
                <span>↓ ${minTemp}°</span>
            </div>
        `;

        const infoBlock = `
            <div class="forecast-info">
                <img src="https://openweathermap.org/img/wn/${day.icon}@2x.png" alt="${day.description}">
                <div>
                    <div class="forecast-day">${dayName}</div>
                    <div class="forecast-desc">${day.description}</div>
                </div>
            </div>
        `;

        // Alternate sides just like the design
        card.innerHTML = index % 2 === 0
            ? tempPill + infoBlock
            : infoBlock + tempPill;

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
        currentUnit === "C" ? "°C / °F" : "°F / °C";


    // Refresh weather information

    if (lastWeatherData && lastForecastData) {

        displayWeather(lastWeatherData);

        displayHourlyForecast(lastForecastData);

        displayForecast(lastForecastData);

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
        "weather-clouds"
    );

    const condition = data.weather[0].main;

    // Rain animation
    if (
        condition === "Rain" ||
        condition === "Drizzle" ||
        condition === "Thunderstorm"
    ) {
        document.body.classList.add("weather-rain");
    }

    // Snow animation
    else if (condition === "Snow") {
        document.body.classList.add("weather-snow");
    }

    // Sunny animation
    else if (condition === "Clear") {
        document.body.classList.add("weather-clear");
    }

    // Cloud animation
    else if (condition === "Clouds") {
        document.body.classList.add("weather-clouds");
    }

}




