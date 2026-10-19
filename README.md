# Finperk — frontend-mobile

Cross-platform mobile application (iOS & Android) for **Finperk**, built with **React Native**, **Expo**, and **TypeScript**.

## Features

- **Mobile Dashboard & Accounts**: Real-time balances, monthly cashflow, and GoCardless PSD2 bank connection via deep linking (`finperk://`).
- **Transactions & Recategorization**: Browse movements, inspect pending vs. booked status, and recategorize expenses on the go.
- **Budgets & Push Alerts**: Native push notifications (FCM / APNs) for 80%/100% budget thresholds and 90-day bank consent renewal reminders.

## Local Sandbox & Demo Data

The mobile app supports both GoCardless Sandbox modes via `backend-api`:
- **Offline Local Sandbox** (when backend `GOCARDLESS_SECRET_ID` / `GOCARDLESS_SECRET_KEY` are empty): Links `SANDBOXFINANCE_SFIN0000` (`ES9121000418450200051332`) and populates 5 booked + 1 pending Spanish demo transactions (`2.845,60 €` balance).
- **Real GoCardless Sandbox (`SANDBOXFINANCE_SFIN0000`)**: Opens the GoCardless consent link via deep linking (`finperk://accounts/callback`) and completes the requisition to import Sandbox movements.

## Getting Started

```bash
pnpm install
pnpm start
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm start` | Start Expo development server |
| `pnpm run android` | Start app on Android |
| `pnpm run ios` | Start app on iOS |
| `pnpm run typecheck` | Run TypeScript compiler check (`tsc --noEmit`) |
| `pnpm run lint` | Run ESLint |
| `pnpm run format` | Format files with Prettier |
| `pnpm run test` | Run test suite |
