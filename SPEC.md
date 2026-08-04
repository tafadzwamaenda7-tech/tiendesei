# TIENDESEI — Full Screen-by-Screen Specification

Super-app for Harare, Zimbabwe. Expo SDK 57 / expo-router v57, React Native 0.86, TypeScript.
Every screen in this document lists **USE CASE / LAYOUT / WORKFLOW / LOGIC**.
Verification gate: `npx tsc --noEmit` (currently clean).

---

## 1. Architecture & Navigation

- **Root** `app/_layout.tsx`: loads Ionicons/MaterialCommunityIcons/MaterialIcons + Inter (`@expo-google-fonts/inter`) fonts → `ErrorBoundary` → `AppProvider` → `<Stack screenOptions={{ headerShown:false }}>`. Splash = `ActivityIndicator` `#00695C` on `#F5F5F5`. StatusBar `dark`.
- **Presentations**: 8 screens are `fullScreenModal` (ride/index, ride/people-transport, shop/index, eat/index, errands/index, ucp/merchant-onboarding, onboarding, merchant). Everything else is `card`. `memories`, `intelligence`, `orchestrate` auto-register as file-based routes.
- **State**: `src/store/AppContext.tsx` via `useApp()` — `Mode`, `User`/`UserRole` (`client, shop, restaurant, tasker, driver, admin, support, vendor, business_provider, worker`), multi-currency `Wallet` (USD/ZiG/GBP), mode-aware `addToCart/updateQuantity/removeFromCart`, errands task state machine, driver safety/sobriety, gift cards, loyalty, float, sub-accounts, receipt personalization, white-label config. Offline via `useSyncEngine` + `useRealtime`.
- **Services layer** `src/services/`: `rideEngine`, `surgePricing`, `geohash`, `driverSafety`, `driverGrowth`, `connectCard`, `floatEngine`, `whiteLabel`, `intelligence`, `orchestrator`, `communityMarketplace`, `concierge`, `prdServices` (vibes, memories, gift cards), `src/i18n`.

---

## 2. Design System (`src/theme/`)

- **Colors**: `Colors` PRD §10 Green & White palette — Primary `#00695C`, Dark `#004D40`, Light `#B2DFDB`, Secondary `#2E7D32`, Accent `#4CAF50`, Danger `#D32F2F`, neutrals `#212121`/`#757575`/`#E0E0E0`/`#F5F5F5`; `SemanticColors` — Ride `#00695C`, Shop `#004D40`, Eat `#4CAF50`, Errands `#00897B`, Bills `#2E7D32` (+ per-mode `Light`/`Muted`); `Gradients`.
- **Typography** `largeTitle→caption2` using Inter (400/500/600/700 via `FontFamily`). **Spacing** `Spacing`, `BorderRadius` (xs→xl), `Shadow` (xs→xl), `Layout` (headerHeight 56, tabBarHeight 83, inputHeight 48, buttonHeight 50).
- **Shared components**: `Icon`/`IconCircle`, `Card`, `Button`, `Badge`/`StatusBadge`, `SkeletonLoader`/`SkeletonCard` (600ms loading gate), `Toast`, `ErrorState`/`ErrorBoundary`, `QRCode`, `UnifiedSearchBar`, `InteractiveMap`, `ModeSwitcher` (segmented 4-pill), `RoleSwitcher` (8-role bottom sheet → `switchRole` + `router.replace` to role dashboard), `ProviderTabBar` (custom dashboard tabs), `RideKit` (`VehicleSelector`, `RoutePoints`, `StickyBottomBar`, `BottomSheet`, `SectionTitle`), `useSafeBack()` (header back util).
- **Patterns**: every destructive/primary action uses `Alert` confirm; every tap fires `haptics.selection()`/`haptics.impact('light')`; lists show skeleton → content → empty state.

---

## 3. Tabs — `app/(tabs)/*`

### `_layout.tsx` — Tab shell

Custom bottom bar, dark `#212121`, rounded top, active pill `rgba(0,105,92,0.18)` + green underline `#00695C`.
**USE CASE**: primary navigation shell.
**LOGIC**: `TABS` order = index(Home,home-outline), feed(Discover,compass-outline), chats(Chat,chatbubble-outline), orders(Orders,receipt-outline), map(Map,map-outline). `getActiveTab()` from `usePathname()`.

### `index.tsx` — Home

**USE CASE**: super-app dashboard.
**LAYOUT**: header (avatar+greeting→`/profile`, wallet pill `$45.50`→`/wallet`, bell+dot→`/notifications`, RoleSwitcher) → `UnifiedSearchBar` → auto-rotating hero carousel (3 cards, 4s) → Services row (ride/shop/eat/errands/business gradient cards) → Featured Deals (3) → Recent Activity → cart FAB (`cartCount>0`). Pull-to-refresh.
**LOGIC**: `HERO_ITEMS` (FEAST50 / zero-surge ride / electronics 35%); greeting by hour; `RECENT_ACTIVITY` (Tinashe M. ride $8.50, OK Zimbabwe $45, Chicken Inn $12); navigation out: services→`/ride`·`/shop`·`/eat`·`/errands`·`/b2b`, See All→`/(tabs)/orders`, FAB→`/cart`.

### `feed.tsx` — Discover

**USE CASE**: TikTok-style full-screen food video feed; one-tap order.
**LAYOUT**: top bar (For You/Following/Nearby pills, search→`/search`, cart w/ badge→`/cart`) → paging `FlatList` of full-height video cards (gradient bg, restaurant row, dish, tag pills, dual price USD+ZiG, delivery time, ★, orange **Order Now** `#D95A11`, right rail like+profile).
**LOGIC**: `CARD_HEIGHT = h*0.85`; `formatCount` K/M; Order → `addToCart({id:'food-<id>', mode:'eat', vendor})` + animated toast (250ms in/out, 1200ms hold); like = `likedMap` toggle + heart bounce. Data `mockFoodVideos`.

### `orders.tsx` — Orders

