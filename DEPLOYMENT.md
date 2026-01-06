<h1 align="center">Deployment Guide</h1>

<p align="center">Deploy your X-Minute City Dashboard to production</p>

---

# 1. Pre-Deployment Checklist

Before deploying, verify:

- [ ] All dependencies installed (`npm install`)
- [ ] Development build works (`npm run dev`)
- [ ] No console errors in browser
- [ ] All cities load correctly
- [ ] All indicators display properly
- [ ] Maps synchronize correctly
- [ ] Production build succeeds (`npm run build`)

---

# 2. Build for Production

## 2.1. Create Production Build

```bash
npm run build
```

This creates an optimized build in the `dist/` folder:
- Minified JavaScript
- Optimized CSS
- Compressed assets
- ~400KB gzipped total

## 2.2. Test Production Build Locally

```bash
npm run preview
```

Open `http://localhost:4173` to test the production build.

---

# 3. Deployment Options

## 3.1. Option A: Static Hosting (Vercel) ⭐ Recommended

**Why Vercel?**
- Free tier available
- Automatic deployments from Git
- CDN included
- Zero configuration needed

**Steps:**

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy:
```bash
vercel
```

4. Follow prompts (accept defaults)

5. Your dashboard will be live at: `https://your-project.vercel.app`

**Continuous Deployment:**
- Connect GitHub repository in Vercel dashboard
- Auto-deploy on every push to main branch

---

## 3.2. Option B: Netlify

**Steps:**

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Build project:
```bash
npm run build
```

3. Deploy:
```bash
netlify deploy --prod --dir=dist
```

4. Follow authentication prompts

**Alternative: Drag & Drop**
- Go to https://app.netlify.com/drop
- Drag the `dist/` folder
- Instant deployment!

---

## 3.3. Option C: GitHub Pages

**Setup:**

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Add to `package.json`:
```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  },
  "homepage": "https://yourusername.github.io/your-repo-name"
}
```

3. Update `vite.config.js`:
```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
});
```

4. Deploy:
```bash
npm run deploy
```

---

## 3.4. Option D: AWS S3 + CloudFront

**For production at scale:**

1. Build project:
```bash
npm run build
```

2. Upload `dist/` to S3 bucket:
```bash
aws s3 sync dist/ s3://your-bucket-name --delete
```

3. Configure S3 for static hosting:
   - Enable static website hosting
   - Set index.html as index document
   - Configure bucket policy for public access

4. (Optional) Add CloudFront CDN:
   - Create CloudFront distribution
   - Point to S3 bucket
   - Configure caching rules

---

## 3.5. Option E: Docker Container

