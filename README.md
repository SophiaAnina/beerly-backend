# Beerly

Beerly is a student-focused app for discovering bars, the beers they serve, and reviews of both.

This README is shared by the two repositories and is identical in both:

| Part | Repository folder | Stack |
| --- | --- | --- |
| Backend (REST API) | `beerly-backend` | NestJS 12, TypeORM, PostgreSQL, JWT auth |
| Frontend (mobile app) | `beerly-frontend` | Expo / React Native, Expo Router, TypeScript |

Production API: <https://beerly-backend-production.up.railway.app> (hosted on Railway, see `railway.json`).

## Try the app (Android)

Install the distributed Android build from EAS:

<https://expo.dev/accounts/sophiaanina/projects/Beerly/builds/f00ea470-214d-4130-a6d0-09f2a5565a44>

1. Open the link on your Android phone and tap **Install** (or scan the QR code on the page).
2. Allow installing from this source if Android asks.
3. Open Beerly. The build talks to the deployed Railway backend, so no local setup is needed.

If the link says you have no access, ask the project owner (`sophiaanina` on Expo) to add you to the project.


## Running in development

Clone both repositories side by side, then set up the backend first.

### 1. Backend (`beerly-backend`)

```bash
cd beerly-backend
npm install
```

Create own .env from .env-example and fill in your own variables


```bash
npm start -c #To load the .env for the first time 
npm run start:dev #For development and watching changes
```
Backend scripts:

| Command | Description |
| --- | --- |
| `npm run start:dev` | Run with file watching |
| `npm run build` / `npm run start:prod` | Compile to `dist/` and run it |
| `npm run lint` | Lint with oxlint |
| `npm run format` | Format with Prettier |
| `npm test` | Unit tests (Jest) |
| `npm run test:e2e` | End-to-end tests |

### 2. Frontend (`beerly-frontend`)

```bash
cd beerly-frontend
npm install
```

Create `.env` with `.env-example` and fill in your own variables


`EXPO_PUBLIC_API_URL` is optional. When empty, the app uses the deployed backend at `https://beerly-backend-production.up.railway.app`. To use your local backend, set it to:

- Android emulator: `http://10.0.2.2:3000`
- Physical device on the same Wi-Fi: `http://<your-computer-LAN-IP>:3000` (allow port 3000 through your firewall)

Restart Expo with `npx expo start -c` after changing `.env`.


Frontend scripts:

| Command | Description |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm run android` | Build and run the Android app locally |
| `npm run web` | Run the web version |
| `npm run lint` | Lint with the Expo ESLint config |

## Testing the full flow locally

1. Start PostgreSQL and `npm run start:dev` in `beerly-backend`.
2. Set `EXPO_PUBLIC_API_URL` in `beerly-frontend/.env` to your local address (see above).
3. Start the app (`npm run android` or `npx expo start --dev-client`).
4. Register a user in the app and watch the backend terminal for the incoming requests.

## Builds (EAS profiles in `beerly-frontend/eas.json`)

| Profile | Use |
| --- | --- |
| `development` | Development client, internal distribution |
| `preview` | Internal test build |
| `production` | Store release, auto-incremented version |

```bash
eas build --profile preview --platform android
```

## Deployment

- Backend: Docker image built from `Dockerfile`, deployed to Railway (`railway.json`) with PostgreSQL. Set the environment variables from the table above in the Railway service.
- Frontend: built with EAS Build and distributed through the Expo build link above.


