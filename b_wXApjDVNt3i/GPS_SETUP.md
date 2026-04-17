# GPS Tracking Dashboard - Setup Guide

## What's Been Built

Your real-time GPS tracking dashboard includes:

- **Main Dashboard** (`app/page.tsx`) - Two-column layout with Google Map and GPS data panel
- **GPS Map Component** (`components/gps-map.tsx`) - Interactive map with real-time marker updates
- **GPS Data Panel** (`components/gps-data-panel.tsx`) - Live telemetry metrics display
- **Custom Polling Hook** (`hooks/use-gps-polling.ts`) - HTTP polling system that fetches GPS data every 1 second

## Environment Setup

### Step 1: Set Up Python Backend URL

Create a `.env.local` file in the project root:

```bash
NEXT_PUBLIC_GPS_API_URL=http://localhost:8000
```

Replace `http://localhost:8000` with your actual Python backend URL. The app will poll this endpoint.

### Step 2: Expected API Endpoint

Your Python backend should have an endpoint that returns GPS data in this format:

```json
{
  "latitude": 37.7749,
  "longitude": -122.4194,
  "altitude": 10.5,
  "speed": 25.3,
  "heading": 180.0,
  "accuracy": 5.0,
  "timestamp": "2024-04-18T12:00:00Z"
}
```

The app will poll this endpoint every 1 second. The endpoint should:
- Accept GET requests
- Return JSON with the above structure
- Handle CORS appropriately (your frontend will be on a different origin)

### Step 3: Google Maps API Key (Optional but Recommended)

To see the actual map:

1. Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
2. Add to `.env.local`:

```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

Without the API key, the map will show a placeholder but the polling and data display will still work.

### Step 4: CORS Configuration

If your Python backend is on a different domain/port than your Next.js app, ensure it has CORS enabled:

```python
# Example for Flask
from flask_cors import CORS
CORS(app)

# Example for FastAPI
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Running the Application

```bash
pnpm dev
```

The app will be available at `http://localhost:3000`

## Features

- **Real-time Updates**: Data refreshes every 1 second via HTTP polling
- **Live Metrics**: Displays latitude, longitude, altitude, speed, heading, and accuracy
- **Interactive Map**: Shows your current location with a blue marker (when Google Maps API key is provided)
- **Auto-Scaling**: Map automatically centers and zooms to your location
- **Error Handling**: Gracefully handles connection errors and retries

## Customization

### Polling Interval

To change the polling interval from 1 second, edit `hooks/use-gps-polling.ts`:

```typescript
// Change this line (currently 1000ms)
const POLLING_INTERVAL = 1000; // milliseconds
```

### Map Styling

Map styling can be customized in `components/gps-map.tsx` using Google Maps options.

### Data Panel Metrics

Add or remove metrics in `components/gps-data-panel.tsx` by modifying the metrics array.

## Troubleshooting

**Map not showing?**
- Add your Google Maps API key to `.env.local`
- Check that the API key has Maps JavaScript API enabled

**No data appearing?**
- Verify `NEXT_PUBLIC_GPS_API_URL` is set correctly
- Check browser console for CORS errors
- Ensure your Python backend is running and returning data in the expected format

**Polling not updating?**
- Check the Network tab in DevTools to see if requests are being made
- Look for any error messages in the console

## SQL Query Reference

Your database query for tracking historical GPS data:

```sql
SELECT 
  id,
  latitude,
  longitude,
  altitude,
  speed,
  heading,
  accuracy,
  created_at
FROM gps_tracking
ORDER BY created_at DESC
LIMIT 100;
```