**USE CASE**: cross-mode order history with status filters + details modal.
**LAYOUT**: header (back, title, bell) → search → filter pills (All/Active/Completed/Canceled/Disputed) → mode-styled order cards (mode icon, amount, provider, status badge, ETA, action chips) → slide-up details modal (route, map placeholder, financial breakdown, provider card+chat).
**LOGIC**: `ORDERS` 8 entries (ORD-4829 ride $8.50 completed … ORD-7001 shop $34.99); `getActionsForStatus` maps status→[Track/Chat/Cancel/Re-book/Details]; modal hardcodes base $5 + 12km $3.50 + 15min $2.00; provider "4.8★ (245 rides)".

### `chats.tsx` — Chat

**USE CASE**: unified message thread list.
**LAYOUT**: header (total-unread badge) → search → Card of 8 thread rows (initials avatar w/ color cycle, online dot, last msg, timestamp, unread badge capped "9+").
**LOGIC**: `THREADS` (Tinashe M. 3, OK Zimbabwe 1, Chicken Inn, Rudo K., TechZone 5, Blessing N., Game Store, Pizza Inn); `totalUnread = 9`; rows inert.

### `map.tsx` — Map

**USE CASE**: city map shell with provider pins, quick modes, active session, saved places.
**LAYOUT**: header → search row (+mic→`/search`) → `InteractiveMap` (Harare) with 4 absolute pins + tooltip → mode chips (Ride/Food/Shop/Tasks) → active session sheet (Track/Chat) → Saved Places.
**LOGIC**: `NEARBY_PINS` %-positioned (OK Zimbabwe shop 4.7 1.2km, Chicken Inn eat 4.6 0.8km, Tinashe M. ride 4.8 0.4km, Sarah T. errands 4.9 1.5km); `PIN_COLORS` per mode; `SAVED_PLACES` Home (7 Samora Machel Ave) / Work (Eastgate Centre); `ACTIVE_SESSION` "Home → CBD", ETA 5 min.

---

## 4. AUTH, ONBOARDING & IDENTITY

### `auth/login.tsx` — `/auth/login`

**USE CASE**: phone sign-in.
**LAYOUT**: `KeyboardAvoidingView`+`ScrollView`; branding ring, title, phone row (`+263/ZW` country chip + input), Continue, "Create an account", Google/Facebook social buttons, ToS/Privacy footer. 600ms skeleton.
**WORKFLOW**: Continue→`/auth/otp`; Create→`/auth/signup`; back→`/onboarding`.
**LOGIC**: phone maxLength 12, disabled until non-empty; label "Please wait…" during 600ms load.

### `auth/signup.tsx` — `/auth/signup`

**USE CASE**: new-account wizard.
**LAYOUT**: logo, progress bar "Step X of 2", Step1 (Full Name) → Step2 (phone row, optional email, ToS checkbox) + [Back|Create Account].
**WORKFLOW**: Create→`/auth/otp`; Sign In→`/auth/login`.
**LOGIC**: `STEP_TOTAL = 2`; Next gated on `name`; Create gated on `name && phone && agreed`; progress `(step/total)*100%`; phone maxLength 12.

### `auth/otp.tsx` — `/auth/otp`

**USE CASE**: 6-digit SMS verification.
**LAYOUT**: centered phone icon, 6 OTP boxes (48×56), 30s countdown pill, Verify, "Wrong number?".
**WORKFLOW**: Verify→`/onboarding`; change→`/auth/login`.
**LOGIC**: `['','','','','','']`; auto-advance on input, backspace clears+refocuses; Verify gated on 6 digits; resend resets 30s; loading "Verifying…".

### `onboarding/index.tsx` — `/onboarding`

**USE CASE**: first-run walkthrough.
**LAYOUT**: 4 paged steps — welcome (hero icon cluster + Get Started), roles (2×2 grid: Shopper/Driver/Vendor/Tasker), KYC (national_id/passport/drivers_license), tutorial (4 numbered rows) → "Start Using Tiendesei". Dot pagination.
**WORKFLOW**: complete/skip→`router.replace('/(tabs)')`.
**LOGIC**: `STEPS`/`ROLES`/`KYC_OPTIONS`/`TUTORIAL_STEPS` consts; `goToStep` scrolls `step*SCREEN_WIDTH`; role selection is decorative (not persisted).

### `profile/index.tsx` — `/profile`

**USE CASE**: profile hub — identity, KYC/trust, stats, role switching, settings, safety hub.
**LAYOUT**: avatar initials ring + camera, name/email/phone, Edit Profile; KYC tier + Trust Score boxes; stats row (12/$847/$1,420); "Your Roles" 2-col grid (8 `ALL_ROLE_CARDS` w/ metrics, active tinted by role color); 3 settings sections (Account/Preferences/Legal); Safety Hub card; Sign Out; v1.0.0 footer. Bottom-sheet safety modal (sos/share/alert/tips).
**WORKFLOW**: gear→`/settings`; "+ Add New"→`/role-apply`; role tap→`switchRole` + `router.replace(ROLE_ROUTES[id])` (client→tabs, driver/shop/restaurant/tasker/vendor/business_provider/worker→`/provider/*-dashboard`, admin→`/admin`, support→`/support`).
**LOGIC**: `kycTier = user.kycTier ?? 1`, `trustScore ?? 85`; initials from name; `USER_ROLES = ['client','shop','restaurant','driver']`.

### `profile/avatar.tsx` — `/profile/avatar`

**USE CASE**: avatar customization.
**LAYOUT**: type grid (photo/builder/ai/nft/animated/mascot) + type-specific config (builder: skin/hair/outfit; mascot: 5 mascot cards).
**WORKFLOW**: Save→`setAvatar(createAvatarCustomization(...))`→`safeBack()`.
**LOGIC**: `MASCOT_OPTIONS` (Tina/Ziggy/Kiki/Benny/Zuri with colors); `builderConfig` default `{skin:'medium', hair:'short_brown', outfit:'casual'}`.

