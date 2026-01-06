import React from 'react';

/**
 * Reusable dropdown component
 */
const Dropdown = ({ label, value, options, onChange, className = '' }) => {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
        {label}:
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="px-3 py-1.5 text-sm border border-gray-300 rounded-md 
                   bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 
                   focus:ring-blue-500 focus:border-blue-500 transition-colors
                   cursor-pointer min-w-[150px]"
      >
        {options.map((option) => (
          <option key={option.value || option} value={option.value || option}>
            {option.label || option}
          </option>
        ))}
      </select>
    </div>
  );
};

export default Dropdown;

