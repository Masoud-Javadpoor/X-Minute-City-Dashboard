import { load } from '@loaders.gl/core';
import { ParquetLoader } from '@loaders.gl/parquet';
import wkx from 'wkx';
import { Buffer } from 'buffer';

// Make Buffer available globally for wkx
window.Buffer = Buffer;

/**
 * Loads and parses a Parquet file to GeoJSON format
 * @param {string} filePath - Path to the parquet file
 * @returns {Promise<Object>} GeoJSON FeatureCollection
 */
export const loadParquetData = async (filePath) => {
  try {
    // Load parquet file with binary preservation
    // IMPORTANT: preserveBinary must be true to keep geometry as binary (WKB)
    // This explicitly tells loaders.gl: "This file contains binary geometry data, read it correctly"
    const data = await load(filePath, ParquetLoader, {
      parquet: {
        preserveBinary: true, // CRITICAL: Preserve binary data - don't convert to string
        // When preserveBinary is true, binary columns (like WKB geometry) 
        // will be returned as Uint8Array or ArrayBuffer instead of strings
      },
    });

    // If it's already GeoJSON format, return it
    if (data && data.type === 'FeatureCollection') {
      return data;
    }
    
    // Otherwise, convert to GeoJSON
    const geojson = convertToGeoJSON(data);
    
    return geojson;
  } catch (error) {
    console.error('Error loading parquet file:', error);
    throw error;
  }
};

/**
 * Converts Parquet data to GeoJSON FeatureCollection
 * @param {Object} data - Raw parquet data
 * @returns {Object} GeoJSON FeatureCollection
 */
const convertToGeoJSON = (data) => {
  if (!data) {
    throw new Error('Invalid parquet data structure');
  }

  const features = [];
  let numRows = 0;

  try {
    // Helper to handle both single feature and array of features
    const addFeatures = (result) => {
      if (!result) return;
      if (Array.isArray(result)) {
        features.push(...result);
      } else {
        features.push(result);
      }
    };

    // Method 1: Direct array
    if (Array.isArray(data)) {
      numRows = data.length;
      for (let i = 0; i < numRows; i++) {
        addFeatures(processRow(data[i]));
      }
    }
    // Method 2: Apache Arrow table (loaders.gl returns this)
    else if (data.numRows !== undefined) {
      numRows = data.numRows;
      
      const schema = data.schema;
      const columns = {};
      for (const field of schema.fields) {
        columns[field.name] = data.getChild(field.name);
      }
      
      for (let i = 0; i < numRows; i++) {
        const row = {};
        
        for (const fieldName in columns) {
          const columnData = columns[fieldName];
          if (columnData) {
            let value = columnData.get(i);
            
            // Special handling for geometry column - preserve binary data
            // This is critical: geometry contains WKB binary data that must be preserved
            if (fieldName === 'geometry' || fieldName.toLowerCase().includes('geometry')) {
              // Arrow table with preserveBinary: true should return binary as TypedArray
              // Check for various binary types
              if (value instanceof Uint8Array) {
                // Perfect - already Uint8Array, keep as is
                row[fieldName] = value;
              } else if (value instanceof ArrayBuffer) {
                // ArrayBuffer - keep as is
                row[fieldName] = value;
              } else if (value && value.buffer && value.buffer instanceof ArrayBuffer) {
                // TypedArray (Int8Array, Int16Array, etc.) - convert to Uint8Array
                row[fieldName] = new Uint8Array(value.buffer, value.byteOffset || 0, value.byteLength || value.buffer.byteLength);
              } else if (value && typeof value === 'object' && value.toJSON) {
                // Arrow might wrap it - try toJSON
                const jsonValue = value.toJSON();
                if (jsonValue instanceof Uint8Array || jsonValue instanceof ArrayBuffer) {
                  row[fieldName] = jsonValue;
                } else if (jsonValue && jsonValue.buffer) {
                  row[fieldName] = new Uint8Array(jsonValue.buffer, jsonValue.byteOffset || 0, jsonValue.byteLength || jsonValue.buffer.byteLength);
                } else {
                  row[fieldName] = jsonValue;
                }
              } else {
                // Keep as is - might be string WKB (fallback)
                row[fieldName] = value;
              }
            }
            // For other columns, normal processing
            else {
              if (value && typeof value === 'object' && value.toJSON) {
                row[fieldName] = value.toJSON();
              } else {
                row[fieldName] = value;
              }
            }
          }
        }
        
        addFeatures(processRow(row));
      }
    }
    // Method 3: data.data array
    else if (data.data && Array.isArray(data.data)) {
      numRows = data.data.length;
      for (let i = 0; i < numRows; i++) {
        addFeatures(processRow(data.data[i]));
      }
    }
    // Method 4: Iterable with .get()
    else if (data.length !== undefined && data.get) {
      numRows = data.length;
      for (let i = 0; i < numRows; i++) {
        addFeatures(processRow(data.get(i)));
      }
    }
  } catch (error) {
    console.error('Error processing parquet data:', error);
    throw new Error(`Failed to convert parquet data: ${error.message}`);
  }

  return {
    type: 'FeatureCollection',
    features,
  };
};

