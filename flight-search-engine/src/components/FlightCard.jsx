import React from 'react';
import { Clock, ArrowRight } from 'lucide-react';

const formatDuration = (isoDuration) => {
  if (!isoDuration) return '';
  const match = isoDuration.match(/PT(\d+H)?(\d+M)?/);
  if (!match) return isoDuration;
  const hours = match[1] ? match[1].replace('H', 'h ') : '';
  const minutes = match[2] ? match[2].replace('M', 'm') : '';
  return `${hours}${minutes}`;
};

const formatTime = (isoDate) => {
  return new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const FlightCard = ({ flight }) => {
  const itinerary = flight.itineraries[0];
  const segment = itinerary.segments[0];
  const lastSegment = itinerary.segments[itinerary.segments.length - 1];
  const stops = itinerary.segments.length - 1;
  const airline = flight.validatingAirlineCodes[0];

  return (
    <div className="bg-white p-4 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100 mb-4">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Airline Info */}
        <div className="flex items-center gap-4 w-full md:w-1/4">
          <div className="bg-blue-100 text-blue-800 font-bold p-3 rounded-full h-12 w-12 flex items-center justify-center">
            {airline}
          </div>
          <div>
            <p className="font-semibold text-gray-800">{airline}</p>
            <p className="text-xs text-gray-500">Flight {segment.number}</p>
          </div>
        </div>

        {/* Schedule Info */}
        <div className="flex-1 flex items-center justify-center gap-6 w-full">
          <div className="text-center">
            <p className="text-xl font-bold text-gray-800">{formatTime(segment.departure.at)}</p>
            <p className="text-sm text-gray-500">{segment.departure.iataCode}</p>
          </div>

          <div className="flex flex-col items-center w-32">
            <p className="text-xs text-gray-500 mb-1">{formatDuration(itinerary.duration)}</p>
            <div className="w-full h-[2px] bg-gray-300 relative">
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white px-2 text-xs text-gray-500">
                {stops === 0 ? 'Direct' : `${stops} Stop${stops > 1 ? 's' : ''}`}
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xl font-bold text-gray-800">{formatTime(lastSegment.arrival.at)}</p>
            <p className="text-sm text-gray-500">{lastSegment.arrival.iataCode}</p>
          </div>
        </div>

        {/* Price & Action */}
        <div className="text-right w-full md:w-1/4 flex flex-col items-end border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 mt-4 md:mt-0">
          <p className="text-3xl font-bold text-blue-600">${flight.price.total}</p>
          <p className="text-xs text-gray-500 mb-2">{flight.travelerPricings[0].travelerType}</p>
          <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors w-full md:w-auto">
            Select
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlightCard;
