# Live Tracking Test Guide

This guide explains how to test the live bus tracking functionality.

## Features

The live tracking system includes:
- ✅ Real-time bus location updates on map
- ✅ Route visualization with stops
- ✅ Bus speed display
- ✅ Automatic map updates via WebSocket broadcasting
- ✅ Support for both Mapbox and OpenStreetMap (free)

## Setup Requirements

### 1. Backend Server
Make sure the Laravel backend is running:
```bash
cd transport/backend
php artisan serve
```

### 2. Frontend Server
Make sure the Next.js frontend is running:
```bash
cd transport/frontend
npm run dev
```

### 3. Broadcasting Setup (Required for Real-time Updates)

For real-time location updates to work, you need to set up broadcasting. Choose one option:

#### Option A: Laravel Reverb (Recommended for Development)
```bash
cd transport/backend
composer require laravel/reverb
php artisan reverb:install
php artisan reverb:start
```

Then update `.env`:
```
BROADCAST_DRIVER=reverb
REVERB_APP_ID=my-app-id
REVERB_APP_KEY=my-app-key
REVERB_APP_SECRET=my-app-secret
REVERB_HOST=localhost
REVERB_PORT=8080
```

#### Option B: Pusher (Cloud Service)
1. Sign up at https://pusher.com
2. Create an app and get your credentials
3. Update `.env`:
```
BROADCAST_DRIVER=pusher
PUSHER_APP_ID=your-app-id
PUSHER_APP_KEY=your-app-key
PUSHER_APP_SECRET=your-app-secret
PUSHER_APP_CLUSTER=your-cluster
```

#### Option C: Soketi (Local Pusher Alternative)
```bash
npm install -g @soketi/soketi
soketi start
```

Update `.env`:
```
BROADCAST_DRIVER=pusher
PUSHER_APP_ID=app-id
PUSHER_APP_KEY=app-key
PUSHER_APP_SECRET=app-secret
PUSHER_HOST=127.0.0.1
PUSHER_PORT=6001
```

Update frontend `.env.local`:
```
NEXT_PUBLIC_PUSHER_KEY=app-key
NEXT_PUBLIC_PUSHER_CLUSTER=mt1
NEXT_PUBLIC_PUSHER_HOST=127.0.0.1
NEXT_PUBLIC_PUSHER_PORT=6001
```

#### Option D: Log Driver (Testing Only - No Real-time)
If you just want to test without real-time updates, use:
```
BROADCAST_DRIVER=log
```

Note: With log driver, updates will be logged but won't appear in real-time on the map.

### 4. Map Provider (optional but recommended)

Set up MapTiler for the new satellite basemap on both admin and driver dashboards by adding the key to `transport/frontend/.env.local`:

```
NEXT_PUBLIC_MAPTILER_KEY=n7N9agvyx3CfVNq88y7s
```

If this value is missing the UI will fall back to the free Leaflet / OpenStreetMap tiles.

## Testing Methods

### Method 1: Admin Test Page (Easiest)

1. Log in as admin at `http://localhost:3000/admin/login`
2. Navigate to "Test Tracking" in the sidebar
3. Select a bus from the dropdown
4. Choose a simulation mode:
   - **Manual** – type any coordinates (defaults use Karachi)
   - **Karachi → Lahore Demo** – follow the highway corridor at 120 km/h with preloaded cities (Karachi, Hyderabad, Sukkur, Multan, Faisalabad, Lahore)
5. Click "Send Single Update" to push one location
6. Click "Start Auto-Update" to keep sending updates every 3 seconds
7. Open "Live Tracking" in another tab to see the bus move in real-time
8. Click the bus card to view the entire route, stop list, and current position

### Method 2: Driver Test HTML Page

1. First, get a driver token by logging in as a driver:
   ```bash
   curl -X POST http://127.0.0.1:8000/api/driver/login \
     -H "Content-Type: application/json" \
     -d '{"phone":"DRIVER_PHONE","password":"DRIVER_PASSWORD"}'
   ```

2. Open `http://localhost:3000/driver-test.html` in your browser
3. Paste the driver token
4. Enter the bus ID
5. Click "Start Tracking"
6. The page will automatically send location updates every 3 seconds
7. Open the Live Tracking page to see updates

### Method 3: API Direct Testing

Use curl or Postman to send location updates:

```bash
# Get admin token first
curl -X POST http://127.0.0.1:8000/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'

# Use the token to update location
curl -X POST http://127.0.0.1:8000/api/admin/buses/1/test-location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "lat": 24.8607,
    "lng": 67.0011,
    "speed": 30
  }'
```

## Expected Behavior

When testing, you should see:

1. **On the Live Tracking Page:**
   - Map displays with route line (blue)
   - Stop markers along the route
   - Bus marker (🚌) showing current position
   - Bus marker moves when location updates are sent
   - Speed display updates in real-time
   - Coordinates update in the bus details panel

2. **In Browser Console:**
   - No errors related to WebSocket connections
   - Echo channel subscription messages (if broadcasting is working)

3. **In Backend Logs:**
   - Location update requests logged
   - Broadcasting events logged (if using log driver)

## Troubleshooting

### Map Not Showing
- Check browser console for errors
- Verify Leaflet CSS is loading
- Check if map container has proper height

### Location Updates Not Appearing
- Verify broadcasting is configured correctly
- Check WebSocket connection in browser DevTools → Network → WS
- Ensure Echo is properly initialized (check frontend console)
- Verify the bus ID matches between test and live tracking page

### "Awaiting signal" Message
- This means no location data has been sent yet
- Use the Test Tracking page to send an initial location update
- Check that the bus has `current_lat` and `current_lng` in the database

### Real-time Updates Not Working
- Verify broadcasting driver is set correctly in `.env`
- Check that WebSocket server is running (Reverb/Soketi)
- Verify frontend has correct Pusher/Reverb configuration
- Check browser console for WebSocket connection errors

## Test Coordinates

Here are some test coordinates for Karachi, Pakistan:

- **Starting Point:** 24.8607, 67.0011 (Fatima Jinnah Park area)
- **Route Test Points:**
  - Point 1: 24.8610, 67.0015
  - Point 2: 24.8615, 67.0020
  - Point 3: 24.8620, 67.0025
  - Point 4: 24.8625, 67.0030

Use these coordinates to simulate a bus moving along a route.

## Next Steps

Once testing is successful:
1. Set up proper broadcasting for production
2. Configure driver mobile app to send real GPS coordinates
3. Set up monitoring and alerts for location tracking
4. Configure Mapbox token for better map quality (optional)

