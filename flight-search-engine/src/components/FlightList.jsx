import React from 'react';
import { useFlightContext } from '../context/FlightContext';
import FlightCard from './FlightCard';
import { Loader2 } from 'lucide-react';

const FlightList = () => {
  const { filteredFlights, loading, error, sortFlights } = useFlightContext();

  const handleSortChange = (e) => {
    sortFlights(e.target.value);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="h-10 w-10 text-blue-600 animate-spin mb-4" />
        <p className="text-gray-500">Searching for best flights...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-lg text-center my-8">
        {error}
      </div>
    );
  }

  if (!filteredFlights) return null;

  return (
    <div>
      {filteredFlights.length > 0 ? (
        <>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">
              Found {filteredFlights.length} Flights
            </h2>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Sort by:</label>
              <select 
                onChange={handleSortChange}
                className="border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              >
                <option value="price">Price (Lowest)</option>
                <option value="duration">Duration (Shortest)</option>
                <option value="departure">Departure (Earliest)</option>
              </select>
            </div>
          </div>
          <div className="space-y-4">
            {filteredFlights.map((flight) => (
              <FlightCard key={flight.id} flight={flight} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-500">No flights found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

export default FlightList;
