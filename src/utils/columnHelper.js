/**
 * Generates the column name based on the dashboard state
 * @param {string} time - 'FMC' for 15-minute or 'TMC' for 20-minute
 * @param {string} ageGroup - 'Children', 'Adult', or 'Senior'
 * @param {string} indicator - e.g., 'Accessibility', 'Diversity', 'XMCI'
 * @returns {string} Column name like 'FMC_Children_Accessibility'
 */
export const buildColumnName = (time, ageGroup, indicator) => {
  return `${time}_${ageGroup}_${indicator}`;
};

/**
 * Extracts unique indicators from parquet data columns using distributed sampling
 * This approach samples evenly across the entire dataset to handle cases where
 * the first rows might contain null properties (e.g., ocean or empty borders)
 * @param {Object} data - GeoJSON feature collection
 * @returns {Array} List of unique indicators
 */
export const extractIndicators = (data) => {
  if (!data || !data.features || data.features.length === 0) {
    return ['Accessibility', 'Diversity', 'XMCI'];
  }

  const allKeys = new Set();
  const samplesCount = 50;
  const step = Math.max(1, Math.floor(data.features.length / samplesCount));

  // Distributed sampling: check samples spread evenly across the entire dataset
  for (let i = 0; i < data.features.length; i += step) {
    const feature = data.features[i];
    if (feature && feature.properties) {
      // Collect all keys from this sample
      Object.keys(feature.properties).forEach((key) => {
        allKeys.add(key);
      });
    }
  }

  // Extract indicators from collected keys
  const indicators = new Set();
  Array.from(allKeys).forEach((key) => {
    if (key.includes('_')) {
      const parts = key.split('_');
      if (parts.length >= 3) {
        // Extract the indicator (everything after the second underscore)
        // Format: <Time>_<AgeGroup>_<Indicator>
        const indicator = parts.slice(2).join('_');
        indicators.add(indicator);
      }
    }
  });

  // Return sorted list, or fallback to defaults if no indicators found
  const result = Array.from(indicators).sort();
  return result.length > 0 ? result : ['Accessibility', 'Diversity', 'XMCI'];
};

/**
 * Gets the data range for a specific column
 * @param {Object} data - GeoJSON feature collection
 * @param {string} columnName - Column to analyze
 * @returns {Array} [min, max] values
 */
export const getDataRange = (data, columnName) => {
  if (!data || !data.features) return [0, 1];

  const values = data.features
    .map((f) => f.properties[columnName])
    .filter((v) => v !== null && v !== undefined && !isNaN(v));

  if (values.length === 0) return [0, 1];

  return [Math.min(...values), Math.max(...values)];
};

