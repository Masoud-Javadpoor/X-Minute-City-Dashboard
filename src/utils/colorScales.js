import { scaleSequential, scaleLinear } from 'd3-scale';
import {
  interpolateViridis,
  interpolateMagma,
  interpolatePlasma,
  interpolateInferno,
  interpolateTurbo,
  interpolateRdYlGn,
  interpolateRdBu,
  interpolatePuOr,
  interpolatePRGn,
} from 'd3-scale-chromatic';

/**
 * Available color palettes for the dashboard
 */
export const COLOR_PALETTES = {
  Viridis: interpolateViridis,
  Magma: interpolateMagma,
  Plasma: interpolatePlasma,
  Inferno: interpolateInferno,
  Turbo: interpolateTurbo,
  RdYlGn: interpolateRdYlGn,
  RdBu: interpolateRdBu,
  PuOr: interpolatePuOr,
  PRGn: interpolatePRGn,
};

/**
 * Creates a color scale function
 * @param {string} paletteName - Name of the color palette
 * @param {Array} domain - [min, max] data range
 * @returns {Function} Function that maps values to RGBA colors
 */
export const createColorScale = (paletteName, domain) => {
  const interpolator = COLOR_PALETTES[paletteName] || interpolateViridis;
  const scale = scaleSequential(interpolator).domain(domain);

  return (value) => {
    if (value === null || value === undefined || isNaN(value)) {
      return [200, 200, 200, 100]; // Gray for null/undefined
    }

    const color = scale(value);
    const rgb = parseColorToRgb(color);
    return [...rgb, 200]; // Add opacity
  };
};

/**
 * Parses color string (hex or rgb) to RGB array
 * D3 interpolators can return different formats
 * @param {string} color - Color string (hex or rgb format)
 * @returns {Array} RGB values [r, g, b]
 */
const parseColorToRgb = (color) => {
  // Handle rgb() format from d3 interpolators
  if (color.startsWith('rgb')) {
    const match = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (match) {
      return [parseInt(match[1]), parseInt(match[2]), parseInt(match[3])];
    }
  }

  // Handle hex format
  let hex = color.replace(/^#/, '');

  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((char) => char + char)
      .join('');
  }

  const bigint = parseInt(hex, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;

  return [r, g, b];
};

/**
 * Get legend colors for a palette
 * @param {string} paletteName - Name of the color palette
 * @param {number} steps - Number of legend steps
 * @returns {Array} Array of color strings
 */
export const getLegendColors = (paletteName, steps = 5) => {
  const interpolator = COLOR_PALETTES[paletteName] || interpolateViridis;
  const colors = [];

  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    colors.push(interpolator(t));
  }

  return colors;
};

