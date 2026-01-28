import React, { useState, useEffect } from 'react';
import { useFlightContext } from '../context/FlightContext';
import { Filter, Sliders } from 'lucide-react';

const Filters = () => {
  const { airlines, priceRange, applyFilters, maxPrice } = useFlightContext();
  
  const [stops, setStops] = useState('any');
  const [currentMaxPrice, setCurrentMaxPrice] = useState(10000);
  const [selectedAirlines, setSelectedAirlines] = useState([]);

  // Update local state when context data changes (e.g. new search)
  useEffect(() => {
    if (maxPrice) setCurrentMaxPrice(maxPrice);
    setSelectedAirlines([]);
    setStops('any');
  }, [maxPrice, airlines]);

  useEffect(() => {
    applyFilters({ stops, maxPrice: currentMaxPrice, selectedAirlines });
  }, [stops, currentMaxPrice, selectedAirlines]);

  const handleAirlineToggle = (code) => {
    setSelectedAirlines(prev => {
      if (prev.includes(code)) {
        return prev.filter(a => a !== code);
      } else {
        return [...prev, code];
      }
    });
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg h-fit sticky top-4">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
        <Filter className="h-5 w-5" />
        Filters
      </h3>

      {/* Stops Filter */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2 text-gray-700">Stops</h4>
        <div className="space-y-2">
          {['any', '0', '1', '2+'].map((option) => (
            <label key={option} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="stops"
                value={option}
                checked={stops === option}
                onChange={(e) => setStops(e.target.value)}
                className="text-blue-600 focus:ring-blue-500"
              />
              <span className="capitalize">{option === 'any' ? 'Any' : option === '0' ? 'Non-stop' : option === '1' ? '1 Stop' : '2+ Stops'}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2 text-gray-700 flex items-center gap-2">
          Price Limit <span className="text-sm font-normal text-gray-500">${currentMaxPrice}</span>
        </h4>
        <input
          type="range"
          min={priceRange.min}
          max={priceRange.max}
          value={currentMaxPrice}
          onChange={(e) => setCurrentMaxPrice(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>${priceRange.min}</span>
          <span>${priceRange.max}</span>
        </div>
      </div>

      {/* Airline Filter */}
      {airlines.length > 0 && (
        <div>
          <h4 className="font-semibold mb-2 text-gray-700">Airlines</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {airlines.map(airline => (
              <label key={airline} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedAirlines.includes(airline)}
                  onChange={() => handleAirlineToggle(airline)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span>{airline}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Filters;
