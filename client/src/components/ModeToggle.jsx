import React from 'react';

const ModeToggle = ({ mode, setMode }) => {
  const modes = ['auto', 'gaming', 'idle', 'power-saver'];

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-2">Optimization Mode</h2>
      {modes.map((m) => (
        <button
          key={m}
          className={`mr-2 p-2 rounded ${mode === m ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
          onClick={() => setMode(m)}
        >
          {m.charAt(0).toUpperCase() + m.slice(1)}
        </button>
      ))}
    </div>
  );
};

export default ModeToggle;