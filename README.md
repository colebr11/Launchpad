# Launchpad

Launchpad is a mobile job application tracker built with React Native and Expo. It helps users organize their job and internship search, track progress from initial interest to an offer, and keep application details in one place.

## Features

- **Dashboard:** See your total application count and most recently added application.
- **Application tracking:** Save a company name, position, application date, status, and optional notes.
- **Search, filter, and sort:** Search by company or position, filter by status, and sort by recently added, application date, or status.
- **Application details:** Review full records, update statuses, edit information, or delete applications with confirmation.
- **Company logos:** On the Add or Edit Application screen, tap **Choose logo**, pick a photo from your camera roll, then save the application. To update an existing logo, tap **Change logo** or **Remove** and save your changes. Applications without a logo, or with an image that cannot load, display a default document image.
- **Local persistence:** Applications remain saved on the device after closing and reopening the app.

Supported statuses: Initial Interest, Applied, Interviewing, Offered, Accepted, Rejected, and Withdrawn.

## Screens

| Screen | Purpose |
| --- | --- |
| Home | Application count, latest application, and navigation |
| Applications | Browse, search, filter, and sort saved applications. Tap **Try again** if the saved list fails to load. |
| Add Application | Create an application with required-field validation and an optional photo |
| Application Details | View information, change status, and confirm deletion |
| Edit Application | Update a saved application or cancel without saving changes |

## Technology

- React Native with JavaScript and JSX
- Expo SDK 58
- Expo Router for navigation
- React hooks for state and screen updates
- AsyncStorage for on-device persistence
- React Native StyleSheet and reusable components for the interface

## Running Locally

From the project folder (or the extracted ZIP folder containing `package.json`), install the locked dependencies and start Expo Go mode.

```bash
npm ci
npm start -- --go
```

Connect your phone and computer to the same Wi-Fi network and use an Expo Go version compatible with SDK 58. Scan the terminal QR code with Camera on iPhone or with Expo Go on Android. On later runs, just use `npm start -- --go`.

For a local iOS simulator or Android emulator, use `npm run ios` or `npm run android`.

## Code Checks

Run both checks from the project folder.

```bash
npm run lint
npm run typecheck
```

## Project Structure

```text
app/          Expo Router routes and navigation layout
screens/      Screen implementations
components/   Reusable application cards and interface elements
utils/        Storage, validation, and data helpers
assets/       Images, app icons, and JSON assets
```

## Data Storage

Application records are stored locally using AsyncStorage. The app currently does not provide user accounts, cloud backup, or synchronization between devices. Adding or editing an application does not upload its details anywhere. Photos chosen for logos are saved on the device and work offline.

## About

Developed by Austin Cole for CS3720 Mobile Applications Development at the University of Wisconsin–Platteville.

---

## Coursework Demo: Sample Applications

The **Load samples** button is a supporting coursework/demo function, separate from Launchpad's main application-tracking workflow. It demonstrates fetching remote JSON with `fetch()` and `async/await` and provides fictional applications for testing the interface.

The records and logos are hosted in the separate public [launchpad-sample-data repository](https://github.com/colebr11/launchpad-sample-data). The five fictional organizations are S.T.A.R. Labs, Avengers, Vought International, Wayne Enterprises, and InGen.

Downloaded records are validated and saved locally alongside other applications. Repeated imports skip existing IDs and preserve edits. Deleted samples can be restored by loading them again. Loading and error feedback are shown during the import, and no personal application data is uploaded to the sample repository.
