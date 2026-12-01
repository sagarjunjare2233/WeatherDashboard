
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const locationBtn = document.getElementById("locationBtn");

locationBtn.addEventListener("click", () => {
    if (navigator.geolocation) {
        locationBtn.innerText = "Getting Location...";

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                getCityCoordinates("", {
                latitude: lat,
                longitude: lon
});

                locationBtn.innerText = "📍 Use My Location";
            },
            () => {
                alert("Unable to get your location. Please allow location access.");
                locationBtn.innerText = "📍 Use My Location";
            }
        );
    } else {
        alert("Geolocation is not supported by your browser.");
    }
});


async function getCityCoordinates(city, coordinates = null) {
    try {
        weatherResult.textContent = "Loading weather data...";

        // Get City Coordinates
        let latitude, longitude, cityName, countryName;

if (coordinates) {
    latitude = coordinates.latitude;
    longitude = coordinates.longitude;

    const reverseUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`;

    const reverseResponse = await fetch(reverseUrl);

    if (reverseResponse.ok) {
        const locationData = await reverseResponse.json();

        cityName = locationData.locality || locationData.city || "Your Current Location";
        countryName = locationData.countryName || "";
    } else {
        cityName = "Your Current Location";
        countryName = "";
    }
}
else {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Geocoding API failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        weatherResult.textContent = "City not found!";
        return;
    }

    const place = data.results[0];

    latitude = place.latitude;
    longitude = place.longitude;
    cityName = place.name;
    countryName = place.country;
}

        // Get Current Weather
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Weather API failed");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;
        const weatherCode = current.weather_code;

        let condition = "";

        if (weatherCode === 0) {
            condition = "Clear Sky ☀️";
        } else if (weatherCode <= 3) {
            condition = "Partly Cloudy ⛅";
        } else if (weatherCode <= 48) {
            condition = "Foggy 🌫️";
        } else if (weatherCode <= 67) {
            condition = "Rainy 🌧️";
        } else if (weatherCode <= 77) {
            condition = "Snowy ❄️";
        } else if (weatherCode <= 82) {
            condition = "Rain Showers 🌦️";
        } else {
            condition = "Thunderstorm ⛈️";
        }

        // Display Current Weather
        weatherResult.innerHTML = `
    <div class="current-weather">
        <h2>${cityName}${countryName ? ", " + countryName : ""}</h2>

        <div class="current-temp">
            <h1>${current.temperature_2m}°C</h1>
            <h3>${condition}</h3>
        </div>

        <div class="current-details">
            <div class="weather-info">
                <p>🌡️ Feels Like</p>
                <h3>${current.apparent_temperature}°C</h3>
            </div>

            <div class="weather-info">
                <p>💧 Humidity</p>
                <h3>${current.relative_humidity_2m}%</h3>
            </div>

            <div class="weather-info">
                <p>💨 Wind Speed</p>
                <h3>${current.wind_speed_10m} km/h</h3>
            </div>
        </div>
    </div>
`;

        // Get 7-Day Forecast
        const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=7`;

        const forecastResponse = await fetch(forecastUrl);

        if (!forecastResponse.ok) {
            throw new Error("Forecast API failed");
        }

        const forecastData = await forecastResponse.json();

        
const daily = forecastData.daily;

let forecastHTML = `
    <h2>7-Day Weather Forecast</h2>
    <div class="forecast-container">
`;

for (let i = 0; i < daily.time.length; i++) {

    const code = daily.weather_code[i];

    let condition = "";

    if (code === 0) {
        condition = "☀️ Clear Sky";
    } else if (code <= 3) {
        condition = "⛅ Partly Cloudy";
    } else if (code <= 48) {
        condition = "🌫️ Foggy";
    } else if (code <= 67) {
        condition = "🌧️ Rainy";
    } else if (code <= 77) {
        condition = "❄️ Snowy";
    } else if (code <= 82) {
        condition = "🌦️ Rain Showers";
    } else {
        condition = "⛈️ Thunderstorm";
    }

    forecastHTML += `
        <div class="forecast-card">
            <h3>${daily.time[i]}</h3>
            <p>${condition}</p>
            <p>🌡️ Max: ${daily.temperature_2m_max[i]}°C</p>
            <p>❄️ Min: ${daily.temperature_2m_min[i]}°C</p>
            <p>🌧️ Rain: ${daily.precipitation_probability_max[i]}%</p>
        </div>
    `;
}

forecastHTML += `</div>`;

weatherResult.innerHTML += forecastHTML;


    } catch (error) {
        weatherResult.textContent = "Something went wrong. Please try again!";
        console.error(error);
    }
}


// Search Button
searchBtn.addEventListener("click", function() {
    const city = cityInput.value.trim();

    if (city === "") {
        weatherResult.textContent = "Please enter a city name!";
        return;
    }

    getCityCoordinates(city);
});

// Enter Key Support
cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        searchBtn.click();
    }
});
