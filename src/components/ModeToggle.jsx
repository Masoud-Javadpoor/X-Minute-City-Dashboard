import React from 'react';

/**
 * Mode toggle buttons for 15-minute and 20-minute city modes
 */
const ModeToggle = ({ mode, onModeChange }) => {
  const modes = [
    { id: 'FMC', label: '15-minute city' },
    { id: 'TMC', label: '20-minute city' },
  ];

  return (
    <div className="flex gap-2">
      {modes.map((m) => (
        <button
          key={m.id}
          onClick={() => onModeChange(m.id)}
          className={`
            px-4 py-1.5 text-sm font-medium rounded-md transition-all
            ${
              mode === m.id
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }
          `}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
};

export default ModeToggle;

