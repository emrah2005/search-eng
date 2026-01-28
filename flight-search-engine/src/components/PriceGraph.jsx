import React from 'react';
import { useFlightContext } from '../context/FlightContext';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis } from 'recharts';

const PriceGraph = () => {
  const { filteredFlights } = useFlightContext();

  if (!filteredFlights || filteredFlights.length === 0) return null;

  const data = filteredFlights.map(flight => {
    const departure = new Date(flight.itineraries[0].segments[0].departure.at);
    const hour = departure.getHours() + departure.getMinutes() / 60;
    return {
      price: parseFloat(flight.price.total),
      time: hour,
      airline: flight.validatingAirlineCodes[0],
      duration: flight.itineraries[0].duration,
    };
  });

  const formatXAxis = (tickItem) => {
    const hour = Math.floor(tickItem);
    const minute = Math.round((tickItem - hour) * 60);
    return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
      <h3 className="text-lg font-bold mb-4 text-gray-800">Price Analysis (Time vs Price)</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              type="number" 
              dataKey="time" 
              name="Departure Time" 
              domain={[0, 24]} 
              tickFormatter={formatXAxis} 
              label={{ value: 'Departure Time', position: 'insideBottom', offset: -10 }}
            />
            <YAxis 
              type="number" 
              dataKey="price" 
              name="Price" 
              unit="$" 
              label={{ value: 'Price ($)', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3' }} 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white p-2 border border-gray-200 shadow-md rounded text-sm">
                      <p className="font-bold">{data.airline}</p>
                      <p>Price: ${data.price}</p>
                      <p>Time: {formatXAxis(data.time)}</p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Scatter name="Flights" data={data} fill="#2563eb" />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PriceGraph;
