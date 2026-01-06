import React from 'react';
import Dropdown from './Dropdown';
import ModeToggle from './ModeToggle';
import { CITIES } from '../utils/cityList';
import { COLOR_PALETTES } from '../utils/colorScales';

/**
 * Top control bar with all dashboard controls
 */
const TopBar = ({
  mode,
  onModeChange,
  city,
  onCityChange,
  indicator,
  onIndicatorChange,
  colorPalette,
  onColorPaletteChange,
  availableIndicators,
  loading,
}) => {
  const cityOptions = CITIES.map((c) => ({
    value: c.name,
    label: c.name,
  }));

  const indicatorOptions = availableIndicators.map((ind) => ({
    value: ind,
    label: ind,
  }));

  const colorOptions = Object.keys(COLOR_PALETTES).map((palette) => ({
    value: palette,
    label: palette,
  }));

  return (
    <div className="w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Left side - Title and controls */}
        <div className="flex items-center gap-6">
          <h1 className="text-2xl font-bold text-gray-800">X-Minute City</h1>

          <div className="flex items-center gap-4">
            <Dropdown
              label="City"
              value={city}
              options={cityOptions}
              onChange={onCityChange}
            />

            <Dropdown
              label="Show"
              value={indicator}
              options={indicatorOptions}
              onChange={onIndicatorChange}
            />

            <Dropdown
              label="Map Color"
              value={colorPalette}
              options={colorOptions}
              onChange={onColorPaletteChange}
            />
          </div>
        </div>

        {/* Right side - Mode toggle and logo */}
        <div className="flex items-center gap-6">
          <ModeToggle mode={mode} onModeChange={onModeChange} />

          <a
            href="https://www.hiroshima-u.ac.jp/en"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center ml-auto"
            aria-label="Hiroshima University"
          >
            <img
              src="/hiroshima-logo.png.png"
              alt="Hiroshima University"
              className="h-10 w-auto object-contain"
              style={{ display: 'block' }}
            />
          </a>
        </div>
      </div>

      {/* Loading indicator */}
      {loading && (
        <div className="h-1 bg-blue-500 animate-pulse"></div>
      )}

      {/* Notice text */}
      <div className="px-6 py-2 bg-gray-50 text-xs text-gray-600 border-t border-gray-200">
        <span className="font-medium">Notice:</span> In the Cities section, select
        your desired city to load data. In the Show section, you can choose the
        indicators. In the Map Color section, you can specify the color ramp. Use the floating map button to switch base map styles.
      </div>
    </div>
  );
};

export default TopBar;