/**
 * Process a single row into a GeoJSON feature
 * @param {Object} row - Row data
 * @returns {Object|null} GeoJSON feature or null
 */
const processRow = (row) => {
  if (!row) return null;
  
  let geometry = null;
  
  // Extract geometry - handle binary WKB data correctly
  if (row.geometry !== undefined && row.geometry !== null) {
    // Priority 1: Check if it's already a binary type (Uint8Array, ArrayBuffer, Buffer)
    // This happens when preserveBinary: true and geometry is WKB
    if (row.geometry instanceof Uint8Array || 
        row.geometry instanceof ArrayBuffer || 
        (typeof Buffer !== 'undefined' && Buffer.isBuffer && Buffer.isBuffer(row.geometry))) {
      try {
        // Convert to Buffer for wkx parsing
        let buffer;
        if (row.geometry instanceof ArrayBuffer) {
          buffer = Buffer.from(new Uint8Array(row.geometry));
        } else if (row.geometry instanceof Uint8Array) {
          buffer = Buffer.from(row.geometry);
        } else {
          buffer = row.geometry; // Already a Buffer
        }
        
        // Parse WKB binary geometry - this is the correct way to read binary geometry
        const wkbGeom = wkx.Geometry.parse(buffer);
        geometry = wkbGeom.toGeoJSON();
      } catch (error) {
        console.warn('WKB binary parse error:', error.message);
        return null;
      }
    }
    // Priority 2: Check if string contains WKB binary data
    else if (typeof row.geometry === 'string') {
      // Check if it looks like WKB (starts with \u0001 or \u0000)
      if (row.geometry.length > 0 && (row.geometry.charCodeAt(0) === 1 || row.geometry.charCodeAt(0) === 0)) {
        // It's WKB stored as string - convert back to binary correctly
        try {
          // Create a proper binary buffer from the string
          // Each character in the string represents a byte (0-255)
          const bytes = new Uint8Array(row.geometry.length);
          for (let i = 0; i < row.geometry.length; i++) {
            bytes[i] = row.geometry.charCodeAt(i) & 0xFF; // Ensure byte range 0-255
          }
          const buffer = Buffer.from(bytes);
          const wkbGeom = wkx.Geometry.parse(buffer);
          // Get GeoJSON directly from wkx - don't modify it
          geometry = wkbGeom.toGeoJSON();
        } catch (error) {
          console.warn('WKB string parse error:', error.message);
          return null;
        }
      } else {
        // It's actual WKT text
        geometry = parseWKT(row.geometry);
      }
    }
    // Priority 3: Try GeoJSON object - use as-is if valid
    else if (typeof row.geometry === 'object' && row.geometry.type && row.geometry.coordinates) {
      // Preserve original geometry structure
      geometry = row.geometry;
    }
    // Priority 4: Try nested object
    else if (typeof row.geometry === 'object') {
      geometry = extractGeometryFromObject(row.geometry);
    }
  }
  
  // No valid geometry found - minimal check only
  if (!geometry || !geometry.type || !geometry.coordinates) {
    return null;
  }
  
  // Extract properties (all non-geometry columns)
  const properties = {};
  for (const key in row) {
    if (key !== 'geometry') {
      properties[key] = row[key];
    }
  }
  
  // Return geometry as-is without modification - preserve original structure
  // Deck.gl GeoJsonLayer can handle Polygon, MultiPolygon, and other types natively
  return {
    type: 'Feature',
    geometry,
    properties,
  };
};

/**
 * Clean and validate GeoJSON geometry
 * @param {Object} geom - Geometry object
 * @returns {Object|null} Cleaned geometry
 */
