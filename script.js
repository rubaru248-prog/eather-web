const ddlUnits = document.querySelector("#ddlUnits");
const txtSearch = document.querySelector("#txtSearch");
const btnSearch = document.querySelector("#btnSearch");
const dvCityCountry = document.querySelector("#dvCityCountry");
const dvCurrDate = document.querySelector("#dvCurrDate");
const dvCurrTemp = document.querySelector("#dvCurrTemp");
const pFeelsLike = document.querySelector("#pFeelsLike");
const pHumidity = document.querySelector("#pHumidity");
const pWind = document.querySelector("#pWind");
const pPrecipitation = document.querySelector("#pPrecipitation");

let cityName, countryName, weatherData;


/* =========================
   GEO DATA
========================= */
async function getGeoData() {

  let search = txtSearch.value.trim();

  if (!search) {
    console.log("Empty search");
    return;
  }

  const url = `https://nominatim.openstreetmap.org/search?q=${search}&format=jsonv2&addressdetails=1`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    const result = await response.json();

    if (!result.length) {
      console.log("No results found");
      return;
    }

    let lat = result[0].lat;
    let lon = result[0].lon;

    loadLocationData(result);
    getWeatherData(lat, lon);

  } catch (error) {
    console.error(error.message);
  }
}


/* =========================
   LOCATION
========================= */
function loadLocationData(locationData) {

  let location = locationData[0].address;

  cityName = location.city || location.town || location.village || "Unknown";
  countryName = location.country_code.toUpperCase();

  let dateOptions = {
    year: "numeric",
    month: "short",
    day: "numeric",
    weekday: "long",
  };

  let currDate = new Intl.DateTimeFormat("en-US", dateOptions).format(new Date());

  dvCityCountry.textContent = `${cityName}, ${countryName}`;
  dvCurrDate.textContent = currDate;
  document.title = `🌤️ ${cityName} Weather`;
}


/* =========================
   WEATHER API
========================= */
async function getWeatherData(lat, lon) {

  let tempUnit = "celsius";
  let windUnit = "kmh";
  let precipUnit = "mm";

  if (ddlUnits.value === "F") {
    tempUnit = "fahrenheit";
    windUnit = "mph";
    precipUnit = "inch";
  }

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m&wind_speed_unit=${windUnit}&temperature_unit=${tempUnit}&precipitation_unit=${precipUnit}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    weatherData = await response.json();

    loadCurrentWeather();
    loadDailyForecast();

  } catch (error) {
    console.error(error.message);
  }
}


/* =========================
   CURRENT WEATHER
========================= */
function loadCurrentWeather() {

  dvCurrTemp.textContent = Math.round(weatherData.current.temperature_2m);
  pFeelsLike.textContent = Math.round(weatherData.current.apparent_temperature);
  pHumidity.textContent = weatherData.current.relative_humidity_2m;

  pWind.textContent =
    `${weatherData.current.wind_speed_10m} ` +
    weatherData.current_units.wind_speed_10m.replace("mp/h", "mph");

  pPrecipitation.textContent =
    `${weatherData.current.precipitation} ` +
    weatherData.current_units.precipitation.replace("inch", "in");
}


/* =========================
   FORECAST
========================= */
function loadDailyForecast() {

  let daily = weatherData.daily;

  for (let i = 0; i < 7; i++) {

    let date = new Date(daily.time[i]);

    let dayOfWeek = new Intl.DateTimeFormat("en-US", {
      weekday: "short"
    }).format(date);

    let dvForecastDay = document.querySelector(`#dvForecastDay${i + 1}`);

    if (!dvForecastDay) continue;

    let weatherCodeName = getWeatherCodeName(daily.weather_code[i]);

    let dailyHigh = Math.round(daily.temperature_2m_max[i]) + "°";
    let dailyLow = Math.round(daily.temperature_2m_min[i]) + "°";

    dvForecastDay.innerHTML = "";

    addDailyElement("p", "daily__day-title", dayOfWeek, "", dvForecastDay, "afterbegin");
    addDailyElement("img", "daily__day-icon", "", weatherCodeName, dvForecastDay, "beforeend");
    addDailyElement("div", "daily__day-temps", "", "", dvForecastDay, "beforeend");

    let dvDailyTemps = document.querySelector(`#dvForecastDay${i + 1} .daily__day-temps`);

    addDailyElement("p", "daily__day-high", dailyHigh, "", dvDailyTemps, "afterbegin");
    addDailyElement("p", "daily__day-low", dailyLow, "", dvDailyTemps, "beforeend");
  }
}


/* =========================
   CREATE ELEMENTS
========================= */
function addDailyElement(tag, className, content, weatherCodeName, parentElement, position) {

  const newElement = document.createElement(tag);
  newElement.setAttribute("class", className);

  if (content !== "") {
    newElement.textContent = content;
  }

  if (tag === "img") {
    newElement.setAttribute("src", `assets/images/icon-${weatherCodeName}.webp`);
    newElement.setAttribute("alt", weatherCodeName);
    newElement.setAttribute("width", "320");
    newElement.setAttribute("height", "320");
  }

  parentElement.insertAdjacentElement(position, newElement);
}


/* =========================
   WEATHER CODE MAP
========================= */
function getWeatherCodeName(code) {

  const weatherCodes = {
    0: "sunny",
    1: "partly-cloudy",
    2: "partly-cloudy",
    3: "overcast",
    45: "fog",
    48: "fog",
    51: "drizzle",
    53: "drizzle",
    55: "drizzle",
    61: "rain",
    63: "rain",
    65: "rain",
    71: "snow",
    80: "rain",
    95: "storm",
    99: "storm",
  };

  return weatherCodes[code] || "sunny";
}


/* =========================
   EVENTS
========================= */
btnSearch.addEventListener("click", () => {
  animateButton();
  getGeoData();
});

ddlUnits.addEventListener("change", getGeoData);

txtSearch.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    animateButton();
    getGeoData();
  }
});

function animateButton() {
  btnSearch.classList.add("clicked");
  setTimeout(() => btnSearch.classList.remove("clicked"), 200);
}


/* =========================
   START
========================= */
getGeoData();
const hourHand = document.querySelector("#hourHand");
const minuteHand = document.querySelector("#minuteHand");
const secondHand = document.querySelector("#secondHand");
const digitalTime = document.querySelector("#digitalTime");

function updateClock() {
  const now = new Date();

  let sec = now.getSeconds();
  let min = now.getMinutes();
  let hr = now.getHours();

  // 🔥 analog clock
  secondHand.style.transform = `translate(-50%, -100%) rotate(${sec * 6}deg)`;
  minuteHand.style.transform = `translate(-50%, -100%) rotate(${min * 6 + sec * 0.1}deg)`;
  hourHand.style.transform = `translate(-50%, -100%) rotate(${hr * 30 + min * 0.5}deg)`;

  // 🔥 digital clock
  let formattedTime =
    `${String(hr).padStart(2, "0")}:${String(min).padStart(2, "0")}`;

  digitalTime.textContent = formattedTime;
}

updateClock();
setInterval(updateClock, 1000);