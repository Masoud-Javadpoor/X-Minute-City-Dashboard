import React, { useState, useRef, useEffect } from 'react';
import { BASE_MAP_OPTIONS } from '../utils/baseMapStyles';

/**
 * Floating Action Button (FAB) for Base Map Switcher
 * Compact icon-only button that expands to show base map options
 */
const BaseMapControl = ({ currentBaseMap, onBaseMapChange }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsExpanded(false);
      }
    };

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [isExpanded]);

  return (
    <div
      ref={containerRef}
      className="absolute top-4 right-4 z-50"
    >
      {/* Compact Icon Button (FAB) */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        onMouseEnter={() => setIsExpanded(true)}
        className="w-10 h-10 bg-white shadow-lg rounded-md flex items-center justify-center 
                   hover:bg-gray-50 hover:shadow-xl transition-all duration-200 
                   border border-gray-200 group"
        aria-label="Base map switcher"
        title="Base map style"
      >
        {/* Layers/Map Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5 text-gray-700 group-hover:text-gray-900 transition-colors"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
          />
        </svg>
      </button>

      {/* Expanded dropdown menu - appears below the button */}
      {isExpanded && (
        <div 
          className="absolute top-full right-0 mt-2 bg-white shadow-xl rounded-lg border border-gray-200 
                     min-w-[160px] overflow-hidden"
          onMouseLeave={() => setIsExpanded(false)}
        >
          <div className="py-1">
            {BASE_MAP_OPTIONS.map((option) => {
              const isSelected = option.value === currentBaseMap;
              return (
                <button
                  key={option.value}
                  onClick={() => {
                    onBaseMapChange(option.value);
                    setIsExpanded(false);
                  }}
                  className={`w-full text-left px-3 py-2 text-sm transition-colors flex items-center gap-2 ${
                    isSelected
                      ? 'bg-blue-50 text-blue-700 font-medium'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {/* Radio button indicator */}
                  <div className={`flex items-center justify-center w-4 h-4 border-2 rounded-full flex-shrink-0 ${
                    isSelected ? 'border-blue-600' : 'border-gray-300'
                  }`}>
                    {isSelected && (
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    )}
                  </div>
                  <span className="flex-1">{option.displayLabel || option.label}</span>
                  {isSelected && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-blue-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default BaseMapControl;

