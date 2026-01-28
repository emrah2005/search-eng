import React, { createContext, useState, useContext, useEffect } from 'react';
import { searchFlights as apiSearchFlights } from '../api/amadeus';

const FlightContext = createContext();

export const useFlightContext = () => useContext(FlightContext);

export const FlightProvider = ({ children }) => {
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filter states
  const [airlines, setAirlines] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 });
  const [maxPrice, setMaxPrice] = useState(10000);
  
  const searchFlights = async (params) => {
    setLoading(true);
    setError(null);
    try {
      const results = await apiSearchFlights(params);
      setFlights(results);
      setFilteredFlights(results);
      
      // Extract airlines and max price for filters
      const uniqueAirlines = [...new Set(results.flatMap(f => f.validatingAirlineCodes))];
      setAirlines(uniqueAirlines);
      
      const prices = results.map(f => parseFloat(f.price.total));
      const max = Math.ceil(Math.max(...prices, 0));
      const min = Math.floor(Math.min(...prices, 0));
      setMaxPrice(max);
      setPriceRange({ min, max });
      
    } catch (err) {
      setError('Failed to fetch flights. Please check your inputs or try again later.');
      console.error(err);
      setFlights([]);
      setFilteredFlights([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = ({ stops, maxPrice: userMaxPrice, selectedAirlines }) => {
    let result = [...flights];

    // Filter by stops
    // stops value: 'any', '0', '1', '2+'
    if (stops && stops !== 'any') {
      result = result.filter(flight => {
        const segments = flight.itineraries[0].segments;
        const flightStops = segments.length - 1;
        if (stops === '2+') return flightStops >= 2;
        return flightStops === parseInt(stops);
      });
    }

    // Filter by price
    if (userMaxPrice) {
      result = result.filter(flight => parseFloat(flight.price.total) <= userMaxPrice);
    }

    // Filter by airline
    if (selectedAirlines && selectedAirlines.length > 0) {
      result = result.filter(flight => 
        flight.validatingAirlineCodes.some(code => selectedAirlines.includes(code))
      );
    }

    setFilteredFlights(result);
  };

  const sortFlights = (criteria) => {
    // criteria: 'price', 'duration', 'departure'
    const sorted = [...filteredFlights].sort((a, b) => {
      if (criteria === 'price') {
        return parseFloat(a.price.total) - parseFloat(b.price.total);
      }
      if (criteria === 'duration') {
        // duration is ISO 8601 (e.g. PT2H30M). Need to parse or use itineraries[0].duration if standard format
        // Amadeus duration is like PT2H. Simple parsing needed for sorting.
        // Actually, let's just use string comparison for now if format is consistent, 
        // OR better: parse it.
        return parseDuration(a.itineraries[0].duration) - parseDuration(b.itineraries[0].duration);
      }
      if (criteria === 'departure') {
        return new Date(a.itineraries[0].segments[0].departure.at) - new Date(b.itineraries[0].segments[0].departure.at);
      }
      return 0;
    });
    setFilteredFlights(sorted);
  };

  // Helper to parse PT1H30M to minutes
  const parseDuration = (duration) => {
    // Basic parser for PT#H#M
    let minutes = 0;
    const hoursMatch = duration.match(/(\d+)H/);
    const minutesMatch = duration.match(/(\d+)M/);
    if (hoursMatch) minutes += parseInt(hoursMatch[1]) * 60;
    if (minutesMatch) minutes += parseInt(minutesMatch[1]);
    return minutes;
  };

  return (
    <FlightContext.Provider value={{
      flights,
      filteredFlights,
      loading,
      error,
      searchFlights,
      applyFilters,
      sortFlights,
      airlines,
      priceRange,
      maxPrice
    }}>
      {children}
    </FlightContext.Provider>
  );
};
