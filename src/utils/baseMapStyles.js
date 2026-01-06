/**
 * Base map style configurations
 */

// ESRI Light Gray Canvas (Raster service)
export const ESRI_LIGHT_GRAY_STYLE = {
  version: 8,
  sources: {
    'esri-gray': {
      type: 'raster',
      tiles: [
        'https://services.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'
      ],
      tileSize: 256,
      attribution: 'Esri, HERE, Garmin, FAO, NOAA, USGS, EPA'
    }
  },
  layers: [
    {
      id: 'esri-gray-layer',
      type: 'raster',
      source: 'esri-gray',
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

// Carto Positron (Light/Standard)
export const CARTO_POSITRON_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';

// Carto Dark Matter (Dark/Night)
export const CARTO_DARK_MATTER_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

/**
 * Base map options for dropdown and floating control
 */
export const BASE_MAP_OPTIONS = [
  {
    value: 'carto-positron',
    label: 'Light',
    displayLabel: 'Light',
    style: CARTO_POSITRON_STYLE
  },
  {
    value: 'carto-dark-matter',
    label: 'Dark',
    displayLabel: 'Dark',
    style: CARTO_DARK_MATTER_STYLE
  },
  {
    value: 'esri-light-gray',
    label: 'Gray',
    displayLabel: 'Gray',
    style: ESRI_LIGHT_GRAY_STYLE
  }
];

/**
 * Get base map style by value
 */
export const getBaseMapStyle = (value) => {
  const option = BASE_MAP_OPTIONS.find(opt => opt.value === value);
  return option ? option.style : CARTO_POSITRON_STYLE;
};

/**
 * Get base map option by value
 */
export const getBaseMapOption = (value) => {
  return BASE_MAP_OPTIONS.find(opt => opt.value === value) || BASE_MAP_OPTIONS[0];
};

