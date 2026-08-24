import React, { useState, useEffect } from 'react';
import './App.css';

// ─── Open‑Meteo API (No API Key) ───
const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// ─── Country & City Data (Extended) ───
const countryData = [
  {
    name: 'Pakistan',
    cities: [
      'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Gujranwala',
      'Faisalabad', 'Sialkot', 'Multan', 'Peshawar', 'Quetta',
      'Hyderabad', 'Bahawalpur'
    ],
  },
  {
    name: 'Saudi Arabia',
    cities: [
      'Riyadh', 'Jeddah', 'Makkah', 'Medina', 'Dammam',
      'Taif', 'Al Khobar', 'Tabuk', 'Abha', 'Khamis Mushait',
      'Jubail'
    ],
  },
  {
    name: 'India',
    cities: [
      'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai',
      'Kolkata', 'Ahmedabad', 'Pune', 'Surat', 'Jaipur',
      'Lucknow', 'Kanpur'
    ],
  },
  {
    name: 'Bangladesh',
    cities: [
      'Dhaka', 'Chittagong', 'Khulna', 'Rajshahi', 'Sylhet',
      'Barishal', 'Rangpur', 'Mymensingh', 'Comilla', 'Narayanganj',
      'Gazipur'
    ],
  },
  {
    name: 'United Kingdom',
    cities: [
      'London', 'Manchester', 'Birmingham', 'Liverpool', 'Edinburgh',
      'Bristol', 'Leeds', 'Glasgow', 'Sheffield'
    ],
  },
  {
    name: 'United States',
    cities: [
      'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix',
      'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'Austin',
      'Boston'
    ],
  },
  {
    name: 'Japan',
    cities: [
      'Tokyo', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo',
      'Fukuoka', 'Kobe', 'Kyoto', 'Hiroshima', 'Sendai'
    ],
  },
  {
    name: 'Switzerland',
    cities: [
      'Zurich', 'Geneva', 'Bern', 'Lucerne', 'Basel',
      'Lausanne', 'Winterthur', 'St. Gallen', 'Lugano'
    ],
  },
];