const cleanGeometry = (geom) => {
  if (!geom || !geom.type) return null;
  
  // Handle Polygon
  if (geom.type === 'Polygon') {
    if (!geom.coordinates || !Array.isArray(geom.coordinates)) {
      return null;
    }
    
    // Clean coordinate rings
    const cleanedCoords = [];
    
    for (let ringIdx = 0; ringIdx < geom.coordinates.length; ringIdx++) {
      const ring = geom.coordinates[ringIdx];
      
      if (!Array.isArray(ring)) {
        continue;
      }
      
      const cleanedRing = [];
      const seenCoords = new Set(); // Track coordinates to avoid duplicates
      
      for (let i = 0; i < ring.length; i++) {
        const coord = ring[i];
        
        if (!Array.isArray(coord) || coord.length < 2) {
          continue;
        }
        
        let lng = coord[0];
        let lat = coord[1];
        
        // Handle nested arrays or objects
        if (typeof lng === 'object' && lng !== null) {
          lng = lng.value !== undefined ? lng.value : (Array.isArray(lng) ? lng[0] : null);
        }
        if (typeof lat === 'object' && lat !== null) {
          lat = lat.value !== undefined ? lat.value : (Array.isArray(lat) ? lat[1] : null);
        }
        
        // Convert to numbers
        lng = Number(lng);
        lat = Number(lat);
        
        // Validate coordinates
        if (isNaN(lng) || isNaN(lat) || 
            !isFinite(lng) || !isFinite(lat) ||
            lng < -180 || lng > 180 || 
            lat < -90 || lat > 90) {
          continue;
        }
        
        // Round to reasonable precision to avoid floating point issues
        lng = Math.round(lng * 1e6) / 1e6;
        lat = Math.round(lat * 1e6) / 1e6;
        
        // Create coordinate key to check for duplicates
        const coordKey = `${lng},${lat}`;
        
        // Skip if this exact coordinate was just added (avoid consecutive duplicates)
        if (cleanedRing.length > 0) {
          const lastCoord = cleanedRing[cleanedRing.length - 1];
          if (lastCoord[0] === lng && lastCoord[1] === lat) {
            continue;
          }
        }
        
        cleanedRing.push([lng, lat]);
        seenCoords.add(coordKey);
      }
      
      // Remove duplicates at the end (if ring has same start/end but also other duplicates)
      if (cleanedRing.length > 1) {
        const deduplicated = [cleanedRing[0]];
        for (let i = 1; i < cleanedRing.length; i++) {
          const prev = deduplicated[deduplicated.length - 1];
          const curr = cleanedRing[i];
          if (prev[0] !== curr[0] || prev[1] !== curr[1]) {
            deduplicated.push(curr);
          }
        }
        cleanedRing.length = 0;
        cleanedRing.push(...deduplicated);
      }
      
      // Polygon ring must have at least 4 points (last = first)
      // If it doesn't, close the ring if we have at least 3 points
      if (cleanedRing.length >= 3) {
        // Check if ring is closed
        const first = cleanedRing[0];
        const last = cleanedRing[cleanedRing.length - 1];
        const isClosed = Math.abs(first[0] - last[0]) < 1e-9 && Math.abs(first[1] - last[1]) < 1e-9;
        
        if (!isClosed) {
          // Close the ring
          cleanedRing.push([first[0], first[1]]);
        }
        
        // Ensure we have at least 4 points (including the closing point)
        if (cleanedRing.length >= 4) {
          cleanedCoords.push(cleanedRing);
        }
      }
    }
    
    if (cleanedCoords.length === 0) {
      return null;
    }
    
    return {
      type: 'Polygon',
      coordinates: cleanedCoords
    };
  }
  
  return geom;
};

/**
 * Extract geometry from various object formats
 * @param {Object} obj - Object that might contain geometry
 * @returns {Object|null} Geometry object
 */
const extractGeometryFromObject = (obj) => {
  // Check if it has coordinates directly - preserve original structure
  if (obj.coordinates && Array.isArray(obj.coordinates) && obj.type) {
    return {
      type: obj.type,
      coordinates: obj.coordinates
    };
  }
  
  // Check for nested structure
  if (obj.value && obj.value.coordinates && obj.value.type) {
    return {
      type: obj.value.type,
      coordinates: obj.value.coordinates
    };
  }
  
  return null;
};

/**
 * Improved WKT parser for Polygon geometries
 * @param {string} wkt - WKT string
 * @returns {Object} GeoJSON geometry
 */
const parseWKT = (wkt) => {
  if (!wkt || typeof wkt !== 'string' || wkt.trim().length === 0) {
    return null;
  }
  
  wkt = wkt.trim();

  try {
    // Try to use wkx library
    try {
      const geom = wkx.Geometry.parse(wkt);
      return geom.toGeoJSON();
    } catch (e) {
      // Fall through to manual parsing
    }

    // Manual parsing for POLYGON
    if (!wkt.toUpperCase().includes('POLYGON')) {
      return null;
    }

    // Remove POLYGON wrapper
    let coords = wkt
      .replace(/POLYGON\s*\(\(/i, '')
      .replace(/\)\)\s*$/, '')
      .trim();

    if (!coords) {
      return null;
    }

    // Parse coordinate pairs
    const points = coords.split(',').map((pair) => {
      const parts = pair.trim().split(/\s+/);
      if (parts.length >= 2) {
        const lng = Number(parts[0]);
        const lat = Number(parts[1]);
        if (!isNaN(lng) && !isNaN(lat)) {
          return [lng, lat];
        }
      }
      return null;
    }).filter(p => p !== null);

    if (points.length < 4) {
      return null;
    }

    return {
      type: 'Polygon',
      coordinates: [points],
    };
  } catch (error) {
    return null;
  }
};

/**
 * Cache for loaded data to avoid reloading
 */
const dataCache = new Map();

/**
 * Loads data with caching
 * @param {string} filePath - Path to parquet file
 * @returns {Promise<Object>} GeoJSON FeatureCollection
 */
export const loadParquetDataCached = async (filePath) => {
  if (dataCache.has(filePath)) {
    return dataCache.get(filePath);
  }

  const data = await loadParquetData(filePath);
  dataCache.set(filePath, data);
  return data;
};

/**
 * Clears the data cache
 */
export const clearCache = () => {
  dataCache.clear();
};

