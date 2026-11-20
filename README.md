# FleetTrackPRO Frontend

FleetTrackPRO is a React/Vite fleet management interface for the existing FleetTrackPRO API.

## Technologies

- React
- Vite
- JavaScript and JSX
- HTML and CSS
- Fetch API
- Controlled React forms
- State-based navigation (no router)

## Installation

```powershell
cd C:\Users\Youcode\Desktop\fleettrack-frontend
npm install
```

No router, Redux, Axios, React Query, or additional UI library is used.

## Start the application

Start MongoDB, Redis, MinIO, and the existing FleetTrackPRO backend first.

```powershell
cd C:\Users\Youcode\Desktop\brief 3\fleet-api
npm start
```

In a second terminal:

```powershell
cd C:\Users\Youcode\Desktop\fleettrack-frontend
npm run dev
```

Open `http://127.0.0.1:5173`.

## Backend connection

Development requests use `/api/v2` and are proxied to `http://localhost:3000` through Vite.

For a different backend, set `VITE_API_URL`, for example:

```text
VITE_API_URL=http://localhost:3000/api/v2
```

Set `VITE_API_URL` before creating a production build.

## Features

- Email/password login with backend validation
- Loading and login error states
- 401 and 403-compatible error handling
- Role detection from the signed JWT
- In-memory access session and logout
- Separate administrator and driver interfaces
- Admin dashboard statistics and recent trips
- Driver filtering, detail view, creation, suspension and reactivation
- Truck filtering, detail view, creation, editing and archiving
- Driver trip list, start trip, enter mileage/fuel data and complete trip
- Responsive desktop and mobile layout

## API endpoints used

Authentication:

- `POST /api/v2/auth/login`
- Request: `{ "email": "...", "password": "..." }`
- Response: `{ "accessToken": "...", "refreshToken": "..." }`

Admin:

- `GET /api/v2/drivers`
- `POST /api/v2/drivers`
- `PATCH /api/v2/drivers/:id/suspend`
- `PATCH /api/v2/drivers/:id/reactivate`
- `GET /api/v2/trucks`
- `POST /api/v2/trucks`
- `PUT /api/v2/trucks/:id`
- `DELETE /api/v2/trucks/:id`
- `GET /api/v2/trips`

Driver:

- `GET /api/v2/trips/my`
- `PATCH /api/v2/trips/:id/status`
- `PATCH /api/v2/trips/:id/data`

## Known limitations

- The backend has no driver profile edit endpoint, so editing driver accounts is not implemented.
- The login response contains tokens only. The frontend identifies the account with the role from the JWT.
- Automatic refresh-token rotation is not implemented; the access token remains in memory until logout or a 401 response.
- MongoDB, Redis, and MinIO must be running for real backend login and management operations.

## Verification

```powershell
npm run lint
npm run build
npm run dev
```
