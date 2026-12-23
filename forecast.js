const API_KEY = "9b6cdb6dd37ad8ae70f3fa6547b5ceaf";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

let currentUnit = "C";
let lastForecastData = null;
let selectedForecastDate = null;

const cityInput = document.getElementById("forecastCityInput");
const searchBtn = document.getElementById("forecastSearchBtn");
const unitToggle = document.getElementById("forecastUnitToggle");
const message = document.getElementById("forecastMessage");

function convertTemperature(celsius) {
    return currentUnit === "F" ? (celsius * 9) / 5 + 32 : celsius;
}

function formatTemperature(celsius) {
    return `${Math.round(convertTemperature(celsius))}°${currentUnit}`;
}

async function loadForecast(city) {
    if (!city) return;
    message.textContent = "";

    try {
        const res = await fetch(
            `${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );
        if (!res.ok) throw new Error("City not found! Please try another city.");

        const data = await res.json();
        lastForecastData = data;
        localStorage.setItem("lastCity", data.city.name);
        selectedForecastDate = null;

        renderForecastPage(data);
    } catch (err) {
        message.textContent = err.message;
    }
}

function renderForecastPage(data) {
    const cityTitle = document.getElementById("forecastPageCity");
    const grid = document.getElementById("extendedForecastGrid");

    if (cityTitle) {
        cityTitle.textContent = `${data.city.name}, ${data.city.country} — 5-Day Forecast`;
    }

    const dailyGroups = {};

    data.list.forEach(item => {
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
                <span>↑ ${Math.round(convertTemperature(day.max))}°</span>
                <span class="low">↓ ${Math.round(convertTemperature(day.min))}°</span>
            </div>
            <div class="ext-stats">
                <span>💧 ${Math.round(day.pop * 100)}%</span>
                <span>💨 ${day.wind} m/s</span>
            </div>
        `;

        card.addEventListener("click", () => {
            selectedForecastDate = day.dateKey;
            renderForecastPage(data);
        });

        grid.appendChild(card);
    });

    const activeDay = dailyGroups[selectedForecastDate];
    if (activeDay) renderDayBreakdown(activeDay);
}

function renderDayBreakdown(dayGroup) {
    const title = document.getElementById("breakdownTitle");
    const grid = document.getElementById("dayBreakdownGrid");

    const dateLabel = new Date(dayGroup.dt * 1000).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric"
    });

    title.textContent = `Hourly Breakdown — ${dateLabel}`;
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
                <span>💧 ${Math.round((item.pop || 0) * 100)}%</span>
                <span>💨 ${item.wind.speed} m/s</span>
            </div>
        `;

        grid.appendChild(card);
    });
}

searchBtn.addEventListener("click", () => loadForecast(cityInput.value.trim()));
cityInput.addEventListener("keydown", e => {
    if (e.key === "Enter") loadForecast(cityInput.value.trim());
});

unitToggle.addEventListener("click", () => {
    currentUnit = currentUnit === "C" ? "F" : "C";
    unitToggle.textContent = currentUnit === "C" ? "°C / °F" : "°F / °C";
    if (lastForecastData) renderForecastPage(lastForecastData);
});

window.addEventListener("DOMContentLoaded", () => {
    const initialCity = localStorage.getItem("lastCity") || "Colombo";
    cityInput.value = initialCity;
    loadForecast(initialCity);
});