### `settings/index.tsx` — `/settings`

**USE CASE**: settings hub.
**LAYOUT**: profile card ("TM" Tinashe Moyo, +263 77 123 4567), 7 section cards with toggles, danger card (Sign Out / Delete Account).
**WORKFLOW**: White-Label→`/provider/white-label`; Provider Hub→`/provider`; other rows stubs.
**LOGIC**: toggles default push=true, sms=true, email=false, orderUpdates=true, promotions=false, darkMode=false, biometric=false.

### `settings/account-deletion.tsx`

**USE CASE**: self-serve deletion wizard with 30-day grace.
**LAYOUT**: 4-step progress bar (reason→feedback→confirm→success); pending-request card if one exists.
**LOGIC**: `REASONS` 7; password + reason required via `Alert`; submit `requestAccountDeletion` + 800ms → success; `Date.now() + 30*24*60*60*1000`; success→`safeBack('/')`.

### `settings/screen-vibes.tsx`

**USE CASE**: visual theme picker (14 vibes: classic, anime, church, running, holiday, big_event, night, spring, fire, ocean, nature, rainbow, unicorn, gaming).
**LOGIC**: tap applies instantly; long-press opens preview modal → Apply; bg color = `getVibeConfig(id)` (falls back classic); 2-col `CARD_W` grid; selected = border 3 + scale 1.03.

### `settings/sound-haptics.tsx`

**USE CASE**: per-event sound presets + haptic toggles.
**LOGIC**: `SOUND_OPTIONS` 7 events; preset arrays per event (click/pop/tap/soft/none … horn/bell, cash_register, buzzer); persists via `updateSoundSettings`/`updateHapticSettings`; green Switch `#4CAF50`; reset restores defaults.

### `settings/subaccounts.tsx`

**USE CASE**: family/team sub-accounts with limits, QR/SMS-PIN release.
**LAYOUT**: stats (Total/Active/Total Balance), sub-account cards (name, StatusBadge, balance, Daily Limit/Per Tx chips, action row [Set Active|QR Release|Suspend]), transactions tab, create bottom-sheet, QR release modal (`QRCode` + SMS PIN).
**LOGIC**: derived limits `daily`, `weekly=×5`, `monthly=×20`, `perTransaction=÷2`, `perVendor=÷4`; userId `subUser_${Date.now()}`; fireTrigger `subaccount.created`; QR payload `tiendesei://subaccount/release/${id}?balance=…`; SMS-PIN fee `balance×0.1`.

### `kyc/index.tsx` — `/kyc`

**USE CASE**: tiered identity verification.
**LOGIC**: `CURRENT_KYC = 1`; tiers Basic/Intermediate/Full with limits ($100→$500→$5,000/day); Verify cycles unverified→pending→verified; progress = verified/total.

### `digital-license/index.tsx`

**USE CASE**: digital driver's license + apply/renew.
**LOGIC**: license card (Class 4, ZW-48291-7, 15 Jan 2024 → 14 Jan 2029, "Digitally verified — CMVZ"); tabs My License/Apply New/Renew; license classes Class 4 Car $25 / Class 6 Motorcycle $20 / Class 2 Heavy $40 / Class 1 PSV $50.

---

## 5. RIDE MODE — `app/ride/*`

### `ride/index.tsx` — Ride Home (fullScreenModal)

**USE CASE**: ride service hub.
**LAYOUT**: `InteractiveMap` backdrop, pickup/dropoff inputs (validated), service grid — People Transport, Kombi & Bus, Parcel Delivery, Airport, Schedule, Saved Routes (ride blue tinting).
**LOGIC**: navigates: `/ride/people-transport`, `/ride/kombi`, `/ride/parcel`, `/ride/airport`, `/ride/schedule`, `/ride/saved-routes`.

### `ride/people-transport.tsx`

**USE CASE**: choose a vehicle for private transport.
**LOGIC**: vehicle selector → estimate fare/ETA → `/ride/booking`.

### `ride/booking.tsx` & `ride/[id].tsx`

**USE CASE**: book a ride (booking) then live ride card (detail).
**LAYOUT** (`[id]`): driver info, `InteractiveMap`, safety, ETA, fare.
**LOGIC**: fare engine `src/services/rideEngine.ts` — `VEHICLE_TABLE` (bike 15kg → sedan 100kg → XL 250kg → premium → kombi 15 pax → bus 40 pax → truck 5t/15t/30t → custom) × distance per-km + base; `surgePricing` multiplier; `geohash` snapping.

### `ride/driver-offers.tsx`

**USE CASE**: live driver auction (People Transport and Parcel variants via `mode`).
**LAYOUT**: countdown `COUNTDOWN_SEC = 30`, offer cards (name, rating, vehicle, fare) from `DRIVER_BIDS` (Tariro M., Farai C., Nyasha D., Blessing T.), "wait for more offers".
**LOGIC**: `BASE_FARE = 5.0`; `handleAccept(driver)` → `/ride/driver-confirmed`. `mode='parcel'` copy = "Courier Offers".

### `ride/driver-confirmed.tsx`

**USE CASE**: confirmed driver + payment.
**LAYOUT**: driver card, route polyline on map, `PAYMENT_METHODS` (wallet/card/cash), track/share/split CTAs.
**LOGIC**: `mode='parcel'` = "Track My Courier".

### `ride/kombi.tsx`, `kombi-seats.tsx`, `kombi-ticket.tsx`

**USE CASE**: kombi route booking, seat selection, ticket.
**LOGIC**: routes from `kombiMock` (CBD→Borrowdale…); seats grid with reserved state; ticket = QR + route/seat/boarding time.

### `ride/parcel.tsx` — Package Details (v102)

**USE CASE**: create parcel shipment.
**LAYOUT**: category chips (Documents/Electronics/Food/Groceries), sender/recipient, dimensions+weight, description.
**WORKFLOW**: Continue → `/ride/parcel-offer`.
**LOGIC**: data from `src/data/parcelMock` (Tendai Moyo, CBD→Borrowdale, H314315796).

