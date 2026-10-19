# Finperk — frontend-mobile

Cross-platform mobile application (iOS & Android) for **Finperk**, built with **React Native**, **Expo**, and **TypeScript**.

## Features

- **Mobile Dashboard & Accounts**: Real-time balances, monthly cashflow, and GoCardless PSD2 bank connection via deep linking (`finperk://`).
- **Transactions & Recategorization**: Browse movements, inspect pending vs. booked status, and recategorize expenses on the go.
- **Budgets & Push Alerts**: Native push notifications (FCM / APNs) for 80%/100% budget thresholds and 90-day bank consent renewal reminders.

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
