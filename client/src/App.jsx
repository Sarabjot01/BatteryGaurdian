import React from 'react';
import Dashboard from './components/Dashboard';
import './styles/tailwind.css';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Dashboard />
    </div>
  );
}

export default App;