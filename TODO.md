# TIENDESEI v85.0.0 — Implementation TODO

## v85.0.0 New Features: Dynamic Bus Stops, Central Delivery Engine, Ride Pooling, Delivery Bundles

## Plan Steps

- [x] Step 0: Analyze PRD v85.0.0 & explore codebase
- [ ] Step 1: Implement Service Selection screen (🚗 🚌 🚛 entry point) — `app/ride/service-selection.tsx`
- [ ] Step 2: Update ride/index.tsx to integrate service selection as entry point
- [ ] Step 3: Add Dynamic Bus Stop Booking to kombi.tsx (boarding/alighting at stops, live seat availability)
- [ ] Step 4: Add Central Delivery Engine to parcel.tsx (cross-mode delivery integration, delivery dashboard)
- [ ] Step 5: Add Ride Pooling feature to People Transport (auto-match pool, pool discount, optimized route)
- [ ] Step 6: Add new trigger events (TRIGGER-055 through TRIGGER-065) to prdServices.ts
- [ ] Step 7: Add Bus Stop Notifications, Crowd Prediction, Seat Preference features
- [ ] Step 8: Add Automated Weight Estimation, Smart Delivery Time Prediction, Delivery Insurance
- [ ] Step 9: Add Unified Delivery Tracker screen (`app/ride/delivery-tracker.tsx`)
- [ ] Step 10: Add Delivery Bundles and Smart Vehicle Recommendation logic
- [ ] Step 11: Add new types to src/types/prd.ts (BusStop, DeliveryBundle, RidePool, etc.)
- [ ] Step 12: Add new service files for v85.0.0 logic
- [ ] Step 13: Run `npx tsc --noEmit` and fix any TypeScript errors
- [ ] Step 14: Final verification & summary
