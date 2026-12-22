<div align="center">

# ☁️ Weather Forecast Dashboard

### Real-Time Weather Monitoring & Forecast Application

A modern, interactive, and responsive weather dashboard that provides real-time weather conditions, multi-day forecasts, temperature analytics, and location-based weather information using the OpenWeatherMap API.

<p>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" />
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" />
  <img src="https://img.shields.io/badge/OpenWeatherMap-API-orange?style=for-the-badge" />
</p>

<p>
  <img src="https://img.shields.io/github/stars/dananjanadewmini801-alt/weather-app?style=flat-square&color=yellow" />
  <img src="https://img.shields.io/github/forks/dananjanadewmini801-alt/weather-app?style=flat-square&color=blue" />
  <img src="https://img.shields.io/github/issues/dananjanadewmini801-alt/weather-app?style=flat-square" />
  <img src="https://img.shields.io/github/license/dananjanadewmini801-alt/weather-app?style=flat-square" />
</p>

**Built with ❤️ by [Dananjana Dewmini](https://github.com/dananjanadewmini801-alt)**

</div>

---

## 📖 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Dashboard Interface](#-dashboard-interface)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [API Integration](#-api-integration)
- [How to Use](#-how-to-use)
- [Future Improvements](#-future-improvements)
- [Contributing](#-contributing)
- [Developer](#-developer)
- [License](#-license)

---

## 🌦️ Project Overview

The **Weather Forecast Dashboard** is a frontend web application designed to provide users with an intuitive and visually engaging way to monitor weather conditions worldwide.

The application integrates the OpenWeatherMap API to retrieve current weather information and forecast data. It transforms raw weather data into interactive charts, weather cards, and easy-to-understand visual indicators.

The dashboard is developed using pure HTML, CSS, and JavaScript without relying on external frontend frameworks.

### 🎯 Project Objectives

- Provide real-time weather information for cities worldwide.
- Create a modern and user-friendly dashboard interface.
- Visualize temperature trends using custom SVG charts.
- Integrate external REST APIs with asynchronous JavaScript.
- Implement browser-based geolocation services.
- Provide a fully responsive experience across multiple devices.
- Improve frontend development and data visualization skills.

---

## ✨ Key Features

### 🌍 Global Weather Search
- Search weather conditions for cities worldwide.
- Retrieve real-time temperature and weather descriptions.
- Display dynamic weather icons.
- Handle invalid city searches.

### 📍 Automatic Location Detection
- Detect the user's current geographical location.
- Retrieve location-based weather information.
- Integrate the Browser Geolocation API.

### ⭐ Saved Cities
- Add favorite cities to a personalized list.
- Switch between saved cities instantly.
- Persist saved locations using localStorage.

### 🌡️ Current Weather Highlights

Display detailed weather information including:

- Current Temperature
- Feels Like Temperature
- Humidity
- Wind Speed
- Atmospheric Pressure
- Visibility
- Sunrise and Sunset Times
- Weather Conditions

### 📈 Interactive Temperature Chart
- Custom SVG-based temperature visualization.
- Smooth Bézier curve rendering.
- Today and Week forecast views.
- Dynamic chart updates based on API data.

### 🌧️ Rain Probability Visualization
- Display precipitation probabilities.
- Visualize rainfall chances using horizontal progress bars.
- Highlight periods with higher rainfall probability.

### 📅 Multi-Day Weather Forecast
- Three-day forecast cards.
- Daily maximum and minimum temperatures.
- Dynamic weather condition indicators.
- Forecast data generated from the five-day API response.

### 🔔 Weather Alerts
- Dynamic weather condition notifications.
- Visual weather status indicators.

### 🔄 Temperature Unit Conversion
- Switch between Celsius (°C) and Fahrenheit (°F).
- Automatically update temperature cards and charts.

### 📱 Responsive Dashboard
- Desktop, tablet, and mobile compatibility.
- Responsive three-column dashboard layout.
- Modern CSS Grid and Flexbox implementation.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Semantic webpage structure |
| CSS3 | Styling, layouts and responsive design |
| JavaScript (ES6+) | Application logic and dynamic interactions |
| OpenWeatherMap API | Real-time weather and forecast data |
| SVG | Custom temperature chart visualization |
| Fetch API | Asynchronous HTTP requests |
| Geolocation API | Current location detection |
| LocalStorage | Persistent saved cities |

---

## 🖥️ Dashboard Interface

The dashboard is organized into three primary sections:

### Current Weather
Displays the selected city's current weather conditions, temperature, weather icon, and location information.

### Weather Analytics
Provides temperature trends, rainfall probability, and interactive weather visualizations.

### Weather Highlights
Displays additional weather metrics, upcoming forecasts, and saved cities.

---

## 📁 Project Structure

```text
weather-app/
│
├── index.html          # Main dashboard interface
├── style.css           # Responsive styling and layout
├── script.js           # API integration and application logic
├── README.md           # Project documentation
└── LICENSE             # Project license
```

---

## 🚀 Getting Started

Follow the instructions below to run the application locally.

### Prerequisites

- A modern web browser
- Git
- OpenWeatherMap API Key
- Visual Studio Code (Recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/dananjanadewmini801-alt/weather-app.git
```

### 2. Navigate to the Project Directory

```bash
cd weather-app
```

### 3. Get an API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/).
2. Create a free account.
3. Navigate to your API Keys section.
4. Generate and copy your API key.

### 4. Configure the API Key

Open `script.js` and replace the placeholder with your API key.

```javascript
const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY";
```

> **Security Note:** Do not commit private API keys to public repositories. For production deployments, use a secure backend proxy to protect API credentials.

### 5. Run the Application

**Option A – Open in Browser**

Open the `index.html` file in your preferred web browser.

**Option B – Using VS Code Live Server (Recommended)**

- Install the Live Server extension.
- Open the project in Visual Studio Code.
- Right-click on `index.html`.
- Select **Open with Live Server**.

The application will be available at:

```text
http://127.0.0.1:5500
```

---

## 🔌 API Integration

The application uses the OpenWeatherMap REST API to retrieve weather information.

### Current Weather API

```http
GET https://api.openweathermap.org/data/2.5/weather
```

### 5-Day Forecast API

```http
GET https://api.openweathermap.org/data/2.5/forecast
```

### Example API Request

```javascript
const response = await fetch(
  `https://api.openweathermap.org/data/2.5/weather?q=Colombo&appid=${API_KEY}&units=metric`
);

const data = await response.json();

console.log(data);
```

### Weather Data Retrieved

- City and Country
- Temperature
- Feels Like Temperature
- Humidity
- Atmospheric Pressure
- Wind Speed
- Visibility
- Weather Description
- Sunrise and Sunset
- Forecast Temperature
- Precipitation Probability

### API Documentation

[OpenWeatherMap API Documentation](https://openweathermap.org/api)

---

## 📸 How to Use

1. Launch the weather dashboard.
2. View the default weather information for Colombo.
3. Search for any city using the search bar.
4. Click the location icon to detect your current location.
5. Use **+ Add City** to save favorite locations.
6. Switch between saved cities.
7. Toggle between Celsius and Fahrenheit.
8. Switch between Today and Week forecast charts.
9. Explore weather highlights and rainfall probabilities.

---

## 🧠 Skills Demonstrated

- Frontend Web Development
- Responsive Web Design
- REST API Integration
- Asynchronous JavaScript
- DOM Manipulation
- CSS Grid and Flexbox
- SVG Data Visualization
- Browser Geolocation
- LocalStorage Management
- Git and GitHub
- UI/UX Design Principles

---

## 🔮 Future Improvements

- [ ] Interactive weather maps
- [ ] Extended seven-day forecast
- [ ] Air quality monitoring
- [ ] UV index visualization
- [ ] Severe weather notifications
- [ ] Dark and light mode
- [ ] Weather-based background animations
- [ ] User authentication
- [ ] Cloud-based favorite city storage
- [ ] Secure backend API integration
- [ ] Progressive Web App (PWA) support

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Commit your changes.

```bash
git commit -m "Add new feature"
```

4. Push your branch.

```bash
git push origin feature/your-feature
```

5. Open a Pull Request.

---

## 👩‍💻 Developer

<div align="center">

### Dananjana Dewmini

**Software Engineering Undergraduate | Full-Stack Developer**

BSc (Hons) Software Engineering  
BCI Campus, Sri Lanka

<p>
  <a href="https://github.com/dananjanadewmini801-alt">
    <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" />
  </a>
  <a href="https://dananjanadewminiportfolio-tau.vercel.app/">
    <img src="https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=vercel&logoColor=white" />
  </a>
</p>

</div>

---

## 📄 License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for more information.

---

## ⭐ Support

If you found this project useful, consider giving it a star on GitHub.

<div align="center">

**Made with ❤️ by Dananjana Dewmini**

*Building modern web experiences through software engineering.*

</div>