### `ride/parcel-offer.tsx` — Fare Offer (v102)

**USE CASE**: set courier fare.
**LAYOUT**: base fee, quick-add chips (`+$1/+$2/+$5`), live countdown.
**WORKFLOW**: Post Offer → `/ride/driver-offers`.

### `ride/parcel-dashboard.tsx`, `parcel-track.tsx`, `parcel-location.tsx`, `parcel-chat.tsx`

**USE CASE**: courier home (jobs, stats); live tracking; pickup/dropoff pin map (localized); courier chat (Tafara N.).
**WORKFLOW**: parcel-dashboard→jobs; chat→thread.

### `ride/bidding/index.tsx`

**USE CASE**: bidding engine playground for ride prices.

### `ride/group/index.tsx`

**USE CASE**: pooled/group ride.

### `ride/airport.tsx`

**USE CASE**: airport transfers.

### `ride/split.tsx`, `ride/share.tsx`

**USE CASE**: split fare with contacts / share trip link.

### `ride/schedule.tsx`

**USE CASE**: book ahead with date/time slots.

### `ride/history.tsx`

**USE CASE**: past rides list.

### `ride/saved-routes.tsx`

**USE CASE**: favorite routes (fast re-book).

### `ride/safety.tsx`

**USE CASE**: in-ride safety: share ETA, emergency contacts, SOS.

### `ride/report-driver.tsx`

**USE CASE**: report a driver with reasons + evidence.

### `ride/receipt.tsx`

**USE CASE**: ride receipt breakdown.

### `ride/rate.tsx`

**USE CASE**: star rating + tip.

### `ride/analytics.tsx`

**USE CASE**: ride history analytics.

### `ride/dispute/index.tsx`

**USE CASE**: open/dispute a charge.

### `ride/delivery-tracker.tsx`

**USE CASE**: unified delivery progress stepper (v85 plan item).

### `ride/details/[id].tsx`

**USE CASE**: richer ride detail (deep link from history/search).

---

## 6. EAT MODE — `app/eat/*`

- **`eat/index.tsx`** (fullScreenModal): category chips, promos, restaurant cards (rating/delivery time). → `/eat/restaurant/[id]`.
- **`restaurant/[id].tsx`**: menu grouped by section, dish cards, add-to-cart.
- **`customization-modal.tsx`**: options bottom sheet (sizes/extras) recomputing price.
- **`cart.tsx`**: vendor-grouped cart, steppers, subtotal.
- **`checkout.tsx`**: **3-step wizard** Delivery → Payment → Confirm; promo `SAVE10`. → `checkout-confirm`.
- **`checkout-confirm.tsx`**: success + order ID.
- **`order-tracking/[id].tsx`** + **`order-live.tsx`**: restaurant-prep → rider-assigned → on-way → delivered stepper + map.
- **`social.tsx`**: foodie feed.

---

## 7. SHOP MODE — `app/shop/*`, `app/cart`, `app/checkout`, `app/ucp`

- **`shop/index.tsx`** (fullScreenModal): source filter chips (TechZone, OK Zimbabwe…), category grid, promos.
- **`storefront/[id].tsx`**: vendor storefront + inventory.
- **`product/[id].tsx`**: variant selectors, **dual USD+ZiG pricing**, price-comparison link, price-alert toggle.
- **`collections.tsx`** (shopping lists), **`smart-list.tsx`**, **`ai-assistant.tsx`** (shopping assistant).
- **`price-comparison/[id].tsx`**: side-by-side vendor prices. **`price-alerts.tsx`**: drop notifications.
- **`cart-sharing.tsx`**: share cart. **`savings-goal.tsx`**: savings toward a product.
- **`cart/index.tsx`**: cross-vendor cart, promo (`SAVE10` → 10%), `subtotal + $2.00 delivery + 15% tax − discount`; Clear Cart Alert; → `/checkout`.
- **`checkout/index.tsx`**: 4-step wizard (Pickup/Delivery → Address → Payment w/ split-payment → Review); `tax = subtotal×0.15`; Place Order → `placeOrder(...)` + `clearCart()` + `router.replace('/receipt')`.
- **`order-tracking/[id].tsx`**: order status.
- **`grocery/index.tsx`**: multi-store grocery — store strip, aisle tiles (produce 24, dairy 18, meat 15, bakery 12, beverages 30…), per-aisle product grid w/ steppers, delivery prefs (substitution, day, slot), cart `Record<productId, qty>`, `cartTotal = Σ price×qty`.
- **`ucp/index.tsx`**: Universal Catalog Protocol — purple hero, search "2,000+ products", category pills, quick actions (Global Cart→`/ucp/global-cart`, Sell on UCP→`/ucp/merchant-onboarding`, UCP Dashboard→`/provider/ucp-dashboard`, Browse All→`/shop`), Featured Merchants (OK Zimbabwe, TM Pick n Pay, Mbare Veg Market, Chipinge Crafts).
- **`ucp/global-cart.tsx`**: multi-merchant cart, USD/ZW$ dual pricing, per-merchant delivery fee $2.50, sticky checkout footer.
- **`ucp/merchant-onboarding.tsx`** (fullScreenModal): 4-step wizard (Business Info → Contact → Location → UCP Profile), `BUSINESS_TYPES` formal/informal/vendor, profile id `UCP-${type}-${Date.now()%1000}`, per-step `Alert` validation → `safeBack()`.

---

## 8. ERRANDS MODE — `app/errands/*`

