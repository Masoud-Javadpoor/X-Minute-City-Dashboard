<h1 align="center">Project Structure Visualization</h1>

<p align="center">Complete directory layout and file relationships</p>

---

# 1. Complete Directory Tree

```
X_Minute_City_Dashboard/
│
├── Cities/                          # Geospatial data (50 cities)
│   ├── adelaide.parquet
│   ├── dhaka.parquet
│   ├── tokyo.parquet
│   └── ... (47 more cities)
│
├── src/                             # Source code
│   │
│   ├── components/                  # UI Components
│   │   ├── TopBar.jsx              # Main control bar
│   │   ├── MapContainer.jsx        # Triple map visualization
│   │   ├── Legend.jsx              # Color scale legend
│   │   ├── Dropdown.jsx            # Reusable dropdown
│   │   ├── ModeToggle.jsx          # Mode selection buttons
│   │   └── README.md               # Component documentation
│   │
│   ├── utils/                       # Helper functions
│   │   ├── dataLoader.js           # Parquet loader & cache
│   │   ├── columnHelper.js         # Column name builder
│   │   ├── colorScales.js          # D3 color scales
│   │   ├── cityList.js             # City metadata
│   │   └── README.md               # Utilities documentation
│   │
│   ├── App.jsx                      # Main app component
│   ├── main.jsx                     # React entry point
│   ├── index.css                    # Global styles + Tailwind
│   └── README.md                    # Source code documentation
│
├── package.json                     # Dependencies & scripts
├── package-lock.json                # Dependency lock file
├── vite.config.js                   # Vite configuration
├── tailwind.config.js               # Tailwind CSS config
├── postcss.config.js                # PostCSS config
├── .eslintrc.cjs                    # ESLint config
├── .gitignore                       # Git ignore rules
│
├── index.html                       # HTML template
│
├── README.md                        # Main documentation
├── QUICK_START.md                   # Getting started guide
└── PROJECT_STRUCTURE.md             # This file
```

---

# 2. File Sizes (Approximate)

```
Component Files:
- TopBar.jsx          ~2.5 KB
- MapContainer.jsx    ~8.0 KB  (complex Deck.gl logic)
- Legend.jsx          ~1.5 KB
- Dropdown.jsx        ~0.8 KB
- ModeToggle.jsx      ~0.6 KB

Utility Files:
- dataLoader.js       ~4.0 KB
- columnHelper.js     ~2.0 KB
- colorScales.js      ~3.0 KB
- cityList.js         ~2.5 KB

Main Files:
- App.jsx             ~4.5 KB
- main.jsx            ~0.3 KB
- index.css           ~0.8 KB

Config Files:
- package.json        ~1.5 KB
- vite.config.js      ~0.4 KB
- tailwind.config.js  ~0.3 KB

Documentation:
- README.md           ~15 KB
- QUICK_START.md      ~8 KB
- Component README    ~20 KB
- Utils README        ~18 KB

Data Files:
- Each .parquet       ~500KB - 15MB (varies by city)
```

---

# 3. Component Relationships

```
App.jsx (State Container)
   │
   ├─── TopBar.jsx (Controls)
   │       │
   │       ├─── Dropdown.jsx (City)
   │       ├─── Dropdown.jsx (Indicator)
   │       ├─── Dropdown.jsx (Color)
   │       └─── ModeToggle.jsx (15/20 min)
   │
   └─── MapContainer.jsx (Visualization)
           │
           ├─── DeckGL (WebGL Engine)
           │     │
           │     ├─── MapView[0] - Children
           │     │       └─── GeoJsonLayer
           │     │
           │     ├─── MapView[1] - Adult
           │     │       └─── GeoJsonLayer
           │     │
           │     └─── MapView[2] - Senior
           │             └─── GeoJsonLayer
           │
           ├─── Legend.jsx (Children)
           ├─── Legend.jsx (Adult)
           └─── Legend.jsx (Senior)
```

---

# 4. Data Flow

```
User Interaction
      │
      ↓
TopBar Component
      │
      ↓
Event Handler (App.jsx)
      │
      ↓
State Update (useState)
      │
      ├──→ dataLoader.js (if city changed)
      │         │
      │         ↓
      │    Load Parquet
      │         │
      │         ↓
      │    Convert to GeoJSON
      │         │
      │         ↓
      │    Update data state
      │
      ↓
MapContainer receives new props
      │
      ├──→ columnHelper.js (build column names)
      │
      ├──→ colorScales.js (create color function)
      │
      └──→ Deck.gl Layers (re-render)
              │
              ↓
         WebGL Rendering
```

---

# 5. Import Dependencies Graph

```
main.jsx
  └─── App.jsx
         ├─── TopBar.jsx
         │      ├─── Dropdown.jsx
         │      ├─── ModeToggle.jsx
         │      ├─── cityList.js
         │      └─── colorScales.js (COLOR_PALETTES)
         │
         ├─── MapContainer.jsx
         │      ├─── Legend.jsx
         │      │      └─── colorScales.js (getLegendColors)
         │      │
         │      ├─── columnHelper.js (buildColumnName, getDataRange)
         │      ├─── colorScales.js (createColorScale)
         │      ├─── @deck.gl/react (DeckGL)
         │      ├─── @deck.gl/layers (GeoJsonLayer)
         │      ├─── @deck.gl/core (MapView)
         │      └─── react-map-gl (Map)
         │
         ├─── dataLoader.js
         │      └─── @loaders.gl/parquet (ParquetLoader)
         │
         ├─── cityList.js (getCityFilePath)
         └─── columnHelper.js (extractIndicators)
```

