const form = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const statusText = document.getElementById("status");
const locationBtn = document.getElementById("locationBtn");

const ui = {
    countryLabel: document.getElementById("countryLabel"),
    cityName: document.getElementById("cityName"),
    weatherIcon: document.getElementById("weatherIcon"),
    temperature: document.getElementById("temperature"),
    condition: document.getElementById("condition"),
    updated: document.getElementById("updated"),
    feelsLike: document.getElementById("feelsLike"),
    wind: document.getElementById("wind"),
    humidity: document.getElementById("humidity"),
    rainChance: document.getElementById("rainChance"),
    hourly: document.getElementById("hourly"),
    daily: document.getElementById("daily"),
    coordinates: document.getElementById("coordinates")
};

const weatherCodes = {
    0: ["Clear sky", "☀"],
    1: ["Mainly clear", "🌤"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁"],
    45: ["Fog", "🌫"],
    48: ["Rime fog", "🌫"],
    51: ["Light drizzle", "🌦"],
    53: ["Drizzle", "🌦"],
    55: ["Dense drizzle", "🌧"],
    56: ["Freezing drizzle", "🌧"],
    57: ["Freezing drizzle", "🌧"],
    61: ["Light rain", "🌧"],
    63: ["Rain", "🌧"],
    65: ["Heavy rain", "⛈"],
    66: ["Freezing rain", "🌧"],
    67: ["Freezing rain", "🌧"],
    71: ["Light snow", "🌨"],
    73: ["Snow", "🌨"],
    75: ["Heavy snow", "❄"],
    77: ["Snow grains", "❄"],
    80: ["Rain showers", "🌦"],
    81: ["Rain showers", "🌧"],
    82: ["Violent showers", "⛈"],
    85: ["Snow showers", "🌨"],
    86: ["Snow showers", "❄"],
    95: ["Thunderstorm", "⛈"],
    96: ["Thunderstorm hail", "⛈"],
    99: ["Thunderstorm hail", "⛈"]
};

const dayFormat = new Intl.DateTimeFormat("en", { weekday: "short" });
const hourFormat = new Intl.DateTimeFormat("en", { hour: "numeric", hour12: true });
const updateFormat = new Intl.DateTimeFormat("en", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
});

const searchAliases = {
    goa: {
        search: "Panaji",
        displayName: "Goa",
        preferredCountry: "India"
    }
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const query = cityInput.value.trim();

    if (!query) {
        showStatus("Type a city name first.");
        return;
    }

    await searchCity(query);
});

locationBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
        showStatus("Your browser does not support location lookup.");
        return;
    }

    showStatus("Asking your browser for location...");
    navigator.geolocation.getCurrentPosition(
        ({ coords }) => loadWeather({
            latitude: coords.latitude,
            longitude: coords.longitude,
            name: "Your Location",
            country: "Live coordinates"
        }),
        () => showStatus("Location permission was not allowed. Search any city instead."),
        { timeout: 10000 }
    );
});

