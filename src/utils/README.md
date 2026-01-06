<h1 align="center">Utilities Directory</h1>

This directory contains helper functions and utilities for data processing, color scaling, and data loading.

---

# 1. File Overview

## 1.1. Utility Files

- **`dataLoader.js`**: Loads and parses GeoParquet files
- **`columnHelper.js`**: Builds column names and extracts metadata
- **`colorScales.js`**: Creates color scales for visualization
- **`cityList.js`**: City metadata and file paths

---

# 2. Utility Descriptions

## 2.1. dataLoader.js

**Purpose**: Load GeoParquet files and convert to GeoJSON

### Functions

#### `loadParquetData(filePath)`

Loads a Parquet file and converts to GeoJSON FeatureCollection.

**Parameters**:
- `filePath` (string): Path to .parquet file

**Returns**: Promise<Object> - GeoJSON FeatureCollection

**Example**:
```javascript
const data = await loadParquetData('/Cities/dhaka.parquet');
console.log(data.features.length); // Number of hexagons
```

#### `loadParquetDataCached(filePath)`

Same as `loadParquetData` but with in-memory caching.

**Benefits**:
- Avoids reloading the same file
- Faster city switching
- Reduces network requests

**Example**:
```javascript
// First call: loads from file
const data1 = await loadParquetDataCached('/Cities/tokyo.parquet');

// Second call: uses cache (instant)
const data2 = await loadParquetDataCached('/Cities/tokyo.parquet');
```

#### `clearCache()`

Clears the data cache.

**Use Case**: Call when memory usage is high or when you want to force reload.

### Internal Functions

#### `convertToGeoJSON(data)`

Converts raw Parquet data structure to GeoJSON format.

#### `parseWKT(wkt)`

Parses Well-Known Text (WKT) geometry to GeoJSON Polygon.

---

## 2.2. columnHelper.js

**Purpose**: Generate column names and extract metadata from data

### Functions

#### `buildColumnName(time, ageGroup, indicator)`

Constructs the column name string based on dashboard state.

**Parameters**:
- `time` (string): 'FMC' or 'TMC'
- `ageGroup` (string): 'Children', 'Adult', or 'Senior'
- `indicator` (string): Indicator name

**Returns**: string - Column name

**Example**:
```javascript
const col = buildColumnName('FMC', 'Children', 'Accessibility');
// Returns: 'FMC_Children_Accessibility'
```

**Critical Function**: This is the core logic that maps UI state to data columns.

#### `extractIndicators(data)`

Extracts unique indicator names from GeoJSON data.

**Parameters**:
- `data` (object): GeoJSON FeatureCollection

**Returns**: Array<string> - Sorted list of indicators

**How It Works**:
1. Examines first feature's properties
2. Parses column names by splitting on `_`
3. Extracts indicator portion (after 2nd underscore)
4. Returns unique, sorted list

**Example**:
```javascript
const indicators = extractIndicators(geojsonData);
// Returns: ['Accessibility', 'Diversity', 'XMCI', 'Z_Accessibility', 'Z_Diversity']
```

#### `getDataRange(data, columnName)`

Finds the min/max values for a specific column.

**Parameters**:
- `data` (object): GeoJSON FeatureCollection
- `columnName` (string): Column to analyze

**Returns**: Array<number> - [min, max]

**Example**:
```javascript
const range = getDataRange(data, 'FMC_Adult_Diversity');
// Returns: [-2.5, 3.2]
```

**Use Case**: Needed for color scale domain calculation.

---

## 2.3. colorScales.js

**Purpose**: Create color scales for data visualization

### Constants

#### `COLOR_PALETTES`

Object mapping palette names to D3 interpolator functions.

**Available Palettes**:
- Viridis (purple-yellow)
- Magma (purple-white)
- Plasma (purple-pink)
- Inferno (black-yellow)
- Turbo (rainbow)
- RdYlGn (red-yellow-green)
- RdBu (red-blue diverging)
- PuOr (purple-orange diverging)
- PRGn (purple-green diverging)

### Functions

#### `createColorScale(paletteName, domain)`

Creates a color scale function that maps values to RGBA colors.

**Parameters**:
- `paletteName` (string): Name of color palette
- `domain` (array): [min, max] data range

**Returns**: Function - Maps value to [r, g, b, a] array

**Example**:
```javascript
const colorScale = createColorScale('Viridis', [0, 10]);
const color = colorScale(5);
// Returns: [253, 231, 37, 180] (RGBA)
```

**Features**:
- Handles null/undefined values (returns gray)
- Adds opacity (alpha = 180)
- Uses D3's sequential scales

#### `getLegendColors(paletteName, steps)`

Generates an array of colors for legend display.

**Parameters**:
- `paletteName` (string): Palette name
- `steps` (number): Number of color steps (default: 5)

**Returns**: Array<string> - Array of hex color strings

**Example**:
```javascript
const colors = getLegendColors('Magma', 5);
// Returns: ['#000004', '#711F81', '#F1605D', '#FCCE7E', '#FBFCBF']
```

#### `hexToRgb(hex)`

Internal function to convert hex color to RGB array.

---

## 2.4. cityList.js

**Purpose**: City metadata and file path management

### Constants

