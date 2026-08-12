# Make the Map Fully Functional Everywhere

## Goal

Replace the simulated `InteractiveMap`/`OrderMap` (static grid drawings) with the real `RealMap` (live OpenStreetMap tiles + markers) in every screen that still uses the fake map, and layer DoorDash/InDrive-style "smart map" overlays on top.

## Real Map Conversion (done)

- [x] 1. `app/ride/driver-confirmed.tsx` — swap `InteractiveMap` → `RealMap` with real Harare markers (driver/you) + route.
- [x] 2. `app/ride/parcel-location.tsx` — swap `InteractiveMap` → `RealMap` with live courier/pickup/dropoff markers.
- [x] 3. `app/ride/parcel-track.tsx` — swap `InteractiveMap` → `RealMap` with courier/dropoff markers.
- [x] 4. `app/shop/order-tracking/[id].tsx` — swap `OrderMap` → `RealMap` with driver/delivery markers.
- [x] 5. Verify types compile (no errors in changed files via `npx tsc --noEmit`).

## Smart Map Overlays (5 features)

- [x] 1. `src/components/map/MapOverlays.tsx` — created reusable overlay components:
  - `DynamicHotspots` — animated high-demand zones.
  - `GeofenceOverlay` — radial boundary around a point.
  - `ProximityRadar` — radial request / nearby-driver clusters.
  - `RoutePreviewOverlay` — pickup→destination line + markers.
  - `LiveVehicleTrack` — moving, heading-aware vehicle icon.
- [x] 2. `src/components/TrackingMap.tsx` — enhanced to accept & render overlay props (hotspots, fences, radar, previewStops, liveVehicle) on top of the real map, tracking viewport via `onRegionChangeComplete`.
- [x] 3. `app/ride/driver-confirmed.tsx` — added `RoutePreviewOverlay` (pickup→dropoff) + `LiveVehicleTrack` (animated driver progress).
- [x] 4. `app/ride/parcel-location.tsx` — added `DynamicHotspots` + `LiveVehicleTrack`.
- [x] 5. `app/ride/parcel-track.tsx` — added `LiveVehicleTrack`.
- [x] 6. `app/shop/order-tracking/[id].tsx` — add `RoutePreviewOverlay` + `LiveVehicleTrack`.
- [x] 7. Verify types compile (no new errors via `npx tsc --noEmit`).

## Next-Level Map & App Improvements (backlog)

- [ ] ETA widget driven by live route progress (remaining distance/min from OSRM).
- [ ] Real turn-by-turn route geometry (OSRM `overview=full`) instead of straight-line easing.
- [ ] Geofence triggers — notify when courier enters/exits a radius (delivery zone alerts).
- [ ] Driver cluster + price badges on `ProximityRadar` (surge pricing indicators).
- [ ] Dark-mode map tiles + theme-aware overlay colors.
- [ ] Offline tile caching (filesystem) for low-connectivity regions.
- [ ] Searchable nearby POIs (restaurants, fuel, shops) from Overpass API on the map.
- [ ] Polyline smoothing + route distance/duration labels on preview.
- [ ] Live re-centering button ("follow me") and compass/zoom controls.
- [ ] Socket/WebSocket simulation for true real-time multi-driver updates.

## Build Fix

- [x] `src/store/demoStore.ts` → renamed to `demoStore.tsx` (contained JSX `<DemoContext.Provider>` but had a `.ts` extension, causing a bundling SyntaxError). All imports use extensionless paths so they still resolve.
