# Launchpad

Launchpad is a mobile job and internship application tracker for iOS and Android. Create an account to manage applications across devices.

- **Dashboard:** See your application count and most recently added application.
- **Applications:** Search by company or position, filter by status, and sort by status update, creation date, application date, or status. The default sort shows the latest status updates first.
- **Application details:** Track the original application date and the last status update separately. Add notes, edit records, change statuses, and delete applications.
- **Company logos:** Choose, replace, or remove a photo from your library. The app compresses selected images before saving them with the application.
- **Account:** Change your email or password, log out, or delete your account. Changing your password requires signing in again on all devices. Deleting an account also deletes its applications.

## Run the mobile app

From the project folder, use Node.js and an Expo Go version compatible with Expo SDK 58.

```bash
npm ci
npm start -- --go
```

Scan the QR code with Camera on iPhone or Expo Go on Android. If the phone cannot connect over your local network, run `npm start -- --go --tunnel`.

The app uses [Launchpad’s hosted FastAPI service](https://launchpad-api-uaib.onrender.com/docs). Create an account and log in to start tracking applications. A new account starts with an empty list.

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

The local API docs are at [localhost:8000/docs](http://127.0.0.1:8000/docs). To point the mobile app at a different API during development, set the base URL in `utils/api.js` to an address reachable from your device.

## How data is stored

FastAPI validates requests and uses the account ID from the signed JWT to scope each application operation. MongoDB Atlas stores user accounts and applications, including compressed logos. Passwords are hashed with bcrypt. Expo SecureStore stores the session token on the device.

## Project layout and checks

| Path | Contents |
| --- | --- |
| `app/` | Expo Router routes and session guards |
| `screens/` and `components/` | Screens and shared UI |
| `utils/` | API requests, session storage, date formatting, and logo compression |
| `backend/` | FastAPI routes, validation models, and MongoDB setup |
| `assets/` | App icons and the default company image |

```bash
npm run lint
npm run typecheck
```

Developed by Austin Cole for CS3720 Mobile Applications Development at the University of Wisconsin–Platteville.