#### `CITIES`

Array of city objects with display names and file names.

**Structure**:
```javascript
{ name: 'Display Name', file: 'filename.parquet' }
```

**Example**:
```javascript
{ name: 'Tokyo', file: 'tokyo.parquet' }
```

### Functions

#### `getCityFilePath(cityName)`

Converts city display name to file path.

**Parameters**:
- `cityName` (string): City display name

**Returns**: string - Full path to parquet file

**Example**:
```javascript
const path = getCityFilePath('Tokyo');
// Returns: '/Cities/tokyo.parquet'
```

---

# 3. Usage Patterns

## 3.1. Loading City Data

```javascript
import { loadParquetDataCached } from './utils/dataLoader';
import { getCityFilePath } from './utils/cityList';

const city = 'Tokyo';
const filePath = getCityFilePath(city);
const data = await loadParquetDataCached(filePath);
```

## 3.2. Building Column Names

```javascript
import { buildColumnName } from './utils/columnHelper';

const mode = 'FMC';          // 15-minute
const ageGroup = 'Children';
const indicator = 'Accessibility';

const columnName = buildColumnName(mode, ageGroup, indicator);
// Use this to access: data.properties[columnName]
```

## 3.3. Creating Color Scales

```javascript
import { createColorScale, getDataRange } from './utils/colorScales';
import { getDataRange } from './utils/columnHelper';

const columnName = 'FMC_Adult_Diversity';
const dataRange = getDataRange(data, columnName);
const colorScale = createColorScale('Viridis', dataRange);

// Use in layer:
getFillColor: d => colorScale(d.properties[columnName])
```

---

# 4. Data Flow Example

Complete flow from user interaction to visualization:

```javascript
// 1. User selects city
const city = 'Tokyo';

// 2. Get file path
const filePath = getCityFilePath(city);

// 3. Load data
const data = await loadParquetDataCached(filePath);

// 4. Extract available indicators
const indicators = extractIndicators(data);

// 5. Build column name
const columnName = buildColumnName('FMC', 'Children', 'Accessibility');

// 6. Get data range
const range = getDataRange(data, columnName);

// 7. Create color scale
const colorScale = createColorScale('Viridis', range);

// 8. Apply to layer
const layer = new GeoJsonLayer({
  data,
  getFillColor: d => colorScale(d.properties[columnName])
});
```

---

# 5. Adding New Utilities

## 5.1. Create New Utility File

```javascript
// src/utils/myUtility.js

/**
 * Description of utility
 */
export const myFunction = (param1, param2) => {
  // Implementation
  return result;
};
```

## 5.2. Import and Use

```javascript
import { myFunction } from './utils/myUtility';

const result = myFunction(value1, value2);
```

## 5.3. Update Documentation

Add description to this README.md file.

---

# 6. Performance Considerations

## 6.1. Caching Strategy

- **loadParquetDataCached**: Caches loaded data in memory
- **Trade-off**: Memory usage vs. speed
- **Recommendation**: For 50 cities, cache is beneficial

## 6.2. Memoization

Consider memoizing expensive calculations:
```javascript
const colorScale = useMemo(
  () => createColorScale(palette, range),
  [palette, range]
);
```

## 6.3. Data Processing

- Extract indicators once per dataset
- Pre-calculate data ranges
- Avoid processing in render loop

---

# 7. Error Handling

## 7.1. Data Loading Errors

```javascript
try {
  const data = await loadParquetData(filePath);
} catch (error) {
  console.error('Failed to load data:', error);
  // Handle error (show message to user)
}
```

## 7.2. Missing Columns

```javascript
const value = feature.properties[columnName];
if (value === null || value === undefined) {
  // Use default color or skip
}
```

## 7.3. Invalid Data Ranges

```javascript
const range = getDataRange(data, columnName);
if (range[0] === range[1]) {
  // All values are the same
  // Use default range or show warning
}
```

---

# 8. Testing Utilities

## 8.1. Manual Testing

```javascript
// In browser console:
import { buildColumnName } from './utils/columnHelper';

console.log(buildColumnName('FMC', 'Adult', 'Diversity'));
// Should output: 'FMC_Adult_Diversity'
```

## 8.2. Validation

```javascript
// Check data structure
console.log(data.type); // Should be 'FeatureCollection'
console.log(data.features.length); // Number of features
console.log(Object.keys(data.features[0].properties)); // Column names
```

---

# 9. Common Issues

## 9.1. Column Not Found

**Problem**: `data.properties[columnName]` is undefined

**Solutions**:
- Verify column naming convention
- Check that time/ageGroup/indicator values are correct
- Inspect actual column names in data

## 9.2. Color Scale Issues

**Problem**: All polygons same color

**Solutions**:
- Check data range is valid (not [0, 0])
- Verify values are numbers, not strings
- Test color scale with known values

## 9.3. File Loading Failures

**Problem**: Parquet file won't load

**Solutions**:
- Check file path is correct
- Verify file exists in Cities/ directory
- Check browser console for CORS errors

---

# 10. Related Documentation

- See main `README.md` for project overview
- See `../components/README.md` for component details
- D3-scale docs: https://github.com/d3/d3-scale
- Loaders.gl docs: https://loaders.gl

