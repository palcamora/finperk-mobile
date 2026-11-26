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

### Connecting from a Physical Device (Local Network)

On a physical phone, `localhost:8080` points to the phone itself, not your PC:
- By default in Expo Go, `frontend-mobile` automatically detects your PC's LAN IP from Metro and connects to `http://<PC_LAN_IP>:8080/api/v1`.
- You can also set it explicitly in `frontend-mobile/.env` using `EXPO_PUBLIC_API_URL=http://<TU_IP_LOCAL>:8080/api/v1` and restart Expo with `pnpm start -c`.
- Make sure `backend-api` is reachable on port `8080` on your local network (Docker Compose and `go run` already bind to `0.0.0.0:8080`, just ensure your OS firewall allows incoming TCP on port `8080`).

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