- **`index.tsx`** (fullScreenModal): 18+ service catalog (`ServiceConfig`), each with icon/color/rates. → `/errands/service-form`.
- **`service-form.tsx`**: **dynamic form engine** — renders fields from `ServiceField`: text, number, slider, dropdown, checkboxes, toggle, schedule, address, photo_upload, dimensions, multi_input, textarea, phone. → post-task.
- **`post-task.tsx`**: urgent-auction toggle, budget slider, posting.
- **`tasker-search.tsx`**: tasker list (ratings/rates). **`tasker/[id].tsx`**: profile.
- **`task-details/[id].tsx`**: state machine card (posted → accepted → on-way → done), chat CTA, cancel.
- **`checkout.tsx`**: payment. **`tracking/[id].tsx`**: live progress. **`chat/[id].tsx`**: thread. **`history.tsx`**, **`rate/[id].tsx`**, **`favorites.tsx`** (saved taskers).
- **`booking/index.tsx`**: book local providers — tabs Book New / My Bookings; step1 category grid (cleaning, repair, wellness, consultation, photography, tutoring, events, other) → provider list (Sara Cleaning 4.8/152, FixIt Pro 4.6/89, Zen Massage 4.9/234) → date chips → time grid (8AM–6PM); step2 confirm ($35 fixed) → Confirm & Book; My Bookings with reschedule/cancel.

---

## 9. WALLET & FINANCE — `app/wallet/*` + finance screens

### `wallet/index.tsx`

**USE CASE**: money hub.
**LAYOUT**: gradient balance card w/ USD/ZiG/GBP pills → 7 quick actions (Add Money, Send, Convert, Cards, Float, Connect, Loyalty) → summary (Total In/Out/Transactions) → saved cards strip → month chips → transaction list → Financial Services grid (Savings, Insurance, Diaspora, Life Vault).
**WORKFLOW**: currency pill re-renders balance; quick actions→`/wallet/topup`·`/send`·`/cards`·`/float`·`/connect-card`·`/loyalty`; txn→`/receipt`; services→`/savings`·`/insurance`·`/diaspora`·`/life-vault`.
**LOGIC**: `balance = user.wallet`; totals from `MOCK_TRANSACTIONS` sign; `TRANSACTION_CATEGORIES` icons/gradients.

### `wallet/send/index.tsx`

**USE CASE**: P2P transfer.
**LOGIC**: 3-step `contact|amount|confirm`; amount ≥ $1; quick chips $10/20/50/100/200; fee **$0.50** fixed; total = amount+0.50; Confirm→`safeBack()`.

### `wallet/topup/index.tsx`

**USE CASE**: fund wallet.
**LOGIC**: presets $10/25/50/100/200 or custom; methods EcoCash (+263 77 111 2222), Visa •••• 4242, Bank Transfer NMB, ZipIt; fee $0; disabled until amount > 0.

### `wallet/cards/index.tsx`

**USE CASE**: saved cards.
**LOGIC**: Visa 4242 (default), Mastercard 8899, EcoCash 771234; inline add form; banner→`/wallet/connect-card`.

### `wallet/connect-card/index.tsx`

**USE CASE**: virtual debit card engine.
**LOGIC**: `issueCard(usr_12345, James Moyo, visa, virtual, daily 500, monthly 5000)`; tabs card/activity/offline; `authorizeTransaction` (approved→prepend txn, offline→queue); `freezeCard/unfreezeCard`; `processOfflineQueue` sync.

### `wallet/float/index.tsx`

**USE CASE**: BNPL/credit line.
**LOGIC**: `openFloatAccount(totalSpent 1250, 48 orders, 180 days, 0 disputes)`; tabs overview/borrow/repay; `requestLoan→approveLoan→disburseLoan`; guarded by `account.activeLoanId === null`; late status via `checkLoanStatus`.

### `wallet/gift-cards.tsx`

**USE CASE**: branded gift cards w/ QR.
**LOGIC**: tabs my-cards/send/redeem; send presets $15/25/50/100/250/500; `createGiftCard`→`addGiftCard`; `redeemGiftCardByCode`.

### `savings/index.tsx`

**USE CASE**: goal-based savings.
**LOGIC**: goals (School Fees $800/$520 due 31 Aug 2026; Emergency Fund $2000/$2000 completed; Holiday Trip $1500/$340 due 20 Dec 2026); `totalSaved = Σ collected`; `percent = min(collected/target×100, 100)`.

### `insurance/index.tsx`

**USE CASE**: assurance products (Ride/Health/Property).
**LOGIC**: product cards (price/mo, price/yr, rating, members, benefits); detail panel; Ride benefits: accident $10k, passenger liability, 24/7 claims.

### `family-fund/index.tsx`

**USE CASE**: pooled family savings.
**LOGIC**: "Moyo Family Fund", target 31 Dec 2026, contributions (James $1200, Rudo $900, Tendai $600, Chiedza $500), dated history; `percent = round(collected/target×100)`.

### `life-vault/index.tsx`

**USE CASE**: single store of bills/insurance/docs/subscriptions/contracts.
**LOGIC**: `UnifiedSearchBar`, stat tiles, category tabs (All/Bills/Insurance/Documents/Subscriptions/Family), sort (dueDate/name/category), `mockLifeVaultItems`, `monthlyTotal` for bills+subscriptions, StatusBadges overdue/due_soon/expiring/pending/active.

### `diaspora/index.tsx`

**USE CASE**: cross-border remittance hub.
**LOGIC**: services grid (Money Transfer, Bill Pay, Gift Support, Shopping, Stablecoin USDC), rates USD→ZWL 36.50 / GBP→USD 1.27, USDC balance $2,450, transfers in GBP (Mama Joy £50…), links→`/family-fund`, `/wallet/send`, `/concierge`.

### `receipt/index.tsx`

**USE CASE**: post-purchase receipt.
**LOGIC**: derived from `useApp().currentOrder` (orderNumber, date, items, subtotal, deliveryFee, 15% tax, discount 0, total, paymentMethod); Done→`clearOrder()`+`router.replace('/')`; empty→`router.replace('/')`.

### `loyalty/index.tsx`

**USE CASE**: points, tiers, Pro upgrade.
**LOGIC**: 2,450 pts; Go Pro $4.99/mo (Priority Dispatch, 2x coins, Priority Support, Pro Badge); earn (Shop 1pt/$1, Refer +500, Review +50, Share +25); redeem (Free Delivery 200, $5 Off 400, $10 Off 750, 10% Cashback 500); `canRedeem = balance ≥ cost`.

