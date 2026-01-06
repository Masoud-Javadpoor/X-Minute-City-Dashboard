import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { DeckGL } from '@deck.gl/react';
import { GeoJsonLayer } from '@deck.gl/layers';
import { MapView, WebMercatorViewport, FlyToInterpolator } from '@deck.gl/core';
import Map from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { buildColumnName, getDataRange } from '../utils/columnHelper';
import { createColorScale } from '../utils/colorScales';
import { getBaseMapStyle } from '../utils/baseMapStyles';
import Legend from './Legend';
import BaseMapControl from './BaseMapControl';

// Background color for the map
const BACKGROUND_COLOR = [240, 240, 240, 255];

// Age groups for the three map panels
const AGE_GROUPS = ['Children', 'Adult', 'Senior'];

/**
 * Calculate bounding box from GeoJSON features
 * @param {Object} data - GeoJSON FeatureCollection
 * @returns {Array} [[minLng, minLat], [maxLng, maxLat]] or null
 */
const calculateBounds = (data) => {
  if (!data || !data.features || data.features.length === 0) {
    return null;
  }

  let minLng = Infinity,
    maxLng = -Infinity;
  let minLat = Infinity,
    maxLat = -Infinity;
  let validCoords = 0;

  // Helper function to process coordinates recursively
  const processCoordinates = (coords) => {
    if (!Array.isArray(coords)) return;

    // If it's a coordinate pair [lng, lat]
    if (coords.length >= 2 && typeof coords[0] === 'number' && typeof coords[1] === 'number') {
      const lng = Number(coords[0]);
      const lat = Number(coords[1]);
      if (!isNaN(lng) && !isNaN(lat) && lng >= -180 && lng <= 180 && lat >= -90 && lat <= 90) {
        minLng = Math.min(minLng, lng);
        maxLng = Math.max(maxLng, lng);
        minLat = Math.min(minLat, lat);
        maxLat = Math.max(maxLat, lat);
        validCoords++;
      }
      return;
    }

    // Otherwise, it's a nested array - recurse
    coords.forEach((item) => processCoordinates(item));
  };

  data.features.forEach((feature) => {
    if (feature.geometry && feature.geometry.coordinates) {
      processCoordinates(feature.geometry.coordinates);
    }
  });

  if (validCoords === 0 || minLng === Infinity) {
    return null;
  }

  return [
    [minLng, minLat],
    [maxLng, maxLat],
  ];
};

/**
 * Triple-view synchronized map container
 */
