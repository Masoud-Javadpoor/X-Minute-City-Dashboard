<h1 align="center">X-Minute City Dashboard</h1>

<p align="center">
  <strong>High-Performance Geospatial Visualization Dashboard for Urban Accessibility Analysis</strong>
</p>

---

# 1. Project Overview

This dashboard visualizes urban accessibility metrics for the "X-Minute City" concept across 50 global cities. It displays three synchronized map views (Children, Adult, Senior) side-by-side, allowing comparison of accessibility patterns across different age groups.

## 1.1. Key Features

- **Triple Synchronized Views**: Three side-by-side maps showing Children, Adult, and Senior accessibility simultaneously
- **High-Performance Rendering**: Uses Deck.gl with WebGL for smooth visualization of 20K-500K polygons
- **Dynamic Data Visualization**: Switch between 15-minute and 20-minute city modes instantly
- **Multiple Indicators**: View Accessibility, Diversity, Z-scores, and composite XMCI metrics
- **Customizable Color Scales**: Choose from 9 different color palettes (Viridis, Magma, RdBu, etc.)
- **50 Global Cities**: Analyze data from cities across 6 continents

## 1.2. Tech Stack

- **Frontend Framework**: React 18 + Vite
- **Map Engine**: Deck.gl 9.0 (WebGL) + MapLibre GL
- **Data Format**: GeoParquet (efficient compressed geospatial data)
- **Data Loader**: @loaders.gl/parquet
- **Styling**: Tailwind CSS
- **Color Scales**: D3-scale + D3-scale-chromatic

---

# 2. Project Structure

```
X_Minute_City_Dashboard/
├── Cities/                    # GeoParquet data files (50 cities)
│   ├── adelaide.parquet
│   ├── dhaka.parquet
│   ├── tokyo.parquet
│   └── ...
├── src/
│   ├── components/           # React components
│   │   ├── TopBar.jsx       # Main control bar
│   │   ├── MapContainer.jsx # Triple-view map visualization
│   │   ├── Legend.jsx       # Color scale legend
│   │   ├── Dropdown.jsx     # Reusable dropdown
│   │   └── ModeToggle.jsx   # 15/20-minute mode toggle
│   ├── utils/               # Utility functions
│   │   ├── dataLoader.js    # Parquet file loader
│   │   ├── columnHelper.js  # Column name builder
│   │   ├── colorScales.js   # Color palette functions
│   │   └── cityList.js      # City metadata
│   ├── App.jsx              # Main application
│   ├── main.jsx             # Entry point
│   └── index.css            # Global styles
├── package.json             # Dependencies
├── vite.config.js           # Vite configuration
├── tailwind.config.js       # Tailwind configuration
└── index.html               # HTML template
```

---

# 3. Data Architecture

## 3.1. Column Naming Convention

All data follows a strict naming pattern: `<Time>_<AgeGroup>_<Indicator>`

**Example**: `FMC_Children_Accessibility`

- **Time**: `FMC` (15-Minute City) or `TMC` (20-Minute City)
- **AgeGroup**: `Children`, `Adult`, `Senior`
- **Indicator**: `Accessibility`, `Diversity`, `Z_Accessibility`, `Z_Diversity`, `XMCI`

## 3.2. GeoParquet Files

Each city's `.parquet` file contains:
- **Geometry**: Hexagonal grid polygons (H3 resolution)
- **Properties**: Multiple columns following the naming convention above
- **Size**: 20,000 to 500,000 polygons per city

---

# 4. Installation & Setup

## 4.1. Prerequisites

- Node.js 18+ and npm/yarn
- Modern browser with WebGL support

## 4.2. Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 4.3. Development Server

The dashboard will be available at: `http://localhost:3050`

---

# 5. Usage Guide

## 5.1. Controls

1. **City Dropdown**: Select one of 50 cities to load data
2. **Show Dropdown**: Choose the indicator to visualize
3. **Map Color Dropdown**: Select color palette
4. **Mode Buttons**: Toggle between 15-minute and 20-minute city modes

## 5.2. Map Interaction

- **Pan**: Click and drag
- **Zoom**: Scroll wheel or pinch gesture
- **Hover**: See detailed values for each hexagon
- **Synchronization**: All three maps pan/zoom together

---

# 6. Performance Optimizations

## 6.1. Single Data Load

The dashboard loads each Parquet file only once, then uses the same data object for all three map layers. This reduces memory usage by 66%.

## 6.2. Update Triggers

Deck.gl layers use `updateTriggers` to re-render colors without reloading geometry when switching indicators or modes.

## 6.3. Caching

Previously loaded cities are cached in memory for instant switching.

## 6.4. WebGL Rendering

Deck.gl uses GPU-accelerated rendering to handle 500K+ polygons smoothly.

---

# 7. Customization

## 7.1. Adding New Cities

1. Place `.parquet` file in `Cities/` directory
2. Add entry to `src/utils/cityList.js`:
   ```javascript
   { name: 'New City', file: 'new_city.parquet' }
   ```

## 7.2. Adding Color Palettes

Edit `src/utils/colorScales.js`:
```javascript
import { interpolateYourPalette } from 'd3-scale-chromatic';

export const COLOR_PALETTES = {
  ...existing,
  YourPalette: interpolateYourPalette,
};
```

## 7.3. Modifying Indicators

Indicators are automatically extracted from your data columns. Ensure your Parquet files follow the naming convention.

---

# 8. Troubleshooting

## 8.1. Map Not Loading

- Check browser console for errors
- Ensure GeoParquet files are in `Cities/` directory
- Verify file paths in `cityList.js`

## 8.2. Performance Issues

- Reduce polygon count in source data
- Use simpler color palettes
- Check WebGL support in your browser

## 8.3. Data Not Displaying

- Verify column names follow `<Time>_<AgeGroup>_<Indicator>` pattern
- Check that geometry is valid GeoJSON/WKT format
- Inspect data in browser dev tools

---

# 9. Development Notes

## 9.1. Code Structure

- Components are functional with hooks
- State management via React useState/useEffect
- No external state library needed (lightweight approach)

## 9.2. Best Practices

- Single source of truth for data
- Minimal re-renders via memoization
- Clean separation of concerns (UI vs logic)

---

# 10. License & Credits

Developed for urban accessibility research at **Hiroshima University**.

**Academic Context**: This dashboard supports research on sustainable urban development, specifically analyzing the "15-minute and 20-minute city" concept across different age cohorts and cultural contexts.

---

# 11. Future Enhancements

- Export visualization as image
- Download filtered data as CSV
- Compare multiple cities side-by-side
- Time-series animation
- Statistical summary panels

