
// ======================================
// 1. API CONFIGURATION
// ======================================

const API_KEY = "9b6cdb6dd37ad8ae70f3fa6547b5ceaf";

const CURRENT_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL =
    "https://api.openweathermap.org/data/2.5/forecast";


// ======================================
// 2. HTML ELEMENTS
// ======================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const loading = document.getElementById("loading");
const message = document.getElementById("message");

const weatherContent =
    document.getElementById("weatherContent");


// ======================================
// 3. EVENT LISTENERS
// ======================================

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        searchWeather();
    }

});


// ======================================
// 4. SEARCH WEATHER FUNCTION
// ======================================

async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {

        message.textContent =
            "Please enter a city name!";

        weatherContent.classList.add("hidden");

        return;
    }

    if (API_KEY === "YOUR_NEW_API_KEY") {

        message.textContent =
            "Please configure your API key.";

        return;
    }

    // Show loading
loading.classList.remove("hidden");
loading.style.display = "block";

weatherContent.classList.add("hidden");

message.textContent = "";

searchBtn.disabled = true;

    try {

        // Fetch current weather and forecast
        const [weatherResponse, forecastResponse] =
            await Promise.all([

                fetch(
                    `${CURRENT_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
                ),

                fetch(
                    `${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
                )

            ]);

        // Handle API errors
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

        if (!forecastResponse.ok) {

            throw new Error(
                "Unable to load weather forecast."
            );
        }

        // Convert JSON data
        const weatherData = await weatherResponse.json();

        const forecastData = await forecastResponse.json();

        // Display data
        displayWeather(weatherData);

displayHourlyForecast(forecastData);

displayForecast(forecastData);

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
// 5. WEATHER ICON FUNCTION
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
// 6. DISPLAY CURRENT WEATHER
// ======================================

function displayWeather(data) {

    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-US", {

            weekday: "long",

            year: "numeric",

            month: "long",

            day: "numeric"

        });

    // Temperature
    document.getElementById("temperature").textContent =
        `${Math.round(data.main.temp)}°C`;

    // Weather Icon
    const iconCode = data.weather[0].icon;

document.getElementById("weatherIcon").innerHTML = `
    <img
        src="https://openweathermap.org/img/wn/${iconCode}@2x.png"
        alt="${data.weather[0].description}"
    >
`;

    // Weather Description
    document.getElementById("description").textContent =
        data.weather[0].description;

    // Humidity
    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    // Wind Speed
    document.getElementById("wind").textContent =
        `${data.wind.speed} m/s`;

    // Atmospheric Pressure
    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;
    
// Feels Like Temperature
document.getElementById("feelsLike").textContent =
    `${Math.round(data.main.feels_like)}°C`;

// Convert Unix timestamp into local time
function formatTime(timestamp, timezone) {

    const date = new Date((timestamp + timezone) * 1000);

    return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC"
    });
}

// Sunrise
document.getElementById("sunrise").textContent =
    formatTime(data.sys.sunrise, data.timezone);

// Sunset
document.getElementById("sunset").textContent =
    formatTime(data.sys.sunset, data.timezone);

// Visibility (meters to kilometers)
document.getElementById("visibility").textContent =
    `${(data.visibility / 1000).toFixed(1)} km`;

}

function displayHourlyForecast(data) {

    const container = document.getElementById("hourlyForecast");

    container.innerHTML = "";

    // Display next 8 forecast periods (24 hours)
    const hourlyData = data.list.slice(0, 8);

    hourlyData.forEach(item => {

        const time = new Date(item.dt * 1000);

        const timeText = time.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        });

        const iconCode = item.weather[0].icon;

        const temperature = Math.round(item.main.temp);

        const card = document.createElement("div");

        card.className = "hourly-card";

        card.innerHTML = `
            <p>${timeText}</p>

            <img
                src="https://openweathermap.org/img/wn/${iconCode}@2x.png"
                alt="${item.weather[0].description}"
            >

            <h3>${temperature}°C</h3>

            <p>${item.weather[0].description}</p>
        `;

        container.appendChild(card);

    });
}


// ======================================
// 7. DISPLAY 5-DAY FORECAST
// ======================================

function displayForecast(data) {

    const forecastContainer =
        document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    const dailyForecast = {};

    // Group forecast data by date
    data.list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecast[date]) {

            dailyForecast[date] = item;

        }

        // Select midday forecast
        const hour = item.dt_txt.split(" ")[1];

        if (hour === "12:00:00") {

            dailyForecast[date] = item;

        }

    });


    // Get five days
    const days = Object.values(dailyForecast).slice(0, 5);


    // Create forecast cards
    days.forEach(day => {

        const date = new Date(day.dt * 1000);

        const dayName = date.toLocaleDateString(
            "en-US",
            { weekday: "short" }
        );

        const icon = getWeatherIcon(
            day.weather[0].main,
            day.weather[0].icon
        );

        const temperature = Math.round(day.main.temp);


        // Create card
        const card = document.createElement("div");

        card.className = "forecast-card";


        const title = document.createElement("h3");

        title.textContent = dayName;


        const iconElement = document.createElement("span");

        iconElement.textContent = icon;


        const description = document.createElement("p");

        description.textContent =
            day.weather[0].description;


        const temp = document.createElement("p");

        temp.textContent = `${temperature}°C`;


        // Add elements to card
        card.append(
            title,
            iconElement,
            description,
            temp
        );


        // Add card to page
        forecastContainer.appendChild(card);

    });

}


