import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar';
import MapContainer from './components/MapContainer';
import { loadParquetDataCached } from './utils/dataLoader';
import { getCityFilePath } from './utils/cityList';
import { extractIndicators } from './utils/columnHelper';

/**
 * Main application component
 */
function App() {
  // State management
  const [mode, setMode] = useState('FMC'); // 'FMC' or 'TMC'
  const [city, setCity] = useState('Dhaka');
  const [indicator, setIndicator] = useState('Accessibility');
  const [colorPalette, setColorPalette] = useState('PRGn');
  const [baseMap, setBaseMap] = useState('carto-positron');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [availableIndicators, setAvailableIndicators] = useState([
    'Accessibility',
    'Diversity',
    'Z_Accessibility',
    'Z_Diversity',
    'XMCI',
  ]);

  // Load data when city changes
  useEffect(() => {
    const loadData = async () => {
      if (!city) return;

      setLoading(true);
      setError(null);

      try {
        const filePath = getCityFilePath(city);
        if (!filePath) {
          throw new Error(`City file not found: ${city}`);
        }

        const geojsonData = await loadParquetDataCached(filePath);
        
        setData(geojsonData);

        // Extract available indicators from the data
        const indicators = extractIndicators(geojsonData);
        setAvailableIndicators(indicators);

        // Reset indicator if not available in new dataset
        if (!indicators.includes(indicator)) {
          setIndicator(indicators[0] || 'Accessibility');
        }
      } catch (err) {
        console.error('Error loading data:', err);
        setError(err.message);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [city]);

  // Handle mode change (15-minute vs 20-minute)
  const handleModeChange = (newMode) => {
    setMode(newMode);
  };

  // Handle city change
  const handleCityChange = (newCity) => {
    setCity(newCity);
  };

  // Handle indicator change
  const handleIndicatorChange = (newIndicator) => {
    setIndicator(newIndicator);
  };

  // Handle color palette change
  const handleColorPaletteChange = (newPalette) => {
    setColorPalette(newPalette);
  };

  // Handle base map change
  const handleBaseMapChange = (newBaseMap) => {
    setBaseMap(newBaseMap);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-gray-100">
      {/* Top control bar */}
      <TopBar
        mode={mode}
        onModeChange={handleModeChange}
        city={city}
        onCityChange={handleCityChange}
        indicator={indicator}
        onIndicatorChange={handleIndicatorChange}
        colorPalette={colorPalette}
        onColorPaletteChange={handleColorPaletteChange}
        availableIndicators={availableIndicators}
        loading={loading}
      />

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-3 m-4 rounded">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Map container */}
      <MapContainer
        data={data}
        mode={mode}
        indicator={indicator}
        colorPalette={colorPalette}
        baseMap={baseMap}
        onBaseMapChange={handleBaseMapChange}
      />

      {/* Bottom text panel (academic context) */}
      <div className="bg-white border-t border-gray-200 px-6 py-3">
        <p className="text-xs text-gray-700 leading-relaxed">
          Active accessibility stands as a central tenet within sustainable urban
          development policies. In this context, the "15-minute and 20-minute city"
          concept has recently amplified this objective, highlighting proximity to
          urban destinations as a crucial characteristic for its realization. While
          numerous studies have explored the concept and measured Points of Interest
          (POIs) proximity information, equity dimensions exploring applicability
          across different social groups within cities and cultural contexts remains
          limited. Consequently, this paper investigates explicitly the dimensions of
          social equity and accessibility through the lens of the 15-minute and
          20-minute city concept for different age cohorts (children, adults, and
          seniors) in medium-sized cities, large cities, and megacities.
        </p>
      </div>
    </div>
  );
}

export default App;

