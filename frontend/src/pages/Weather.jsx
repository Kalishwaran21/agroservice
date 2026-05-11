import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaSearch, FaCloudSun, FaTemperatureHigh, FaWind, FaTint, FaMapMarkerAlt } from 'react-icons/fa';

const Weather = () => {
    const [city, setCity] = useState('Madurai');
    const [weatherData, setWeatherData] = useState(null);
    const [forecastData, setForecastData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchInput, setSearchInput] = useState('');

    const API_KEY = 'fd00b9e988e1e2ae0838c0b9ea614adc';

    const fetchWeather = async (queryCity) => {
        setLoading(true);
        setError('');
        try {
            // Fetch Current Weather
            const currentResponse = await axios.get(
                `https://api.openweathermap.org/data/2.5/weather?q=${queryCity}&units=metric&appid=${API_KEY}`
            );
            setWeatherData(currentResponse.data);

            // Fetch Forecast (5 day / 3 hour) - approximating "10 days" as much as possible with free tier
            // Note: Standard free tier is 5 days. 
            const forecastResponse = await axios.get(
                `https://api.openweathermap.org/data/2.5/forecast?q=${queryCity}&units=metric&appid=${API_KEY}`
            );

            // Process forecast to get daily approximations (taking noon values)
            const dailyData = forecastResponse.data.list.filter((reading) =>
                reading.dt_txt.includes("12:00:00")
            );
            setForecastData(dailyData);

        } catch (err) {
            console.error(err);
            setError('City not found or API error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWeather(city);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            setCity(searchInput);
            fetchWeather(searchInput);
            setSearchInput('');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-100 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto">

                {/* Search Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4 flex items-center justify-center">
                        <FaCloudSun className="text-yellow-500 mr-3" />
                        AgroWeather Forecast
                    </h1>
                    <p className="text-lg text-gray-600 mb-8">Plan your farming activities with precise weather data.</p>

                    <form onSubmit={handleSearch} className="max-w-md mx-auto relative flex items-center">
                        <FaSearch className="absolute left-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search city (e.g., Coimbatore)..."
                            className="w-full pl-12 pr-4 py-4 rounded-full border-2 border-indigo-100 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                        <button
                            type="submit"
                            className="absolute right-2 bg-indigo-600 text-white rounded-full px-6 py-2 font-semibold hover:bg-indigo-700 transition"
                        >
                            Search
                        </button>
                    </form>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600"></div>
                    </div>
                ) : error ? (
                    <div className="text-center p-8 bg-white rounded-xl shadow-md border-l-4 border-red-500">
                        <p className="text-red-500 text-xl font-semibold">{error}</p>
                    </div>
                ) : weatherData ? (
                    <div className="space-y-8">

                        {/* Current Weather Card */}
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                <FaCloudSun size={200} />
                            </div>
                            <div className="p-8 md:p-12 relative z-10">
                                <div className="flex flex-col md:flex-row justify-between items-center">
                                    <div className="mb-6 md:mb-0 text-center md:text-left">
                                        <div className="flex items-center justify-center md:justify-start text-gray-500 mb-2">
                                            <FaMapMarkerAlt className="mr-2" />
                                            <span className="text-xl uppercase tracking-wider">{weatherData.name}, {weatherData.sys.country}</span>
                                        </div>
                                        <div className="text-7xl font-bold text-gray-900 mb-2">
                                            {Math.round(weatherData.main.temp)}°C
                                        </div>
                                        <p className="text-xl text-indigo-600 font-medium capitalize flex items-center justify-center md:justify-start">
                                            <img
                                                src={`http://openweathermap.org/img/wn/${weatherData.weather[0].icon}.png`}
                                                alt="weather icon"
                                                className="w-8 h-8 mr-2"
                                            />
                                            {weatherData.weather[0].description}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="flex items-center p-4 bg-blue-50 rounded-xl">
                                            <div className="p-3 bg-blue-100 text-blue-600 rounded-full mr-4">
                                                <FaTint size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Humidity</p>
                                                <p className="text-xl font-bold text-gray-800">{weatherData.main.humidity}%</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center p-4 bg-green-50 rounded-xl">
                                            <div className="p-3 bg-green-100 text-green-600 rounded-full mr-4">
                                                <FaWind size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Wind Speed</p>
                                                <p className="text-xl font-bold text-gray-800">{weatherData.wind.speed} m/s</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center p-4 bg-orange-50 rounded-xl">
                                            <div className="p-3 bg-orange-100 text-orange-600 rounded-full mr-4">
                                                <FaTemperatureHigh size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Feels Like</p>
                                                <p className="text-xl font-bold text-gray-800">{Math.round(weatherData.main.feels_like)}°C</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center p-4 bg-purple-50 rounded-xl">
                                            <div className="p-3 bg-purple-100 text-purple-600 rounded-full mr-4">
                                                <FaCloudSun size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Pressure</p>
                                                <p className="text-xl font-bold text-gray-800">{weatherData.main.pressure} hPa</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Forecast Section */}
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-6 border-l-4 border-indigo-500 pl-4">Upcoming Forecast</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4">
                                {forecastData.length > 0 ? forecastData.map((day, index) => (
                                    <div key={index} className="bg-white p-5 rounded-xl shadow hover:shadow-lg transition transform hover:-translate-y-1 border border-gray-100">
                                        <p className="text-gray-500 text-sm mb-2">{new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'long' })}</p>
                                        <p className="text-gray-400 text-xs mb-3">{new Date(day.dt * 1000).toLocaleDateString()}</p>
                                        <div className="flex items-center justify-between">
                                            <img
                                                src={`http://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`}
                                                alt="forecast icon"
                                                className="w-12 h-12"
                                            />
                                            <div className="text-right">
                                                <span className="text-2xl font-bold text-gray-900">{Math.round(day.main.temp)}°</span>
                                            </div>
                                        </div>
                                        <p className="text-sm text-gray-600 capitalize mt-2 text-center bg-gray-50 py-1 rounded">
                                            {day.weather[0].main}
                                        </p>
                                    </div>
                                )) : (
                                    <p className="text-gray-500 col-span-5 text-center">No forecast data available.</p>
                                )}
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default Weather;
