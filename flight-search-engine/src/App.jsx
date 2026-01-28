import React from 'react';
import SearchForm from './components/SearchForm';
import Filters from './components/Filters';
import FlightList from './components/FlightList';
import PriceGraph from './components/PriceGraph';
import { useFlightContext } from './context/FlightContext';

const AppContent = () => {
  const { flights } = useFlightContext();

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold text-blue-900 mb-2">SkySearch</h1>
          <p className="text-gray-600">Find the best flight deals in seconds</p>
        </header>

        <SearchForm />

        {flights.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <aside className="lg:col-span-1">
              <Filters />
            </aside>
            <main className="lg:col-span-3">
              <PriceGraph />
              <FlightList />
            </main>
          </div>
        )}
        
        {/* Show list even if empty, to show "No results" message or loading */}
        {flights.length === 0 && (
           <div className="max-w-4xl mx-auto">
             <FlightList />
           </div>
        )}
      </div>
    </div>
  );
};

const App = () => {
  return <AppContent />;
};

export default App;
