# Launchpad

Launchpad is a job and internship application tracker for the web, iOS, and Android. Keep your applications, statuses, and notes in one place and see what changed most recently.

**[Open Launchpad in your browser](https://launchpad-web-gayk.onrender.com)** to create an account and add your first application.

## Features

- **Dashboard:** See your application count and most recently added application.
- **Applications:** Search by company or position, filter by status, and sort by status update, creation date, application date, or status. The default sort shows the latest status updates first.
- **Application details:** Track the original application date and the last status update separately. Add notes, edit records, change statuses, and delete applications.
- **Company logos:** Choose, replace, or remove a photo from your library. The app compresses selected images before saving them with the application.
- **Account:** Change your email or password, log out, or delete your account. Changing your password requires signing in again on all devices. Deleting an account also deletes its applications.

## Run the frontend locally

With Node.js installed, run these commands from the repository root to open the app in a browser:

```bash
npm ci
npm run web
```

To run on a phone, use an Expo Go version compatible with Expo SDK 58. After installing dependencies, start Expo with:

```bash
npm start -- --go
```

Scan the QR code with Camera on iPhone or Expo Go on Android. If the phone cannot connect over your local network, run `npm start -- --go --tunnel`.

The frontend connects to the hosted API by default, so you can run it without setting up a database. New accounts start with an empty application list. [Hosted API docs](https://launchpad-api-uaib.onrender.com/docs)

## Run the backend locally

Use Python 3.12 and a MongoDB Atlas database named `launchpad` with `users` and `applications` collections. The database connection must support transactions for account deletion and application creation.

```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
python -m pip install -r backend/requirements.txt
cp -n backend/.env.example backend/.env
```

Set `MONGODB_URI` and a random `JWT_SECRET` of at least 32 bytes in `backend/.env`. Keep those values private. The default token lifetime is seven days.

```bash
python -m uvicorn backend.main:app --reload
```

The local API serves interactive docs at [localhost:8000/docs](http://127.0.0.1:8000/docs). To run the browser app against it, start Expo in a separate terminal from the repository root:

```bash
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000 npm run web
```

Set `CORS_ALLOWED_ORIGINS` in `backend/.env` to the exact browser origin printed by Expo, such as `http://localhost:8081`. To use the local API from a phone, bind Uvicorn with `--host 0.0.0.0` and start Expo with `EXPO_PUBLIC_API_URL` set to your computer’s LAN address and port.

## How data is stored

FastAPI validates requests and uses signed session tokens to keep application records scoped to each account. MongoDB Atlas stores accounts and applications, including compressed logos. Passwords are hashed with bcrypt. On mobile, Expo SecureStore stores the session token. In the browser, the token is stored for the current tab session.

## Repository layout

| Path | Contents |
| --- | --- |
| `app/` | Expo Router routes and session guards |
| `screens/` and `components/` | Screens and shared UI |
| `utils/` | API requests, session storage, date formatting, and logo compression |
| `backend/` | FastAPI routes, validation models, and MongoDB setup |
| `assets/` | App icons and the default company image |

## Development checks

```bash
npm run lint
npm run typecheck
```

Developed by Austin Cole for CS3720 Mobile Applications Development at the University of Wisconsin–Platteville.