const MapContainer = ({ data, mode, indicator, colorPalette, baseMap, onBaseMapChange }) => {
  // Container ref to get viewport dimensions
  const containerRef = useRef(null);
  const [containerSize, setContainerSize] = useState({ width: 1920, height: 1080 });

  // Single shared view state for all three maps
  const [viewState, setViewState] = useState({
    longitude: 35.9,
    latitude: 31.95,
    zoom: 11,
    pitch: 0,
    bearing: 0,
    minZoom: 5,
    maxZoom: 18,
  });

  // Track container size for fitBounds calculation
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({
          width: rect.width,
          height: rect.height,
        });
      }
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Calculate fit bounds view state using WebMercatorViewport
  const calculateFitBoundsViewState = useCallback((bounds, viewportWidth, viewportHeight) => {
    if (!bounds) {
      return {
        longitude: 35.9,
        latitude: 31.95,
        zoom: 11,
        pitch: 0,
        bearing: 0,
        minZoom: 5,
        maxZoom: 18,
      };
    }

    try {
      // Use WebMercatorViewport.fitBounds for accurate calculation
      const viewport = new WebMercatorViewport({
        width: viewportWidth,
        height: viewportHeight,
      });

      // Calculate fitBounds with padding (20px on each side)
      const padding = 20;
      const fittedViewport = viewport.fitBounds(bounds, {
        padding: {
          top: padding,
          bottom: padding,
          left: padding,
          right: padding,
        },
        offset: [0, 0],
        maxZoom: 18,
      });

      // Extract viewState from the fitted viewport
      return {
        longitude: fittedViewport.longitude,
        latitude: fittedViewport.latitude,
        zoom: fittedViewport.zoom,
        pitch: 0,
        bearing: 0,
        minZoom: 5,
        maxZoom: 18,
      };
    } catch (error) {
      console.error('Error calculating fitBounds:', error);
      // Fallback to center calculation
      const [[minLng, minLat], [maxLng, maxLat]] = bounds;
      return {
        longitude: (minLng + maxLng) / 2,
        latitude: (minLat + maxLat) / 2,
        zoom: 11,
        pitch: 0,
        bearing: 0,
        minZoom: 5,
        maxZoom: 18,
      };
    }
  }, []);

  // Update view state when data changes - fit to bounds with smooth transition
  useEffect(() => {
    if (data && data.features && data.features.length > 0) {
      const bounds = calculateBounds(data);
      if (bounds) {
        // Calculate panel width (each panel is 1/3 of container width)
        const panelWidth = containerSize.width / 3;
        const panelHeight = containerSize.height;

        // Calculate fitBounds viewState
        const newViewState = calculateFitBoundsViewState(
          bounds,
          panelWidth,
          panelHeight
        );

        // Smoothly transition to new viewState (flyTo animation)
        setViewState({
          ...newViewState,
          transitionDuration: 1000, // 1 second animation
          transitionInterpolator: new FlyToInterpolator(),
          transitionEasing: (t) => t * (2 - t), // Ease-out curve
        });
      }
    }
  }, [data, containerSize, calculateFitBoundsViewState]);

  // Create layers for each age group
  const layers = useMemo(() => {
    if (!data) return [];

    return AGE_GROUPS.map((ageGroup) => {
      const columnName = buildColumnName(mode, ageGroup, indicator);
      const dataRange = getDataRange(data, columnName);
      const colorScale = createColorScale(colorPalette, dataRange);

      return new GeoJsonLayer({
        id: `hexagons-${ageGroup}`,
        data,
        filled: true,
        stroked: false, // Disable stroke/border lines
        getFillColor: (d) => colorScale(d.properties[columnName]),
        pickable: true,
        autoHighlight: true,
        highlightColor: [255, 255, 0, 150],
        updateTriggers: {
          getFillColor: [mode, indicator, colorPalette],
        },
        // Let GeoJsonLayer handle MultiPolygon automatically
        // No need for getPolygon - it handles both Polygon and MultiPolygon natively
      });
    });
  }, [data, mode, indicator, colorPalette]);

  // Layer filter function - determines which layer shows in which viewport
  const layerFilter = useCallback(({ layer, viewport }) => {
    const viewportId = viewport.id;
    const layerId = layer.id;

    // Match layer to viewport
    if (viewportId === 'view-0' && layerId.includes('Children')) return true;
    if (viewportId === 'view-1' && layerId.includes('Adult')) return true;
    if (viewportId === 'view-2' && layerId.includes('Senior')) return true;

    return false;
  }, []);

  // Define three side-by-side views with gaps
  const GAP_PERCENT = 1.2; // Gap between panels as percentage
  const PANEL_WIDTH = (100 - GAP_PERCENT * 2) / 3; // Width of each panel accounting for gaps

  const views = useMemo(
    () =>
      AGE_GROUPS.map((_, index) => {
        const x = index * (PANEL_WIDTH + GAP_PERCENT);
        return new MapView({
          id: `view-${index}`,
          x: `${x}%`,
          y: 0,
          width: `${PANEL_WIDTH}%`,
          height: '100%',
          controller: true,
          // Prevent rendering outside viewport boundaries
          repeat: false,
        });
      }),
    []
  );

  // Tooltip
  const getTooltip = useCallback(
    ({ object, layer }) => {
      if (!object || !layer) return null;

      const ageGroup = layer.id.split('-')[1];
      const columnName = buildColumnName(mode, ageGroup, indicator);
      
      // Get properties - object in Deck.gl tooltip is the feature itself
      const properties = object.properties || {};
      
      // Get value from properties
      let value = properties[columnName];
      
      // If not found, try alternative column name formats
      if (value === undefined || value === null) {
        // Try with different case or format
        const altColumnName = columnName.replace(/_/g, '_');
        value = properties[altColumnName];
      }

      // Convert to number if it's a string representation of a number
      if (typeof value === 'string' && value.trim() !== '') {
        const numValue = parseFloat(value);
        if (!isNaN(numValue) && isFinite(numValue)) {
          value = numValue;
        }
      }

      // Format the value
      let formattedValue = 'N/A';
      if (value !== null && value !== undefined) {
        if (typeof value === 'number' && !isNaN(value) && isFinite(value)) {
          formattedValue = value.toFixed(3);
        } else if (typeof value === 'string' && value.trim() !== '') {
          formattedValue = value;
        }
      }

      return {
        html: `
          <div class="bg-white p-3 rounded shadow-lg text-sm">
            <div class="font-bold mb-1">${ageGroup}</div>
            <div class="text-gray-600">${indicator}: <span class="font-semibold">${formattedValue}</span></div>
          </div>
        `,
        style: {
          backgroundColor: 'transparent',
          fontSize: '0.8em',
        },
      };
    },
    [mode, indicator]
  );

  // Handle view state change (sync all views)
  const handleViewStateChange = useCallback(({ viewState: newViewState }) => {
    setViewState(newViewState);
  }, []);

  // Get data range for legend
  const getDataRangeForAgeGroup = useCallback(
    (ageGroup) => {
      if (!data) return [0, 1];
      const columnName = buildColumnName(mode, ageGroup, indicator);
      return getDataRange(data, columnName);
    },
    [data, mode, indicator]
  );

  // Calculate unified data range across all age groups for consistent legend
  const unifiedDataRange = useMemo(() => {
    if (!data) return [0, 1];
    let min = Infinity;
    let max = -Infinity;
    AGE_GROUPS.forEach((ageGroup) => {
      const columnName = buildColumnName(mode, ageGroup, indicator);
      const [rangeMin, rangeMax] = getDataRange(data, columnName);
      if (rangeMin < min) min = rangeMin;
      if (rangeMax > max) max = rangeMax;
    });
    return [min === Infinity ? 0 : min, max === -Infinity ? 1 : max];
  }, [data, mode, indicator]);

  if (!data) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="text-6xl mb-4">🗺️</div>
          <p className="text-xl text-gray-600">Select a city to load data</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="flex-1 relative" 
      style={{ 
        width: '100%', 
        height: '100%', 
        backgroundColor: '#d1d5db',
        padding: '12px',
      }}
    >
      {/* Inner container with rounded corners */}
      <div className="w-full h-full relative rounded-lg overflow-hidden">
        {/* White background panels behind each map */}
        {AGE_GROUPS.map((_, index) => {
          const x = index * (PANEL_WIDTH + GAP_PERCENT);
          return (
            <div
              key={`bg-${index}`}
              className="absolute bg-white rounded-lg overflow-hidden z-0"
              style={{
                left: `${x}%`,
                top: 0,
                width: `${PANEL_WIDTH}%`,
                height: '100%',
              }}
            />
          );
        })}

        {/* Base maps (MapLibre) - one for each viewport */}
        {AGE_GROUPS.map((_, index) => {
          const x = index * (PANEL_WIDTH + GAP_PERCENT);
          const baseMapStyle = getBaseMapStyle(baseMap);
          return (
            <div
              key={`basemap-${index}`}
              className="absolute rounded-lg overflow-hidden"
              style={{
                left: `${x}%`,
                top: 0,
                width: `${PANEL_WIDTH}%`,
                height: '100%',
                zIndex: 0,
              }}
            >
              <Map
                mapLib={maplibregl}
                mapStyle={baseMapStyle}
                longitude={viewState.longitude}
                latitude={viewState.latitude}
                zoom={viewState.zoom}
                pitch={viewState.pitch}
                bearing={viewState.bearing}
                minZoom={viewState.minZoom}
                maxZoom={viewState.maxZoom}
                // Smooth transitions to match Deck.gl
                transitionDuration={viewState.transitionDuration || 0}
                transitionEasing={viewState.transitionEasing}
                style={{
                  width: '100%',
                  height: '100%',
                }}
                // Disable all map interactions - Deck.gl handles everything
                interactive={false}
                touchZoom={false}
                touchRotate={false}
                touchPitch={false}
                dragPan={false}
                dragRotate={false}
                scrollZoom={false}
                doubleClickZoom={false}
                keyboard={false}
                boxZoom={false}
                // Optimize rendering
                reuseMaps={true}
                // Hide attribution for cleaner look (can be enabled if needed)
                attributionControl={false}
              />
            </div>
          );
        })}

        {/* DeckGL maps */}
        <DeckGL
          views={views}
          viewState={viewState}
          onViewStateChange={handleViewStateChange}
          layers={layers}
          layerFilter={layerFilter}
          controller={true}
          getTooltip={getTooltip}
          parameters={{
            clearColor: BACKGROUND_COLOR,
            depthTest: true,
            blend: true,
          }}
          style={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            zIndex: 1,
            overflow: 'hidden',
          }}
        />

        {/* Border overlays for each map viewport */}
        {AGE_GROUPS.map((_, index) => {
          const x = index * (PANEL_WIDTH + GAP_PERCENT);
          return (
            <div
              key={`border-${index}`}
              className="absolute z-10 border border-black rounded-lg pointer-events-none"
              style={{
                left: `${x}%`,
                top: 0,
                width: `${PANEL_WIDTH}%`,
                height: '100%',
              }}
            />
          );
        })}

        {/* Titles and Legends for each panel */}
        {AGE_GROUPS.map((ageGroup, index) => {
          const x = index * (PANEL_WIDTH + GAP_PERCENT);
          const panelCenter = x + PANEL_WIDTH / 2;
          const panelLeft = x;
          
          return (
            <React.Fragment key={ageGroup}>
              {/* Title */}
              <div
                className="absolute top-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg shadow z-20"
                style={{
                  left: `${panelCenter}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                <h2 className="text-sm font-bold text-gray-800">{ageGroup}</h2>
              </div>

              {/* Legend for each panel - spans full width */}
              <div 
                className="absolute bottom-3 z-20"
                style={{
                  left: `${panelLeft}%`,
                  width: `${PANEL_WIDTH}%`,
                  paddingLeft: '10px',
                  paddingRight: '10px',
                }}
              >
                <div className="px-3 py-2 w-full">
                  <Legend
                    colorPalette={colorPalette}
                    dataRange={getDataRangeForAgeGroup(ageGroup)}
                    title={indicator}
                  />
                </div>
              </div>
            </React.Fragment>
          );
        })}

        {/* Floating Base Map Control */}
        <BaseMapControl
          currentBaseMap={baseMap}
          onBaseMapChange={onBaseMapChange}
        />

        {/* Info button */}
        <button
          className="absolute bottom-3 right-3 w-7 h-7 bg-white/95 backdrop-blur-sm 
                     rounded-full shadow flex items-center justify-center 
                     hover:bg-gray-100 transition-colors z-20"
          title="Information"
        >
          <span className="text-gray-600 text-sm font-bold">i</span>
        </button>
      </div>
    </div>
  );
};

export default MapContainer;