### `concierge/index.tsx`

**USE CASE**: shopping/remittance concierge.
**LOGIC**: tabs New Request/Track/Remit; category pills; shipping speeds economy 14d/standard 10d/express 5d/priority 2d; `estimateTotalCost({itemCost, destinationCountry, fulfillmentSpeed})` → 12% service fee; `createRequest→generateQuote→acceptQuote`; remit→`/wallet/send`, `/diaspora`.

---

## 10. SOCIAL & COMMUNITY

### `social/index.tsx`

**USE CASE**: hyperlocal help feed.
**LAYOUT**: tabs feed/friends/me; feed = create-post banner, Friend Activity cards, Community Posts (Offering success badge vs Needed warning badge, responses, like/comment/share); friends = search, Pending (Accept/Decline), All Friends (online dot, mutual count→`/social/profile/[id]`); me = profile (Tafadzwa M., Pro Member, stats, activity).
**LOGIC**: friend search lowercased; `help_offered` vs `help_needed` post types.

### `social/profile/[id].tsx`

**USE CASE**: friend's profile.
**LOGIC**: `profile = FRIEND_PROFILES[id] || f1`; badges per friend; Message→`/messages`; Add Friend no-op.

### `community/index.tsx`

**USE CASE**: P2P classifieds w/ trust.
**LOGIC**: `searchListings(MOCK_LISTINGS, {category, query, sortBy:'recent'})`; categories Goods/Services/Housing/Transport/Food; `handlePost` guards title+price → `createListing`; listings incl. iPhone 13 Pro $650, Photography $85, 2-Bed Apartment $450, Carpool to Mutare $15; URGENT/Negotiable badges.

---

## 11. B2B & CROSS-MODE

### `b2b/index.tsx`

**USE CASE**: wholesale marketplace + RFQ.
**LOGIC**: categories Wholesale/Manufacturing/Agriculture/Services/Logistics; suppliers (ZimAgro 4.8/142/MOQ50 verified, Cape Mills 4.6/87 premium, FreshField 4.2/53 new); bulk products (Maize Meal 25kg $18.50, Sunflower Oil 5L $12, Cotton Fabric Roll $34.75, Packaging Boxes 50pk $9.20, "15% off 500+"); RFQ form; BadgeChip verified/premium/new.

### `all-services/index.tsx`

**USE USE**: master index of every route.
**LOGIC**: pure static `CATEGORIES` (Transport, Food, Shopping, Services, Finance, Community, Business, Provider Tools, Tools); each item `{label, icon, route, color}` → `router.push(route)`.

### `master-order/index.tsx`

