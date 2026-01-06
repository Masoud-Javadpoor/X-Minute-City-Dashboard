<h1 align="center">Quick Start Guide</h1>

<p align="center">Get your X-Minute City Dashboard running in 5 minutes</p>

---

# 1. Prerequisites

Before starting, ensure you have:
- **Node.js 18+** installed ([Download](https://nodejs.org/))
- **npm** or **yarn** package manager
- Modern browser (Chrome, Firefox, Edge, Safari)

---

# 2. Installation

## 2.1. Install Dependencies

Open terminal in the project directory and run:

```bash
npm install
```

This will install all required packages (~200MB).

**Expected time**: 2-3 minutes

---

# 3. Run Development Server

Start the development server:

```bash
npm run dev
```

You should see:

```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:3050/
➜  Network: http://192.168.x.x:3050/
```

---

# 4. Open Dashboard

Open your browser and navigate to:

```
http://localhost:3050
```

You should see the dashboard with:
- Top control bar
- Three empty map panels (until you select a city)

---

# 5. Load Your First City

1. Click the **City** dropdown in the top left
2. Select a city (e.g., "Dhaka", "Tokyo", "London")
3. Wait 2-5 seconds for data to load
4. Three synchronized maps will appear showing Children, Adult, and Senior data

---

# 6. Explore Features

## 6.1. Switch Indicators

Click the **Show** dropdown and select:
- Accessibility
- Diversity
- Z_Accessibility
- Z_Diversity
- XMCI

## 6.2. Change Color Palettes

Click the **Map Color** dropdown and try:
- Viridis (purple-yellow)
- Magma (purple-white)
- RdBu (red-blue)
- PRGn (purple-green, recommended)

## 6.3. Toggle Modes

Click the buttons in the top right:
- **15-minute city**: Shows FMC data
- **20-minute city**: Shows TMC data

## 6.4. Interact with Maps

- **Pan**: Click and drag
- **Zoom**: Scroll wheel
- **Hover**: See detailed values

All three maps synchronize automatically!

---

# 7. Troubleshooting

## 7.1. Port Already in Use

If port 3050 is busy, edit `vite.config.js`:

```javascript
server: {
  port: 3051, // Change to any available port
}
```

## 7.2. Data Not Loading

Check that:
- `Cities/` folder exists with `.parquet` files
- Browser console shows no errors (F12)
- Network connection is working

## 7.3. Blank Maps

Possible causes:
- City data still loading (check loading bar)
- WebGL not supported (try different browser)
- Console errors (open DevTools with F12)

## 7.4. Slow Performance

Solutions:
- Use fewer polygons in source data
- Close other browser tabs
- Try simpler color palettes
- Check CPU/GPU usage

---

# 8. Development Workflow

## 8.1. File Structure

Key files you might edit:

```
src/
├── App.jsx              # State management
├── components/
│   ├── TopBar.jsx       # Controls
│   └── MapContainer.jsx # Maps
└── utils/
    ├── cityList.js      # Add cities here
    └── colorScales.js   # Add palettes here
```

## 8.2. Hot Module Replacement

Vite provides instant updates. When you save a file:
- Changes appear in browser automatically
- No page refresh needed
- State is preserved

## 8.3. Browser DevTools

Press **F12** to open DevTools:
- **Console**: View logs and errors
- **Network**: Monitor data loading
- **Performance**: Profile rendering
- **React DevTools**: Inspect component state

---

# 9. Production Build

Build optimized version for deployment:

```bash
npm run build
```

Output will be in `dist/` folder.

Preview production build:

```bash
npm run preview
```

---

# 10. Next Steps

## 10.1. Customize Data

- Add your own `.parquet` files to `Cities/`
- Update `src/utils/cityList.js` with city info
- Ensure column names follow: `<Time>_<AgeGroup>_<Indicator>`

## 10.2. Modify UI

- Edit `src/components/TopBar.jsx` for control styling
- Adjust `src/components/MapContainer.jsx` for map layout
- Change colors in `tailwind.config.js`

## 10.3. Add Features

- Export visualization as image
- Add statistical summary panels
- Implement data filtering
- Create comparison mode

## 10.4. Read Documentation

- `README.md`: Full project documentation
- `src/README.md`: Source code guide
- `src/components/README.md`: Component details
- `src/utils/README.md`: Utility functions

---

# 11. Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Clean node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

# 12. Getting Help

## 12.1. Console Errors

If you see errors, check:
1. Error message in browser console (F12)
2. Network tab for failed requests
3. File paths are correct

## 12.2. Performance Issues

Monitor performance:
```javascript
// In browser console
console.log(window.performance.memory);
```

## 12.3. Data Issues

Verify data structure:
```javascript
// In browser console, after loading data
console.log(window.data);
console.log(window.data.features[0].properties);
```

---

# 13. Requirements Summary

## 13.1. System Requirements

- **OS**: Windows 10+, macOS 10.14+, Linux
- **RAM**: 4GB minimum, 8GB recommended
- **Disk**: 500MB for project + dependencies
- **Browser**: Chrome 90+, Firefox 88+, Edge 90+, Safari 14+

## 13.2. Data Requirements

- **Format**: GeoParquet (.parquet files)
- **Geometry**: GeoJSON Polygons or WKT
- **Columns**: Follow `<Time>_<AgeGroup>_<Indicator>` convention
- **Location**: Place in `Cities/` directory

---

# 14. Success Checklist

- [ ] Node.js installed
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server running (`npm run dev`)
- [ ] Dashboard opens in browser
- [ ] City data loads successfully
- [ ] Maps render correctly
- [ ] All three maps synchronize
- [ ] Controls work (dropdowns, buttons)
- [ ] Hover tooltips appear
- [ ] No console errors

---

# 15. Tips for Best Experience

1. **Use Chrome or Firefox** for best performance
2. **Start with smaller cities** (fewer polygons load faster)
3. **Try PRGn color palette** (best for diverging data)
4. **Wait for data to load** before switching cities
5. **Use hover tooltips** to inspect exact values

---

**You're all set! Enjoy exploring your X-Minute City Dashboard!** 🗺️🎉

