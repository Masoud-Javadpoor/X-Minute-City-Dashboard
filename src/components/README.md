<h1 align="center">Components Directory</h1>

This directory contains all React components for the dashboard UI.

---

# 1. Component Overview

## 1.1. File List

- **`TopBar.jsx`**: Main control bar with dropdowns and mode toggle
- **`MapContainer.jsx`**: Triple synchronized map visualization
- **`Legend.jsx`**: Color scale legend
- **`Dropdown.jsx`**: Reusable dropdown component
- **`ModeToggle.jsx`**: 15/20-minute mode selection buttons

---

# 2. Component Details

## 2.1. TopBar.jsx

**Purpose**: Main control panel for dashboard settings

**Props**:
- `mode` (string): Current mode ('FMC' or 'TMC')
- `onModeChange` (function): Mode change handler
- `city` (string): Selected city
- `onCityChange` (function): City change handler
- `indicator` (string): Current indicator
- `onIndicatorChange` (function): Indicator change handler
- `colorPalette` (string): Selected color palette
- `onColorPaletteChange` (function): Palette change handler
- `availableIndicators` (array): List of available indicators
- `loading` (boolean): Loading state

**Features**:
- Three dropdowns (City, Show, Map Color)
- Mode toggle buttons
- Branding (Hiroshima University logo)
- Loading indicator bar
- Notice text panel

**Layout**: Full-width bar at top of screen

## 2.2. MapContainer.jsx

**Purpose**: Core visualization component with three synchronized map views

**Props**:
- `data` (object): GeoJSON FeatureCollection
- `mode` (string): Current mode ('FMC' or 'TMC')
- `indicator` (string): Current indicator
- `colorPalette` (string): Color palette name

**Features**:
- Three side-by-side MapView instances
- Single shared viewState for synchronization
- Layer filtering to show correct age group in each view
- Dynamic color calculation based on indicator
- Hover tooltips
- Auto-centering on data bounds

**Performance Optimizations**:
- Single data object shared by all layers
- useMemo for layers and views
- updateTriggers for efficient re-renders
- MapLibre map reuse

**Architecture**:
```
MapContainer
├── DeckGL (controller)
│   ├── MapView[0] - Children
│   ├── MapView[1] - Adult
│   └── MapView[2] - Senior
├── Titles (absolute positioned)
├── Legends (absolute positioned)
└── Info button
```

## 2.3. Legend.jsx

**Purpose**: Displays color scale with value labels

**Props**:
- `colorPalette` (string): Palette name
- `dataRange` (array): [min, max] values
- `title` (string): Legend title

**Features**:
- 5-step color gradient
- Value labels at each step
- Transparent white background
- Bottom-left positioning

## 2.4. Dropdown.jsx

**Purpose**: Reusable dropdown selector

**Props**:
- `label` (string): Dropdown label
- `value` (string): Current value
- `options` (array): Array of options (strings or {value, label} objects)
- `onChange` (function): Change handler
- `className` (string, optional): Additional CSS classes

**Features**:
- Clean white background
- Hover states
- Focus ring
- Minimum width for consistency

## 2.5. ModeToggle.jsx

**Purpose**: Toggle between 15-minute and 20-minute city modes

**Props**:
- `mode` (string): Current mode ('FMC' or 'TMC')
- `onModeChange` (function): Mode change handler

**Features**:
- Two buttons (15-minute, 20-minute)
- Active state highlighting (blue)
- Smooth transitions

---

# 3. Component Relationships

## 3.1. Parent-Child Structure

```
App
├── TopBar
│   ├── Dropdown (reused 3 times)
│   └── ModeToggle
└── MapContainer
    └── Legend (reused 3 times)
```

## 3.2. Data Flow

1. User interacts with **TopBar** controls
2. **TopBar** calls handler functions passed from **App**
3. **App** updates state
4. **MapContainer** receives new props
5. **MapContainer** re-renders with updated visualization

---

# 4. Styling Approach

## 4.1. Tailwind CSS

All components use Tailwind utility classes for styling:
- Consistent spacing and sizing
- Responsive design patterns
- Hover and focus states
- Clean, modern aesthetic

## 4.2. Color Scheme

- **Primary**: Blue (`bg-blue-600`)
- **Background**: White (`bg-white`)
- **Text**: Gray scale (`text-gray-700`, `text-gray-600`)
- **Borders**: Light gray (`border-gray-300`)

## 4.3. Common Patterns

- Rounded corners: `rounded-md`, `rounded-lg`
- Shadows: `shadow-sm`, `shadow-lg`
- Transitions: `transition-colors`, `transition-all`
- Backdrop blur: `backdrop-blur-sm`

---

# 5. Deck.gl Integration

## 5.1. MapContainer Architecture

**Key Concepts**:

1. **Multiple Views**: Deck.gl supports multiple viewport instances
2. **Layer Filtering**: `layerFilter` callback determines which layer shows in which view
3. **Shared ViewState**: Single state object syncs all views
4. **Controller**: Each MapView has its own controller

## 5.2. Layer Configuration

```javascript
new GeoJsonLayer({
  id: 'hexagons-Children',
  data: geojsonData,
  getFillColor: d => colorScale(d.properties[columnName]),
  updateTriggers: {
    getFillColor: [mode, indicator, colorPalette]
  },
  layerFilter: ({ viewport, layer }) => {
    // Match layer to viewport
  }
})
```

## 5.3. View Synchronization

```javascript
const views = [
  new MapView({ id: 'view-0', x: '0%', width: '33.33%' }),
  new MapView({ id: 'view-1', x: '33.33%', width: '33.33%' }),
  new MapView({ id: 'view-2', x: '66.66%', width: '33.33%' })
];

const [viewState, setViewState] = useState({
  longitude: 0,
  latitude: 0,
  zoom: 10
});

// All views use the same viewState
```

---

# 6. Adding New Components

## 6.1. Template

```javascript
import React from 'react';

/**
 * Component description
 */
const MyComponent = ({ prop1, prop2 }) => {
  return (
    <div className="...">
      {/* Component content */}
    </div>
  );
};

export default MyComponent;
```

## 6.2. Best Practices

1. Add JSDoc comment at top
2. Use destructured props
3. Use functional components
4. Export as default
5. Keep components focused on single responsibility

---

# 7. Common Modifications

## 7.1. Change Map Base Style

In `MapContainer.jsx`:
```javascript
const MAP_STYLE = 'your-maplibre-style-url';
```

## 7.2. Adjust View Layout

In `MapContainer.jsx`, modify the `views` array:
```javascript
new MapView({
  id: 'view-0',
  x: '0%',      // Left position
  y: '0%',      // Top position
  width: '50%', // Width
  height: '100%' // Height
})
```

## 7.3. Customize Legend Position

In `MapContainer.jsx`, adjust the legend container styles:
```javascript
style={{
  left: `${(100 / 3) * index + 2}%`,
  bottom: '20px'
}}
```

---

# 8. Troubleshooting

## 8.1. Maps Not Syncing

- Check that all views use the same `viewState`
- Verify `onViewStateChange` handler updates state
- Ensure `controller: true` is set

## 8.2. Layers Not Rendering

- Check `layerFilter` logic
- Verify viewport IDs match
- Inspect layer `id` values

## 8.3. Performance Issues

- Use `updateTriggers` instead of recreating layers
- Memoize expensive calculations
- Check for unnecessary re-renders with React DevTools

---

# 9. Related Documentation

- See main `README.md` for project overview
- See `../utils/README.md` for utility functions
- Deck.gl docs: https://deck.gl
- MapLibre docs: https://maplibre.org

