# RentEase — MANARA Property Management

Premium React Native (Expo + TypeScript + Expo Router) mobile app for **MANARA HOMES**, **MANARA CENTER**, and **GRANDEUR GOLD**.

## Features by Role
- **Admin (`admin@rentease.app` / `demo123`)**: Full portfolio dashboard, Properties CRUD, Tenants & Managers CRUD + granular permissions, Approval Requests (Before vs After diff + atomic approve/reject), Payments + PDF Receipts, Agreements + Renewals, Maintenance verification, SVG Reports & Audit Log.
- **Manager (`manager@rentease.app` / `demo123`)**: Scoped strictly to assigned properties, `<LockedAction>` approval requests (Add Tenant, Remove Tenant, Edit Rent/Details), Record Payment (respects `usePermissions`), Maintenance updates, Notifications & Profile.
- **Tenant (`tenant@rentease.app` / `demo123`)**: Friendly larger-text UI, Next Rent Due hero card, UPI Pay Rent flow + PDF Receipt, My Property, My Agreement, Maintenance tracking + 5-star feedback, Profile with OTP contact edit, Emergency contacts, Settings & FAQ.

## Tech Stack
- Expo SDK (TypeScript strict), Expo Router, React Native Reanimated, Moti, Zustand + AsyncStorage, i18next (English & Tamil with Noto Sans Tamil), React Hook Form + Zod, Expo Print & Sharing, FlashList, Supabase (Postgres, Auth, Storage, Realtime).

## Setup & Environment Variables
1. Copy `.env.example` to `.env`:
   - `EXPO_PUBLIC_USE_MOCK=true` (mock mode with real MANARA data) or `false` (live Supabase).
   - `EXPO_PUBLIC_SUPABASE_URL` & `EXPO_PUBLIC_SUPABASE_ANON_KEY`.
2. Run `npx expo start` to launch in Expo Go / Emulator.

## EAS Build (Android APK & iOS TestFlight)
- **Android Preview APK**:
  ```bash
  npx eas build --platform android --profile preview
  ```
- **iOS TestFlight**:
  ```bash
  npx eas build --platform ios --profile production
  npx eas submit --platform ios
  ```

## Manual QA Checklist
- [ ] **Flow 1 (Admin Approval)**: Manager submits `edit_rent` → Admin opens A9/A10 → Approves → Tenant rent updates everywhere + AuditLog & Notification created.
- [ ] **Flow 2 (Manager Remove Tenant)**: Manager opens Tenant Profile (M5) → Request Remove (M7) → Send for Approval → Success screen → Visible in My Requests (M9).
- [ ] **Flow 3 (Tenant Maintenance → Feedback)**: Tenant raises request (T8) → Tracks timeline (T9) → Admin marks Done (A14) → Tenant rates 5 stars (T10).
- [ ] **Language Toggle**: English ↔ Tamil updates all labels live and persists across reload.
- [ ] **RLS**: Manager cannot read unassigned properties; Tenant cannot read other tenants.