---

# 6. State Management Flow

```
App.jsx State Variables:
┌─────────────────────────────────────────┐
│ • mode           [FMC / TMC]           │
│ • city           [city name]           │
│ • indicator      [metric name]         │
│ • colorPalette   [palette name]        │
│ • data           [GeoJSON]             │
│ • loading        [boolean]             │
│ • error          [string / null]       │
│ • availableIndicators [array]          │
└─────────────────────────────────────────┘
              │
              ↓
    Passed as Props to:
              │
    ├─────────┴─────────┐
    │                   │
TopBar              MapContainer
(controls)          (visualization)
```

---

# 7. Build Output Structure

After running `npm run build`, the `dist/` folder contains:

```
dist/
├── index.html              # Optimized HTML
├── assets/
│   ├── index-[hash].js    # Bundled JavaScript
│   ├── index-[hash].css   # Bundled CSS
│   └── ... (vendor chunks)
└── Cities/                 # Copy manually if needed
    └── *.parquet
```

---

# 8. Critical Files Explained

## 8.1. Entry Points

| File | Purpose | Imports |
|------|---------|---------|
| `index.html` | HTML template | Loads main.jsx |
| `main.jsx` | React entry | Renders App.jsx |
| `App.jsx` | Root component | All components & utils |

## 8.2. Configuration Files

| File | Purpose | Impact |
|------|---------|--------|
| `package.json` | Dependencies | Defines what to install |
| `vite.config.js` | Build settings | Port, plugins, optimization |
| `tailwind.config.js` | CSS utilities | Color theme, spacing |
| `postcss.config.js` | CSS processing | Tailwind integration |
| `.eslintrc.cjs` | Code linting | Code quality rules |

## 8.3. Core Logic Files

| File | Responsibility | Used By |
|------|----------------|---------|
| `dataLoader.js` | Load Parquet → GeoJSON | App.jsx |
| `columnHelper.js` | Build column names | MapContainer.jsx |
| `colorScales.js` | Create color functions | MapContainer.jsx, Legend.jsx |
| `cityList.js` | City metadata | App.jsx, TopBar.jsx |

---

# 9. Performance-Critical Files

Files that impact rendering performance:

1. **MapContainer.jsx** - Contains Deck.gl layer logic
   - Uses `useMemo` for layers
   - Uses `updateTriggers` for efficiency
   - Handles 500K+ polygons

2. **dataLoader.js** - Caching strategy
   - Caches loaded Parquet files
   - Prevents redundant loads

3. **colorScales.js** - Color computation
   - Pre-computed color scales
   - Efficient RGBA conversion

---

# 10. Modification Hotspots

Common places to edit for customization:

### Add New City
- **Edit**: `src/utils/cityList.js`
- **Add**: `Cities/yourcity.parquet`

### Change UI Colors
- **Edit**: `tailwind.config.js` (theme colors)
- **Edit**: `src/components/TopBar.jsx` (button styles)

### Add New Color Palette
- **Edit**: `src/utils/colorScales.js`
- **Import**: New D3 interpolator

### Modify Map Layout
- **Edit**: `src/components/MapContainer.jsx`
- **Change**: View x/y/width/height values

### Add New Indicator
- **Automatic**: Extracted from data
- **Fallback**: `src/App.jsx` (availableIndicators default)

---

# 11. File Dependencies Summary

```
Low-level (no internal deps):
  - cityList.js
  - colorScales.js

Mid-level (use low-level):
  - columnHelper.js
  - dataLoader.js
  - Dropdown.jsx
  - ModeToggle.jsx
  - Legend.jsx (uses colorScales.js)

High-level (use mid-level):
  - TopBar.jsx (uses cityList.js, colorScales.js, Dropdown, ModeToggle)
  - MapContainer.jsx (uses columnHelper.js, colorScales.js, Legend.jsx)

Top-level (orchestrator):
  - App.jsx (uses everything)
```

---

# 12. Webpack Bundle Analysis (Estimated)

```
Main Bundle:
  React + React-DOM          ~150 KB
  Deck.gl Core               ~300 KB
  Deck.gl Layers             ~100 KB
  MapLibre GL                ~400 KB
  Loaders.gl Parquet         ~200 KB
  D3 Scale                   ~50 KB
  Your Code                  ~30 KB
  ─────────────────────────
  Total (uncompressed)       ~1.2 MB
  Total (gzipped)            ~400 KB
```

---

# 13. Git Structure

Recommended `.git` workflow:

```
main (production-ready)
  ↑
  └── develop (active development)
        ↑
        ├── feature/city-selector
        ├── feature/export-image
        └── fix/color-scale-bug
```

---

# 14. Directory Purposes Summary

| Directory | Purpose | Frequency of Change |
|-----------|---------|---------------------|
| `Cities/` | Data storage | When adding cities |
| `src/components/` | UI elements | Medium (UI updates) |
| `src/utils/` | Helper logic | Low (stable utilities) |
| `node_modules/` | Dependencies | On npm install |
| `dist/` | Build output | Every build |

---

# 15. Quick Reference

**Where to find...**

- State management → `src/App.jsx`
- Map visualization → `src/components/MapContainer.jsx`
- Color palettes → `src/utils/colorScales.js`
- City list → `src/utils/cityList.js`
- Data loading → `src/utils/dataLoader.js`
- Column logic → `src/utils/columnHelper.js`
- Styling → Tailwind classes in components
- Config → Root directory (*.config.js files)

---

**This structure is designed for clarity, maintainability, and performance!** 🎯