async function searchCity(query) {
    try {
        const normalizedQuery = normalizeText(query);
        const alias = searchAliases[normalizedQuery];
        const searchQuery = alias ? alias.search : query;

        showStatus(`Searching for ${query}...`);
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=10&language=en&format=json`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Geocoding failed");
        }

        const data = await response.json();

        if (!data.results || !data.results.length) {
            showStatus(`No city found for "${query}". Try another spelling.`);
            return;
        }

        const place = chooseBestPlace(data.results, query, alias);
        await loadWeather({
            latitude: place.latitude,
            longitude: place.longitude,
            name: alias ? alias.displayName : place.name,
            country: [place.admin1, place.country].filter(Boolean).join(", ")
        });
    } catch (error) {
        showStatus("Could not fetch that city. Check internet connection and try again.");
    }
}

function chooseBestPlace(results, originalQuery, alias) {
    if (alias) {
        const countryMatch = results.find((place) => place.country === alias.preferredCountry);
        return countryMatch || results[0];
    }

    const normalizedQuery = normalizeText(originalQuery);
    const exactMatch = results.find((place) => normalizeText(place.name) === normalizedQuery);

    if (exactMatch) {
        return exactMatch;
    }

    const indiaMatch = results.find((place) => place.country === "India");

    if (indiaMatch) {
        return indiaMatch;
    }

    return results[0];
}

function normalizeText(value) {
    return value.trim().toLowerCase();
}

async function loadWeather(place) {
    try {
        showStatus(`Fetching sky details for ${place.name}...`);
        const params = new URLSearchParams({
            latitude: place.latitude,
            longitude: place.longitude,
            current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
            hourly: "temperature_2m,precipitation_probability,weather_code",
            daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
            timezone: "auto",
            forecast_days: "7"
        });
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);

        if (!response.ok) {
            throw new Error("Weather failed");
        }

        const weather = await response.json();
        renderWeather(place, weather);
        showStatus("Live weather loaded.");
    } catch (error) {
        showStatus("Weather service is taking a break. Please try again in a moment.");
    }
}

function renderWeather(place, weather) {
    const current = weather.current;
    const codeInfo = getCode(current.weather_code);
    const currentTime = new Date(current.time);
    const rainChance = weather.hourly.precipitation_probability[findNearestHourIndex(weather.hourly.time, current.time)] ?? 0;

    ui.countryLabel.textContent = place.country || "Current weather";
    ui.cityName.textContent = place.name;
    ui.weatherIcon.textContent = codeInfo[1];
    ui.temperature.textContent = `${Math.round(current.temperature_2m)}°`;
    ui.condition.textContent = codeInfo[0];
    ui.updated.textContent = `Updated ${updateFormat.format(currentTime)}`;
    ui.feelsLike.textContent = `${Math.round(current.apparent_temperature)}°`;
    ui.wind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    ui.humidity.textContent = `${current.relative_humidity_2m}%`;
    ui.rainChance.textContent = `${rainChance}%`;
    ui.coordinates.textContent = `${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)} · Open-Meteo live data`;

    renderHourly(weather.hourly, current.time);
    renderDaily(weather.daily);
    setMood(current.weather_code, current.is_day);
}

function renderHourly(hourly, currentTime) {
    const start = findNearestHourIndex(hourly.time, currentTime);
    const cards = hourly.time.slice(start, start + 6).map((time, index) => {
        const weatherIndex = start + index;
        const codeInfo = getCode(hourly.weather_code[weatherIndex]);

        return `
            <article class="forecast-card">
                <div class="time">${index === 0 ? "Now" : hourFormat.format(new Date(time))}</div>
                <div class="mini-icon">${codeInfo[1]}</div>
                <strong>${Math.round(hourly.temperature_2m[weatherIndex])}°</strong>
            </article>
        `;
    });

    ui.hourly.innerHTML = cards.join("");
}

function renderDaily(daily) {
    const rows = daily.time.map((date, index) => {
        const codeInfo = getCode(daily.weather_code[index]);

        return `
            <article class="daily-row">
                <span class="day">${index === 0 ? "Today" : dayFormat.format(new Date(date))}</span>
                <span class="mini-icon">${codeInfo[1]}</span>
                <span>${codeInfo[0]}</span>
                <span class="range">${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°</span>
            </article>
        `;
    });

    ui.daily.innerHTML = rows.join("");
}

function findNearestHourIndex(times, targetTime) {
    const target = new Date(targetTime).getTime();
    let bestIndex = 0;
    let bestDistance = Infinity;

    times.forEach((time, index) => {
        const distance = Math.abs(new Date(time).getTime() - target);
        if (distance < bestDistance) {
            bestDistance = distance;
            bestIndex = index;
        }
    });

    return bestIndex;
}

function getCode(code) {
    return weatherCodes[code] || ["Changing weather", "🌡"];
}

function setMood(code, isDay) {
    document.body.classList.remove("night", "rain", "snow");

    if (!isDay) {
        document.body.classList.add("night");
    }

    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code)) {
        document.body.classList.add("rain");
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        document.body.classList.add("snow");
    }
}

function showStatus(message) {
    statusText.textContent = message;
}

searchCity("Bengaluru");
