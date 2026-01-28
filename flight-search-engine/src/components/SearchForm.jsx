import React, { useState, useEffect, useRef } from 'react';
import { useFlightContext } from '../context/FlightContext';
import { Plane, Calendar, Users, MapPin, Loader2 } from 'lucide-react';
import { searchLocations } from '../api/amadeus';

const LocationAutocomplete = ({ label, value, onChange, placeholder, name }) => {
  const [query, setQuery] = useState(value);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef(null);

  // Sync internal query with prop value (e.g. when form resets)
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Handle outside click to close suggestions
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = async (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(name, val); // Update parent with raw value for now

    if (val.length < 2) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    // Simple debounce could be added here if needed, but for now we rely on API speed
    try {
      const results = await searchLocations(val);
      setSuggestions(results);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error fetching locations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (location) => {
    const code = location.iataCode;
    setQuery(`${location.name} (${code})`);
    onChange(name, code); // Update parent with IATA code
    setShowSuggestions(false);
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.length >= 2 && setShowSuggestions(true)}
          placeholder={placeholder}
          className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 uppercase"
          autoComplete="off"
        />
        {loading && (
          <div className="absolute right-3 top-3">
            <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
          </div>
        )}
      </div>
      
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-10 w-full bg-white mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto border border-gray-200">
          {suggestions.map((loc) => (
            <li
              key={loc.id}
              onClick={() => handleSelect(loc)}
              className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-0"
            >
              <div className="font-bold text-gray-800">{loc.iataCode}</div>
              <div className="text-sm text-gray-600">{loc.name}</div>
              <div className="text-xs text-gray-500">{loc.address?.countryName}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const SearchForm = () => {
  const { searchFlights, loading } = useFlightContext();
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    departureDate: '',
    returnDate: '',
    passengers: 1
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLocationChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.origin || !formData.destination || !formData.departureDate) {
      alert('Please fill in all required fields');
      return;
    }
    searchFlights(formData);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
        <Plane className="h-6 w-6 text-blue-600" />
        Search Flights
      </h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        
        <LocationAutocomplete
          label="Origin"
          name="origin"
          value={formData.origin}
          onChange={handleLocationChange}
          placeholder="e.g. New York"
        />

        <LocationAutocomplete
          label="Destination"
          name="destination"
          value={formData.destination}
          onChange={handleLocationChange}
          placeholder="e.g. London"
        />

        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1">Departure</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="date"
              name="departureDate"
              value={formData.departureDate}
              onChange={handleChange}
              className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1">Return (Optional)</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="date"
              name="returnDate"
              value={formData.returnDate}
              onChange={handleChange}
              className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-1">Passengers</label>
          <div className="relative">
            <Users className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="number"
              name="passengers"
              min="1"
              max="9"
              value={formData.passengers}
              onChange={handleChange}
              className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>
        </div>

        <div className="lg:col-span-5 mt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white py-2 px-8 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:bg-blue-400"
          >
            {loading ? 'Searching...' : 'Find Flights'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchForm;