**Dockerfile:**

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**nginx.conf:**

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /Cities {
        add_header Cache-Control "public, max-age=31536000";
    }
}
```

**Build and run:**

```bash
docker build -t x-minute-city-dashboard .
docker run -p 8080:80 x-minute-city-dashboard
```

---

# 4. Important: Data Files

## 4.1. Parquet Files

Your `Cities/*.parquet` files need special handling:

**Option 1: Include in Build**
- Keep files in `public/Cities/` (Vite copies them to dist)
- Update paths in `cityList.js` to `/Cities/filename.parquet`

**Option 2: External CDN**
- Upload Parquet files to S3/CloudFront
- Update `getCityFilePath()` to return CDN URLs
- Add CORS headers to CDN

**Option 3: API Backend**
- Create backend API to serve Parquet files
- Update `dataLoader.js` to fetch from API
- Implement authentication if needed

**Recommended for Production**: Option 2 (CDN) or Option 3 (API)

---

# 5. Performance Optimizations

## 5.1. Vite Build Optimizations

Update `vite.config.js`:

```javascript
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'deck.gl': ['deck.gl', '@deck.gl/core', '@deck.gl/layers'],
          'maplibre': ['maplibre-gl', 'react-map-gl'],
          'd3': ['d3-scale', 'd3-scale-chromatic'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
```

## 5.2. Compression

Enable gzip/brotli compression on your server:

**Nginx:**
```nginx
gzip on;
gzip_types text/css application/javascript application/json;
gzip_min_length 1000;
```

**Apache (.htaccess):**
```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript
</IfModule>
```

## 5.3. Caching Strategy

Set cache headers:

**Static assets (JS/CSS):**
```
Cache-Control: public, max-age=31536000, immutable
```

**HTML:**
```
Cache-Control: no-cache, must-revalidate
```

**Parquet files:**
```
Cache-Control: public, max-age=604800
```

---

# 6. Environment Variables

## 6.1. Create `.env` Files

**`.env.production`:**
```env
VITE_API_URL=https://api.yourdomain.com
VITE_CDN_URL=https://cdn.yourdomain.com
```

**`.env.development`:**
```env
VITE_API_URL=http://localhost:3000
VITE_CDN_URL=http://localhost:3050
```

## 6.2. Use in Code

```javascript
const API_URL = import.meta.env.VITE_API_URL;
const CDN_URL = import.meta.env.VITE_CDN_URL;
```

---

# 7. Monitoring & Analytics

## 7.1. Add Analytics

Install analytics:
```bash
npm install @vercel/analytics
```

In `src/main.jsx`:
```javascript
import { Analytics } from '@vercel/analytics/react';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Analytics />
  </React.StrictMode>
);
```

## 7.2. Error Tracking (Sentry)

```bash
npm install @sentry/react @sentry/vite-plugin
```

Configure in `src/main.jsx`:
```javascript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "your-sentry-dsn",
  environment: import.meta.env.MODE,
});
```

---

# 8. Domain & SSL

## 8.1. Custom Domain

**Vercel:**
1. Go to project settings
2. Add custom domain
3. Configure DNS records (automatic instructions)

**Cloudflare (Free SSL):**
1. Add domain to Cloudflare
2. Update nameservers
3. SSL automatically provisioned

## 8.2. SSL Certificate

Most platforms (Vercel, Netlify) provide free SSL automatically.

For self-hosted, use **Let's Encrypt**:
```bash
certbot --nginx -d yourdomain.com
```

---

# 9. CI/CD Pipeline

## 9.1. GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

# 10. Post-Deployment Checklist

After deployment, verify:

- [ ] Site loads at production URL
- [ ] All cities load correctly
- [ ] No console errors
- [ ] Maps render properly
- [ ] All controls functional
- [ ] Mobile responsive (if applicable)
- [ ] Performance is good (check Lighthouse)
- [ ] SSL certificate valid
- [ ] Analytics tracking works
- [ ] Error tracking configured

---

# 11. Troubleshooting

## 11.1. Blank Page After Deployment

**Causes:**
- Incorrect base URL in Vite config
- Missing index.html
- JavaScript errors (check console)

**Solution:**
```javascript
// vite.config.js
export default defineConfig({
  base: '/', // Or '/your-repo-name/' for GitHub Pages
});
```

## 11.2. Parquet Files Not Loading

**Causes:**
- Incorrect file paths
- CORS issues
- Files not included in build

**Solution:**
- Check file paths in browser Network tab
- Configure CORS headers on server
- Verify files exist in `dist/Cities/`

## 11.3. Large Bundle Size

**Solutions:**
- Enable code splitting (manual chunks)
- Lazy load components
- Use dynamic imports for heavy libraries

---

# 12. Scaling Considerations

## 12.1. For High Traffic

- Use CDN for all static assets
- Implement service worker for offline support
- Enable HTTP/2
- Use WebP images (if adding any)
- Optimize Parquet files (reduce polygon count)

## 12.2. Data Updates

**Strategy A: Static Updates**
- Update Parquet files
- Rebuild and redeploy

**Strategy B: Dynamic Loading**
- Store Parquet files in database
- Create API to serve latest data
- Dashboard fetches from API

---

# 13. Backup Strategy

**Before deployment, backup:**
1. Source code (use Git)
2. Parquet files (store in S3 or cloud storage)
3. Database (if applicable)
4. Configuration files

**Recommended:**
```bash
# Backup Cities folder
tar -czf cities-backup-$(date +%Y%m%d).tar.gz Cities/
```

---

# 14. Security Considerations

## 14.1. HTTPS Only

Force HTTPS in production:
```javascript
// Redirect HTTP to HTTPS
if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
  location.replace(`https:${location.href.substring(location.protocol.length)}`);
}
```

## 14.2. Content Security Policy

Add CSP headers:
```
Content-Security-Policy: default-src 'self'; 
  script-src 'self' 'unsafe-inline' 'unsafe-eval'; 
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https:;
  connect-src 'self' https://basemaps.cartocdn.com;
```

---

# 15. Quick Deploy Commands

**One-command deployment:**

```bash
# Vercel
npm run build && vercel --prod

# Netlify
npm run build && netlify deploy --prod --dir=dist

# GitHub Pages
npm run deploy

# AWS S3
npm run build && aws s3 sync dist/ s3://your-bucket --delete

# Custom server via SSH
npm run build && scp -r dist/* user@server:/var/www/html/
```

---

**Your dashboard is ready for production! 🚀**

Choose your preferred deployment method and follow the steps above. For most cases, **Vercel** or **Netlify** provide the smoothest experience.

