# Nexus FMS Mobile App (Android + iOS)

A cross-platform field operations application built with **React Native**, **Expo SDK 52**, and **TypeScript**, connected to the live **Nexus FMS Railway Production Backend**.

---

## 📱 Platforms Supported

- ✅ **Android** (`.apk` direct install & `.aab` Google Play Store release)
- ✅ **iOS** (`.ipa` TestFlight & App Store release)
- ✅ **Tablet & Foldable Responsive** (Adaptive flex layouts)

---

## 🏗 Architecture & Live Backend

- **Backend API Base URL**: `https://nexusfmsbackend-production.up.railway.app/api/v1`
- **Authentication**: JWT Bearer token encrypted in `expo-secure-store`.
- **Media Origin**: Dynamic resolver mapping `/uploads/...` to live Railway origin.
- **Native Integrations**:
  - `Linking.openURL('tel:...')` for immediate customer phone calls.
  - Native Map Intent (`maps:0,0?q=...` on iOS Apple Maps, `geo:0,0?q=...` on Android Google Maps).
  - `Share.share()` for native sharing of resident booking and quote photo links.
  - `expo-image-picker` for camera proof capture and photo gallery selection.

---

## 👥 Role-Based Capabilities

### 1. 🔧 Maintenance Technician (`MAINTENANCE_STAFF`)
- **My Jobs**: Filter assigned tasks by Active, Ready to Dispatch, Waiting Booking, Quotes.
- **Job Detail**: Complete scope, resident details, **Call Resident** button, **Open Maps Navigation** button.
- **Atomic Job Completion**:
  - Written report summary notes (`completion_report`).
  - Required After completion photo proofs (`afterPhotos`).
  - Optional Before condition photos (`beforePhotos`).
  - Optional Receipts & Invoices (`receipts`).
  - Warehouse stock picker & custom materials table with "No Parts Used" toggle.
- **Job Cancellation & Rescheduling**:
  - Written justification for 48h cancellation rule.
  - Optional screenshot / SMS proof upload.
- **Completed History**: Search and browse past jobs.
- **Edit Evidence**: Reconcile parts, delete existing server media, and upload additional proof photos.
- **Shift Schedule**: Daily timeline, shift hours (08:00 - 17:00), and break times (12:00 - 13:00).

---

### 2. 🏢 Office Team (`OFFICE_TEAM`)
- **Bookings**: Manage appointments and reschedule date/time slot/technician.
- **Dispatch Calendar**: Visual timeline across all field technicians.
- **Booking Links**: Generate self-booking tokens and share links directly to residents.
- **Quote Requests**: Generate condition photo request tokens and inspect uploaded resident images.

---

### 3. 🛡 Office Admin (`OFFICE_ADMIN`)
- **Executive Dashboard**: Real-time KPI counts across 5 stages, active staff workload, and recent activity.
- **5-Stage Kanban Pipeline**: Move work orders between *Quotes*, *Completed Quotes*, *Jobs Waiting Booking*, *Jobs*, and *Completed Jobs*.
- **Warehouse Inventory**: Manage parts catalogue, filter by Low Stock (< threshold), and restock quantities.
- **Staff Directory**: Active technicians roster, shift hours, and direct phone dialer.
- **Residents Directory**: Customer database with property addresses and native map linking.

---

## 🚀 Running the App

### Start Development Server
```bash
cd nexus-mobile-app
npm start
```

### Run on Android Device / Emulator
```bash
npm run android
```

### Run on iOS Device / Simulator (macOS)
```bash
npm run ios
```

### Type Check
```bash
npm run type-check
```

---

## 📦 Building Production Binaries (EAS Build)

### Build Android APK (Direct Test Installation)
```bash
npx eas-cli build --platform android --profile preview
```

### Build Android Production AAB (Google Play)
```bash
npx eas-cli build --platform android --profile production
```

### Build iOS Production (App Store / TestFlight)
```bash
npx eas-cli build --platform ios --profile production
```
