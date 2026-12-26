const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const todayCard = document.getElementById("today");
const daysRow = document.getElementById("days");

function dayName(dateStr) {
  return new Date(dateStr + "T12:00").toLocaleDateString("en-GB", { weekday: "long" });
}

function dayAndMonth(dateStr) {
  return new Date(dateStr + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

function showToday(w) {
  todayCard.innerHTML = `
    <div class="card-header d-flex justify-content-between">
      <span>${dayName(w.date)}</span>
      <span>${dayAndMonth(w.date)}</span>
    </div>
    <div class="card-body">
      <h5>${w.city}, ${w.country}</h5>
      <div class="d-flex justify-content-between align-items-center">
        <span class="fw-bold">${w.temp}°C</span>
        <img src="${w.icon}" alt="${w.text}" width="64" height="64">
      </div>
      <p class="fg-primary mt-3 fw-medium">${w.text}</p>
      <div class="d-flex gap-3 fs-xs">
        <span><i class="bi bi-droplet"></i> ${w.humidity}%</span>
        <span><i class="bi bi-wind"></i> ${w.wind}km/h</span>
        <span><i class="bi bi-compass"></i> ${w.windDir}</span>
       
      </div>
    </div>
  `;
}

function showDays(w) {
  let html = "";

  for (let i = 0; i < w.days.length; i++) {
    const d = w.days[i];

    html += `
      <div class="col">
        <div class="card bg-black text-center h-100">
          <div class="card-header">${dayName(d.date)}</div>
          <div class="card-body">
            <img src="${d.icon}" alt="${d.text}" width="48" height="48">
            <h4 class="mt-2">${d.max}°C</h4>
            <p class="fg-secondary">${d.min}°</p>
            <p class="fg-primary fw-medium">${d.text}</p>
          </div>
        </div>
      </div>
    `;
  }

  daysRow.innerHTML = html;
}

function showMessage(text) {
  todayCard.innerHTML = `<div class="card-body text-center">${text}</div>`;
  daysRow.innerHTML = "";
}

const API_KEY = "cfe068b6c37d421180a74239260312";
const BASE = "https://api.weatherapi.com/v1";

async function getWeather(city) {
  const url = `${BASE}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&days=4&aqi=no&alerts=no`;

  const res = await fetch(url);
  const data = await res.json();

  if (data.error) {
    throw new Error(data.error.message);
  }

  const today = data.forecast.forecastday[0];

  const w = {
    city: data.location.name,
    country: data.location.country,
    date: today.date,
    temp: data.current.temp_c,
    text: data.current.condition.text,
    icon: "https:" + data.current.condition.icon,
    humidity: data.current.humidity,
    wind: data.current.wind_kph,
    windDir: data.current.wind_dir,
    rain: today.day.daily_chance_of_rain,
    days: []
  };

  for (let i = 1; i < data.forecast.forecastday.length; i++) {
    const d = data.forecast.forecastday[i];

    w.days.push({
      date: d.date,
      max: d.day.maxtemp_c,
      min: d.day.mintemp_c,
      text: d.day.condition.text,
      icon: "https:" + d.day.condition.icon
    });
  }

  return w;
}

async function getCityWeather(city) {
  if (API_KEY === "YOUR_API_KEY") {
    showMessage("Put your API key at the top of the API part");
    return;
  }

  showMessage("Loading...");

  try {
    const w = await getWeather(city);
    showToday(w);
    showDays(w);
  } catch (err) {
    if (err.message === "Failed to fetch") {
      showMessage("Could not reach the weather service. Check your internet.");
    } else {
      showMessage(err.message);
    }
  }
}

function doSearch() {
  const name = searchInput.value.trim();
  if (name === "") return;
  getCityWeather(name);
}

searchBtn.addEventListener("click", doSearch);

searchInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") doSearch();
});

getCityWeather("auto:ip");


