<h1 align="center">Source Code Directory</h1>

This directory contains all the source code for the X-Minute City Dashboard application.

---

# 1. Directory Structure

## 1.1. Main Files

- **`main.jsx`**: Application entry point. Renders the root React component.
- **`App.jsx`**: Main application component. Manages global state (mode, city, indicator, color palette) and orchestrates data loading.
- **`index.css`**: Global CSS styles with Tailwind directives.

## 1.2. Subdirectories

- **`components/`**: Reusable React components for UI elements
- **`utils/`**: Helper functions and utilities for data processing

---

# 2. File Descriptions

## 2.1. main.jsx

- Entry point for the React application
- Mounts the App component to the DOM
- Imports global CSS

## 2.2. App.jsx

**Purpose**: Central state management and application logic

**State Variables**:
- `mode`: Current time mode ('FMC' or 'TMC')
- `city`: Selected city name
- `indicator`: Current indicator being visualized
- `colorPalette`: Selected color scheme
- `data`: Loaded GeoJSON data
- `loading`: Loading state
- `error`: Error messages
- `availableIndicators`: List of indicators available in current dataset

**Key Functions**:
- `handleModeChange()`: Switches between 15-minute and 20-minute modes
- `handleCityChange()`: Triggers data loading for new city
- `handleIndicatorChange()`: Updates visualization indicator
- `handleColorPaletteChange()`: Changes color scale

**Data Flow**:
1. User selects city → `useEffect` loads Parquet file
2. Data loaded → Extract indicators, update state
3. State changes → MapContainer re-renders with new colors

## 2.3. index.css

- Tailwind CSS directives (`@tailwind base/components/utilities`)
- Global resets and typography
- Custom scrollbar styles
- Full viewport sizing for root element

---

# 3. Component Architecture

## 3.1. Component Hierarchy

```
App
├── TopBar
│   ├── Dropdown (City)
│   ├── Dropdown (Indicator)
│   ├── Dropdown (Color)
│   └── ModeToggle
└── MapContainer
    ├── DeckGL
    │   ├── GeoJsonLayer (Children)
    │   ├── GeoJsonLayer (Adult)
    │   └── GeoJsonLayer (Senior)
    └── Legend (x3)
```

## 3.2. Data Flow

```
App (state) 
  ↓
TopBar (controls)
  ↓ (user interactions)
App (state updates)
  ↓
MapContainer (visualization)
  ↓
Deck.gl Layers (WebGL rendering)
```

---

# 4. State Management Strategy

## 4.1. Why No Redux/Context?

For this application, local state with `useState` is sufficient because:
- Single parent component manages all state
- No deep prop drilling issues
- State is straightforward and not complex
- Performance is excellent with memoization

## 4.2. Optimization Techniques

- **useMemo**: Memoize expensive calculations (layers, color scales)
- **useCallback**: Prevent unnecessary re-renders
- **updateTriggers**: Efficient Deck.gl layer updates

---

# 5. Adding New Features

## 5.1. Adding a New Component

1. Create file in `components/` directory
2. Import and use in `App.jsx` or parent component
3. Update `components/README.md`

## 5.2. Adding New State

1. Add `useState` in `App.jsx`
2. Create handler function
3. Pass state and handler to child components via props
4. Update documentation

## 5.3. Adding New Utility

1. Create file in `utils/` directory
2. Export functions
3. Import where needed
4. Update `utils/README.md`

---

# 6. Development Guidelines

## 6.1. Code Style

- Use functional components with hooks
- Prefer arrow functions
- Use destructuring for props
- Keep components small and focused

## 6.2. Naming Conventions

- Components: PascalCase (e.g., `MapContainer.jsx`)
- Functions: camelCase (e.g., `handleCityChange`)
- Constants: UPPER_SNAKE_CASE (e.g., `COLOR_PALETTES`)
- Files: Match component name

## 6.3. Comments

- Add JSDoc comments for functions
- Explain complex logic with inline comments
- Document component props

---

# 7. Testing Notes

While this project doesn't include formal tests, you can manually test:

1. **Data Loading**: Select different cities
2. **Mode Switching**: Toggle between FMC/TMC
3. **Indicator Changes**: Switch between metrics
4. **Color Palettes**: Try all 9 palettes
5. **Map Interaction**: Pan, zoom, hover
6. **Synchronization**: Verify all three maps move together

---

# 8. Performance Monitoring

Use browser DevTools to monitor:
- **Network**: Parquet file load times
- **Performance**: Frame rate during interaction
- **Memory**: Watch for leaks when switching cities
- **Console**: Check for warnings/errors

---

# 9. Common Modifications

## 9.1. Change Default City

In `App.jsx`:
```javascript
const [city, setCity] = useState('YourCity');
```

## 9.2. Change Default Indicator

In `App.jsx`:
```javascript
const [indicator, setIndicator] = useState('YourIndicator');
```

## 9.3. Change Default Color Palette

In `App.jsx`:
```javascript
const [colorPalette, setColorPalette] = useState('YourPalette');
```

---

# 10. Related Documentation

- See `components/README.md` for component details
- See `utils/README.md` for utility function documentation
- See main `README.md` for project overview