**USE CASE**: multi-leg orders (Ride+Shop+Eat+Errands) with escrow.
**LOGIC**: `MODE_COLORS` (ride #00695C/shop #004D40/eat #4CAF50/errands #00897B); cards = master ID + leg rows (mode icon, provider, desc, amount, status ✓/○/…), escrow row; detail modal + "Track All Legs".

### `orchestrate/index.tsx`

**USE CASE**: combined workflows — predefined chains spawn master orders.
**LOGIC**: `CHAIN_DEFINITIONS` → `createChainOrder(user.id, chainId, 'wallet')` → `addMasterOrder`; `getReadyLegs`/`getMasterProgress`; auto-trigger (flash) vs manual (hand) steps; wallet pill→`/wallet`; active = status 'active'|'partially_completed'.

### `intelligence/index.tsx`

**USE CASE**: AI spending insights (experimental).
**LOGIC**: `MOCK_PROFILE` (totalSpent30d 1845; modeSpend ride 320/eat 240/shop 890/errands 145/business 250; 42 orders; 4.7 rating; preferred OK Zimbabwe/Chicken Inn/Tinashe M./ZESA; mostUsed 'shop'); `getSmartSuggestions(query, ["Nando's Order #2041"])`; severity/trend colors; suggestion tap→`router.push(action)`.

### `memories/index.tsx`

**USE CASE**: "Memory Lane" milestones + surprise rewards.
**LOGIC**: `MEMORY_ICONS` (first_ride/first_order/milestone/anniversary/favorite/year_in_review); `SURPRISE_ICONS`; Claim Now→adds milestone memory + marks claimed via context.

### `analytics/index.tsx`

**USE CASE**: spending insights.
**LOGIC**: periods This Week/Month/Year; KPIs (Spent $1,245, Orders 23, Savings $89, Points 2,450); weekly bar chart ratios (bar = ratio×120); categories (Food $420, Shopping $380, Bills $245, Transport $200); txn list (Chicken Inn −$12.50…).

---

## 12. PROVIDER DASHBOARDS — `app/provider/*`

All use `ProviderTabBar` via `Tabs` in `_layout.tsx`; `useSafeBack()`; 600ms skeletons.

### `provider/index.tsx` — Provider Hub

**USE CASE**: entry hub for all dashboards.
**LAYOUT**: gradient action cards (icon, title, subtitle, chevron); footer receipt personalization.
**WORKFLOW**: tap → `/provider/*` route.

### Driver — `driver-dashboard/{index,growth,settings}`

- **index**: availability toggle; ride requests `#RIDE-501 Chiedza N. 12min → Borrowdale $12.50`, #RIDE-502 #RIDE-503; accept/decline moves to processed; earnings Today $142/8, Yesterday $186/11.
- **growth**: gamified — `MOCK_DRIVER` (silver tier, xp 780, 340 rides, $4,850, 4.8, streak 5); `getTier/generateDailyChallenges/buildLeaderboard/claimChallengeReward/awardBadge/getNextMilestone`.
- **settings**: toggles (available/autoAccept/quietRide/petFriendly); links to sobriety-check, sobriety-declaration, vehicle-documents, verification, receipt-personalization.
- **sobriety-check**: reaction test `initiateSobrietyCheck('random')→completeSobrietyCheck()`; threshold `SOBRIETY_REACTION_THRESHOLD_MS`; failure → `sobrietyViolations++`, blocked-until.
- **sobriety-declaration**: 4 toggles (18+, valid license, sober 12h, roadworthy) gate "Start Driving" → `recordSobrietyDeclaration()`.
- **vehicle-documents**: `DOC_ROWS` all approved (registration/insurance/roadworthy/photos).
- **verification**: `getComplianceItems()` statuses verified/pending/missing/expired.

### Shop — `shop-dashboard/{index,orders,inventory,analytics,settings}`

- **index**: active orders `#ORD-1042 iPhone 15 Pro ×1 $1,299 Pending`, #ORD-1041 Preparing, #ORD-1040 Processing; recent #ORD-1039/1038 Delivered/1037 Cancelled; quick actions (SemanticColors.shop).
- **orders**: tabs Active/Completed/Cancelled w/ counts; `#ORD-1036..1042`.
- **inventory**: category pills + Low Stock switch; `inv1..inv8` (iPhone 15 Pro $899 stock 12 … Cooking Oil 2L $8 stock 60, Coffee Maker 0); +/- steppers.
- **analytics**: stats (Sales $12,845 +18%, Orders 342, Avg $37.56, Conv 3.2%−0.4%); weekly bars `SALES_DATA [320,450,380,520,610,780,490]`; top products (Organic Maize Meal 89 sold $534…).
- **settings**: toggles open/autoConfirm/localDelivery/acceptReturns.

### Restaurant — `restaurant-dashboard/{index,orders,menu,settings}`

- **index**: incoming orders `#RES-2081 Tatenda P. Chicken & Chips ×2 $18.50 New 2min` w/ accept; menu count; revenue snippet.
- **orders**: tabs New/Preparing/Ready/Completed; `STATUS_CONFIG` per status; advance moves order + tab bucket.
- **menu**: categories All/Mains/Pizza/Drinks/Sides; `m1..m8` (Chicken & Chips $8.50, Burger $10, Pizza Large $14, Milkshake $4 unavailable, Coke $1.50…); availability switch.
- **settings**: open/autoConfirm/prepAlerts/pickupOnly.

### Tasker — `tasker-dashboard/{index,available-tasks,tasks,settings}`

- **index**: active `#TSK-298 Furniture Assembly 60% 45min`, `#TSK-297 Garden 30%`; available `#TSK-301 Cleaning $25 Borrowdale 3.2km High` etc.; earnings Today $185/4.
- **available-tasks**: filter pills + apply → Toast; `mockTasks`; `CATEGORY_ICON_MAP`.
- **tasks**: tabs Active/Completed/Cancelled; `#TSK-298..292`.
- **settings**: skill chips (`Delivery, Shopping, Assembly, Cleaning, Moving, Tech Support`); toggles.

### Vendor — `vendor-dashboard/index`

**LOGIC**: sub-tabs listings/orders/inbox/earnings; `LISTINGS` L-001 (iPhone 15 Pro Max $1,299, 234 views, 18 favs, active), MacBook Air M3 $1,099, AirPods Pro 2 $249, iPad Air $599 draft.

### Business Provider — `business-provider-dashboard/index`

**LOGIC**: `clientList` (Econet Wireless Fleet Maintenance $12,000 Active; OK Zimbabwe Janitorial $8,500; NMB Bank Security $15,000 Pending; Delta Corp Logistics $6,200 Negotiating); projects w/ progress bars; `ClientStatus` active/pending/negotiating/paused.

### UCP Provider — `ucp-dashboard/index`

**LOGIC**: sub-tabs overview/merchants/products/sync; `MERCHANTS` (OK Zimbabwe formal 4.5★ 1250 orders 3400 items verified active; TM Pick n Pay; Spar; Mbare Fresh Produce informal unverified 85 items); sync feed status.

### Support — `support-dashboard/index`

**LOGIC**: filter tabs all/open/in_progress/waiting/resolved/closed; `TICKETS` TCK-1001 (James M. Ride, "Driver never showed up — charged $12.50", high/open) … TCK-1004 (Chiedza M. Payment, critical); priority dot + search.

### Fleet — `fleet-management/index`

**LOGIC**: sub-tabs workers/vehicles/attendance/create; `WORKERS` (Tinashe M. driver available 4.8 $4,850 DEF 5678; Sarah C. tasker on_task; Blessing N. offline); `FleetVehicle` statuses.

### Worker — `worker-dashboard/index`

**LOGIC**: available jobs (JOB-101 Store Assistant OK Mart Borrowdale $12/hr Part-time Urgent; JOB-102 Delivery Rider $8/hr+tips; JOB-103 Warehouse Packer $10/hr Full-time); My Applications (APP-01 Interview Aug 2 2026, APP-02 Pending Jul 29 2026).

### White-Label — `white-label/index`

**LOGIC**: sub-tabs Branding/Features/Payments/Localization/API; `MODULES` (ride/shop/eat/errands/business/diaspora/community); `createWhiteLabelConfig('partner_tnd_001','Tiendesei ZW')`; `updateBranding/toggleFeature/setEnabledModules/validateConfig/isModuleEnabled`.

### `receipt-personalization.tsx`

**LOGIC**: `RECEIPT_THEMES` (Warm #F59E0B, Playful #EC4899, Classic #6366F1, Premium #00695C); `THANK_YOU_ANIMATIONS` (sparkles/hearts/confetti/none); live preview; saved via `setReceiptPersonalizationConfig`.

---

## 13. MERCHANT / CREATOR / ADMIN

### Merchant (kitchen) — `merchant/*`

- **`index.tsx`** (fullScreenModal): kitchen order cards w/ per-dish status chips + prep timers, menu availability, `QRCode` card; `KitchenOrder {id, dishName, quantity, instructions, price, status, elapsedSeconds, targetPrepSeconds, customerName}`; `STATUS_COLORS` new_order/accepted/preparing/ready.
- **`order/[id].tsx`**: single order detail; `useLocalSearchParams` id; `mockOrderDetails` (`#1044 Salmon Roll ×3 $42 target 600s Yuki T.`); interval-driven elapsed timer; status actions w/ Alert.
- **`analytics.tsx`**: period selector today/week/month; `revenueDataByPeriod` (today [120,210,380,400,350,180,95]); top dishes; video stats; rating buckets.

### Creator — `creator/*`

- **`index.tsx`**: quick actions (Upload→`/creator/upload`, Analytics, Earnings); video list; `STATUS_COLORS` live/processing/moderation/rejected/uploading/draft; `formatViews` (1M/1k/raw).
- **`upload.tsx`**: restaurant picker (Chicken Inn, Galito's, Pizzinni, Amanzi, Ocean Basket) → menu chips → title/desc → simulated `Animated` upload progress.
- **`analytics.tsx`**: periods 7d/30d/all; funnel Views 141,930 → 85,158 → 28,386 → 435 orders; revenue/video bars.
- **`earnings.tsx`**: gradient balance card + Cash Out (stub); payouts p1..p6 (Jul 15 $86.25 paid … Aug 1 $217.65 pending); `STATUS_CONFIG` paid/pending.

### Admin — `admin/*`

- **`index.tsx`**: 7 tabs (Overview/Users/Transactions/Disputes/Compliance/Settings/UCP); role guard `user.role !== 'admin'` → signOut + `/auth/login`; `PLATFORM_METRICS` (15k users, $450k revenue, 125k orders, 350 providers, 0.8% disputes, 4.5k DAU); users freeze/unfreeze; disputes refund/resolve; compliance clear-block/penalize; promo modal (`WELCOME10`, `SAVE20`, `FREERIDE`); revenue split Ride 45/Shop 30/Eat 20/Errands 5%; fees Ride 15/Shop 12/Eat 12/Errands 10/Pro 2%; health (API 42ms, uptime 99.98%, queue 23 warning); UCP sync errors (GMC-12345 feed failed).
- **`orders.tsx`**: merges `mockKitchenOrders` + `mockDispatchLog`; search/filter All/Active/Completed/Cancelled; expandable cards; `STATUS_STYLES` for 11 statuses; active-set logic.
- **`riders.tsx`**: live fleet map (simulated Harare); dot position `((lon−31.02)/0.04)*100` ×, `((lat+17.835)/0.03)*100` y clamped 5–90%; `STATUS_COLORS` available(busy warning)/offline slate; telemetry expansion.

---

## 14. UTILITY & DEMO SCREENS

- **`search/index.tsx`**: universal search — mode filters (all/shop/eat/ride/errands/orders/life_vault/professionals), voice mock (2.5s → "Wireless Earbuds Pro"), recents/trending/suggestions (`AUTO_SUGGESTIONS` by 4-char prefix), `MOCK_SEARCH_RESULTS` (12, `relevanceScore`), filter logic `title/subtitle/vendor includes(query)` + mode match sorted by score; result→`router.push(route)`.
- **`notifications/index.tsx`**: inbox grouped Today/Yesterday/Older; `MOCK_NOTIFICATIONS` 6 (Ride Confirmed, Order Shipped, ZESA bill $20, Payment $58 from Tinashe UK, SAVE20 promo, EcoCash top-up $25); tap marks read; Mark all read.
- **`messages/index.tsx`**: inbox (search, initial avatars); `MOCK_CONVERSATIONS` 6; rows inert.
- **`support/index.tsx`**: support-agent queue — stats (Open/In Progress/CSAT 92%/Avg resolve), tabs, tickets `TKT-1047..1043`, Take/Resolve, thread + notes modal, KB articles (5), CSAT surveys; role-guarded (support).
- **`safety/index.tsx`**: safety center — score 87/100, SOS concentric circles, contacts (Sarah Moyo, David Moyo), recent actions; actions decorative.
- **`dark-mode-demo/`**: theme sandbox; `getThemeColors(ThemeMode)`; System maps to dark (known quirk).
- **`language-demo/`**: i18n — en/Shona/isiNdebele (nd "Coming soon"); `i18n.setLanguage`.
- **`offline-demo/`**: simulates offline w/ cached list + fake 2s sync (no real engine).
- **`push-notifications/`**: 8 category toggles + quiet hours 22:00–07:00; toasts only.
- **`wearable/`**: Apple Watch (connected) / Galaxy (available) / Fitbit (coming soon); per-device settings.
- **`widgets/`**: 6 home-screen widget previews (balance $245.00, recentOrders, priceAlerts, ride, quickActions, deliveryTracker); Manage counts.
- **`onboarding`/`auth`**: see §4.

---

## 15. Cross-Cutting Patterns

1. **Loading**: 600ms `SkeletonLoader`/`SkeletonCard` gate on nearly every screen.
2. **Feedback**: `haptics` on taps/selections; `Toast` for transient success/errors; `Alert` for confirmations.
3. **Dual currency**: USD + ZiG shown on product/order surfaces; wallet toggle USD/ZiG/GBP.
4. **Role gating**: admin/support screens `signOut` if role mismatch.
5. **Navigation**: `useSafeBack()` header backs; modal presentations for primary mode entry; `router.replace` for terminal flows (onboarding→tabs, checkout→receipt).
6. **Mock data**: localized Harare/Zimbabwe names, places, stores, phone numbers in `src/data/*`.
7. **State**: single `AppContext` store; services layer holds pure logic (engines); screens are thin presenters.

---

## 16. Screen Count Summary

- Tabs: 5 · Auth/Onboarding/Profile/Settings: 13 · Ride: 26 · Eat: 9 · Shop+Grocery+Cart/Checkout+UCP: 15 · Errands+Booking: 13 · Wallet/Finance: 14 · Social/Community: 3 · B2B/Cross-mode: 7 · Provider dashboards: 54 · Merchant/Creator/Admin: 10 · Utility/Demo: 14 · **Total ≈ 183 screen files**.
