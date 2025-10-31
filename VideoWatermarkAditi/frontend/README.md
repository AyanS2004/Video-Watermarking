# Video Watermarking Frontend

Modern React frontend for the Video Watermarking System built with Vite and TailwindCSS.

## Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at `http://localhost:5173`

## Features

- 🎨 Modern, responsive UI with TailwindCSS
- 📊 Interactive charts with Recharts
- 📹 Video upload and playback
- 🔍 Real-time analysis and visualization
- 📱 Mobile-friendly design
- 🎯 Step-by-step workflow

## Components

### VideoUpload
Handles video file uploads and displays video properties.

### WatermarkCreation
Creates or uploads watermark images with preview.

### WatermarkEmbed
Configures and executes watermark embedding with motion analysis.

### WatermarkExtract
Extracts and compares watermarks.

### RobustnessTest
Runs comprehensive attack simulations with detailed metrics.

### Results
Summary dashboard with report export.

## Tech Stack

- React 18
- Vite
- TailwindCSS
- Axios
- Recharts
- Lucide React

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run ESLint
```

## Configuration

Backend API URL is configured in each component:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Change this if your backend runs on a different port.

## Development

1. Ensure backend is running on port 5000
2. Start frontend dev server: `npm run dev`
3. Open http://localhost:5173 in browser

## Build for Production

```bash
npm run build
# Output in dist/ folder
```

Deploy the `dist/` folder to any static hosting service.
