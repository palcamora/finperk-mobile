# AGENTS.md — frontend-mobile

## Overview

`frontend-mobile` is Finperk's cross-platform mobile application (iOS & Android) built with **React Native + Expo SDK 58 + TypeScript**. It consumes the same REST API (`/api/v1`) from `backend-api` as the web app.

## Key Rules & Conventions

1. **Monetary Amounts in Cents (`number` integer)**:
   - All API amounts and balances are **integer cents** (e.g., `-2550` = `-25,50 €`).
   - Always use `formatCentsToEUR(cents)` for rendering and convert user inputs in euros to integer cents (`Math.round(euros * 100)`) before calling the API.
2. **Token Storage**:
   - Store the JWT `access_token` and rotating `refresh_token` in `expo-secure-store` (never plain `AsyncStorage`).
3. **GoCardless Deep-Link Redirect & Local Sandbox Flow**:
   - Use custom URL scheme `finperk://accounts/callback` (via `expo-web-browser` / `Linking`) as the `redirect_uri` when calling `POST /api/v1/accounts/connect` or `POST /api/v1/accounts/:id/reconnect`.
   - Upon redirect return (or immediately when testing against the backend's local `SANDBOXFINANCE_SFIN0000` simulator), invoke `POST /api/v1/accounts/complete` with the `requisition_id` (or callback `ref`).
4. **Push Notifications (FCM / APNs)**:
   - After login, request notification permissions and register the native device token via `POST /api/v1/notifications/devices` (`{ token, platform: "android" | "ios" }`).
   - Before logout, unregister the token via `DELETE /api/v1/notifications/devices` so logged-out devices do not receive financial alerts.

## Commands

```bash
pnpm install        # Install dependencies with pnpm
pnpm start          # Start Expo dev server
pnpm run android    # Launch on Android emulator/device
pnpm run ios        # Launch on iOS simulator/device
pnpm run typecheck  # tsc --noEmit
pnpm run lint       # ESLint check
pnpm run format     # Prettier format
pnpm run test       # Run tests
```
