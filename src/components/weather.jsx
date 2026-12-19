import { useState } from "react";
import axios from "axios";

function Weather() {
  const [city, setCity] = useState("");
  const [searchedcity, setSearchedcity] = useState("");
  const [location, setLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    setError("");
    if (city.trim() === "") {
      alert("Please enter a city name");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.get(
        "https://geocoding-api.open-meteo.com/v1/search",
        {
          params: {
            name: city,
            count: 1,
            language: "en",
            format: "json",
          },
        },
      );

      console.log(response.data);

      if (response.data.results && response.data.results.length > 0) {
        const cityData = response.data.results[0];

        const weatherResponse = await axios.get(
          "https://api.open-meteo.com/v1/forecast",
          {
            params: {
              latitude: cityData.latitude,
              longitude: cityData.longitude,
              current:
                "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
            },
          },
        );

        console.log(weatherResponse.data);

        setWeather(weatherResponse.data.current);

        setLocation(cityData);
        setSearchedcity(cityData.name);
      } else {
        setError("City not found. Please enter a valid city name.");
        setWeather(null);
        setSearchedcity("");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function getWeatherDescription(code) {
    if (code === 0) return "Clear Sky ☀️";
    if (code === 1) return "Mainly Clear 🌤️";
    if (code === 2) return "Partly Cloudy ⛅";
    if (code === 3) return "Overcast ☁️";
    if ([45, 48].includes(code)) return "Fog 🌫️";
    if ([51, 53, 55].includes(code)) return "Drizzle 🌦️";
    if ([61, 63, 65].includes(code)) return "Rain 🌧️";
    if ([71, 73, 75].includes(code)) return "Snow ❄️";
    if ([95, 96, 99].includes(code)) return "Thunderstorm ⛈️";

    return "Unknown Weather";
  }

  return (
    <div className="container">
      <h1>Weather Report</h1>

      <div className="weather-box">
        <input
          type="text"
          placeholder="Enter city name"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setError("");
          }}
          onKeyDown={(e)=>{
            if(e.key=='Enter')
            {
                handleSearch()
            }
          }}
        />

        {error && <p className="error-message">{error}</p>}

        <button onClick={handleSearch} disabled={loading}>
          {loading ? "Fetching..." : "Get Report"}
        </button>
      </div>

      {weather && (
        <div className="weather-card">
          <h2>Weather Report for {searchedcity}</h2>

          <div className="temperature">{weather.temperature_2m}°C</div>
          <p className="description">
            {getWeatherDescription(weather.weather_code)}
          </p>

          <div className="weather-details">
            <div className="detail-box">
              <p>Feels Like</p>
              <h3>{weather.apparent_temperature}°C</h3>
            </div>

            <div className="detail-box">
              <p>Humidity</p>
              <h3>{weather.relative_humidity_2m}%</h3>
            </div>

            <div className="detail-box">
              <p>Wind Speed</p>
              <h3>{weather.wind_speed_10m} km/h</h3>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Weather;