const App = () => {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [forecastDaily, setForecastDaily] = useState(null);
  const [forecastHourly, setForecastHourly] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [darkMode, setDarkMode] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loginMode, setLoginMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // ─── Country/City selection state ───
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [selectedCityName, setSelectedCityName] = useState('');

  // ─── Fetch weather (with retry) ───
  const fetchWeather = async (cityName, retryCount = 0) => {
    if (!cityName.trim()) return;
    setLoading(true);
    setError('');
    setWeather(null);
    setForecastDaily(null);
    setForecastHourly(null);

    try {
      const geoRes = await fetch(`${GEO_URL}?name=${encodeURIComponent(cityName)}&count=1&language=en`);
      if (!geoRes.ok) throw new Error('City not found');
      const geoData = await geoRes.json();
      if (!geoData.results || !geoData.results.length) throw new Error('City not found');
      const { latitude, longitude, name } = geoData.results[0];

      const params = new URLSearchParams({
        latitude,
        longitude,
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min',
        hourly: 'temperature_2m,weather_code',
        timezone: 'auto',
        forecast_days: 7,
      });
      const res = await fetch(`${WEATHER_URL}?${params.toString()}`);
      if (!res.ok) throw new Error('Weather data unavailable');
      const data = await res.json();

      // ─── Weather Code Map ───
      const weatherCodeMap = {
        0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
        45: 'Fog', 48: 'Depositing rime fog',
        51: 'Light drizzle', 53: 'Moderate drizzle', 55: 'Dense drizzle',
        61: 'Slight rain', 63: 'Moderate rain', 65: 'Heavy rain',
        71: 'Slight snow fall', 73: 'Moderate snow fall', 75: 'Heavy snow fall',
        80: 'Slight rain showers', 81: 'Moderate rain showers', 82: 'Violent rain showers',
        95: 'Thunderstorm',
      };
      const iconMap = {
        'Clear sky': '01d', 'Mainly clear': '02d', 'Partly cloudy': '03d', 'Overcast': '04d',
        'Light drizzle': '09d', 'Moderate drizzle': '09d', 'Dense drizzle': '09d',
        'Slight rain': '10d', 'Moderate rain': '10d', 'Heavy rain': '10d',
        'Slight snow fall': '13d', 'Moderate snow fall': '13d', 'Heavy snow fall': '13d',
        'Slight rain showers': '09d', 'Moderate rain showers': '09d', 'Violent rain showers': '09d',
        'Thunderstorm': '11d', 'Fog': '50d', 'Depositing rime fog': '50d',
      };

      const current = data.current;
      const weatherDesc = weatherCodeMap[current.weather_code] || 'Unknown';
      const iconCode = iconMap[weatherDesc] || '01d';

      setWeather({
        city: name,
        temp: Math.round(current.temperature_2m),
        feelsLike: Math.round(current.apparent_temperature),
        tempMin: Math.round(data.daily.temperature_2m_min[0]),
        tempMax: Math.round(data.daily.temperature_2m_max[0]),
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        description: weatherDesc,
        icon: iconCode,
      });

      // Daily forecast
      const daily = data.daily.time.map((dateStr, idx) => {
        const date = new Date(dateStr + 'T00:00:00');
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const code = data.daily.weather_code[idx];
        const desc = weatherCodeMap[code] || 'Unknown';
        const icon = iconMap[desc] || '01d';
        return {
          day: dayName,
          date: dateStr,
          tempMax: Math.round(data.daily.temperature_2m_max[idx]),
          tempMin: Math.round(data.daily.temperature_2m_min[idx]),
          icon,
          description: desc,
        };
      });
      setForecastDaily(daily);

      // Hourly forecast
      const hourly = data.hourly.time.slice(0, 24).map((timeStr, idx) => {
        const date = new Date(timeStr);
        const time = date.toLocaleTimeString('en-US', { hour: 'numeric', hour12: true });
        const code = data.hourly.weather_code[idx];
        const desc = weatherCodeMap[code] || 'Unknown';
        const icon = iconMap[desc] || '01d';
        return {
          time,
          temp: Math.round(data.hourly.temperature_2m[idx]),
          icon,
          description: desc,
        };
      });
      setForecastHourly(hourly);

      setSelectedCityName(name);

    } catch (err) {
      if (retryCount < 1) {
        setTimeout(() => fetchWeather(cityName, retryCount + 1), 1000);
        return;
      }
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // ─── Handlers ───
  const handleSearch = (e) => {
    e.preventDefault();
    fetchWeather(city);
  };
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      fetchWeather(city);
    }
  };

  const handleCountryClick = (countryName) => {
    setSelectedCountry(countryName);
    setSelectedCityName('');
  };

  const handleCityClick = (cityName) => {
    setCity(cityName);
    fetchWeather(cityName);
  };

  const handleBackToCountries = () => {
    setSelectedCountry(null);
    setSelectedCityName('');
  };

  const toggleDarkMode = () => setDarkMode(!darkMode);
  const toggleLoginModal = (mode = 'login') => {
    setLoginMode(mode);
    setShowLoginModal(!showLoginModal);
  };
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setIsLoggedIn(true);
    setShowLoginModal(false);
    setUsername('');
    setEmail('');
    setPassword('');
  };
  const handleLogout = () => setIsLoggedIn(false);

  useEffect(() => {
    fetchWeather('London');
  }, []);

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      {/* ─── Background Particles ─── */}
      <div className="bg-particles">
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
        <div className="particle"></div>
      </div>

      <nav className="navbar">
        <div className="nav-brand">⛅ Weather</div>
        <div className="nav-actions">
          <button className="nav-btn" onClick={toggleDarkMode}>
            {darkMode ? '☀️' : '🌙'}
          </button>
          {isLoggedIn ? (
            <>
              <span className="user-greeting">👋 Hi, User</span>
              <button className="nav-btn" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button className="nav-btn" onClick={() => toggleLoginModal('login')}>Login</button>
              <button className="nav-btn" onClick={() => toggleLoginModal('signup')}>Signup</button>
            </>
          )}
        </div>
      </nav>

      <div className="container">
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-wrapper">
            <input
              type="text"
              className="search-input"
              placeholder="Search city or area..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button type="submit" className="search-btn">
              <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2.5" fill="none">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
            </button>
          </div>
        </form>

        {/* ─── Country / City Selection ─── */}
        <div className="selection-section">
          {selectedCountry === null ? (
            <div className="selection-list">
              <h4>Select a Country</h4>
              <div className="selection-scroll">
                {countryData.map((country) => (
                  <div
                    key={country.name}
                    className="selection-card glass"
                    onClick={() => handleCountryClick(country.name)}
                  >
                    <span className="selection-name">{country.name}</span>
                    <span className="selection-arrow">→</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="selection-list">
              <div className="selection-header">
                <button className="back-btn" onClick={handleBackToCountries}>
                  ← Back
                </button>
                <h4>{selectedCountry} – Cities</h4>
              </div>
              <div className="selection-scroll">
                {countryData
                  .find((c) => c.name === selectedCountry)
                  ?.cities.map((cityName) => (
                    <div
                      key={cityName}
                      className={`selection-card glass ${
                        cityName === selectedCityName ? 'active-city' : ''
                      }`}
                      onClick={() => handleCityClick(cityName)}
                    >
                      <span className="selection-name">{cityName}</span>
                      <span className="selection-arrow">→</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>

        {error && <div className="error-card">{error}</div>}

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <p>Fetching weather...</p>
          </div>
        )}

        {!loading && weather && (
          <div className="dashboard">
            <div className="weather-card glass">
              <div className="weather-header">
                <div>
                  <h2>{weather.city}</h2>
                  <p className="weather-sub">{weather.description}</p>
                </div>
                <div className="weather-condition">
                  <img
                    src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`}
                    alt={weather.description}
                    className="weather-icon"
                  />
                </div>
              </div>
              <div className="weather-main">
                <div className="temperature">
                  <span className="temp-value">{weather.temp}°</span>
                  <span className="temp-unit">C</span>
                </div>
                <div className="weather-details">
                  <div className="detail-item">
                    <span className="label">Feels Like</span>
                    <span className="value">{weather.feelsLike}°C</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">H/L</span>
                    <span className="value">{weather.tempMax}° / {weather.tempMin}°</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Humidity</span>
                    <span className="value">{weather.humidity}%</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Wind</span>
                    <span className="value">{weather.windSpeed} m/s</span>
                  </div>
                </div>
              </div>
            </div>

            {forecastDaily && forecastDaily.length > 0 && (
              <div className="forecast-section">
                <h3>7‑Day Forecast</h3>
                <div className="forecast-scroll">
                  {forecastDaily.map((day, idx) => (
                    <div className="forecast-card glass" key={idx}>
                      <p className="forecast-day">{day.day}</p>
                      <p className="forecast-date">{day.date}</p>
                      <img
                        src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                        alt="forecast"
                        className="forecast-icon"
                      />
                      <div className="forecast-temps">
                        <span className="forecast-max">{day.tempMax}°</span>
                        <span className="forecast-min">{day.tempMin}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {forecastHourly && forecastHourly.length > 0 && (
              <div className="hourly-section">
                <h3>Hourly Breakdown</h3>
                <div className="hourly-scroll">
                  {forecastHourly.map((hour, idx) => (
                    <div className="hourly-card glass" key={idx}>
                      <p className="hourly-time">{hour.time}</p>
                      <img
                        src={`https://openweathermap.org/img/wn/${hour.icon}.png`}
                        alt="weather"
                        className="hourly-icon"
                      />
                      <p className="hourly-temp">{hour.temp}°</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {showLoginModal && (
        <div className="modal-overlay" onClick={() => setShowLoginModal(false)}>
          <div className="modal glass" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowLoginModal(false)}>×</button>
            <h2>{loginMode === 'login' ? 'Login' : 'Sign Up'}</h2>
            <form onSubmit={handleLoginSubmit}>
              {loginMode === 'signup' && (
                <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
              )}
              <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="submit" className="modal-btn">
                {loginMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
            <p className="modal-footer">
              {loginMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <span className="modal-link" onClick={() => setLoginMode(loginMode === 'login' ? 'signup' : 'login')}>
                {loginMode === 'login' ? 'Sign up' : 'Login'}
              </span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;