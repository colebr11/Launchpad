# CS3720 — Class Technology & Experience Reference

**Project:** Job Application Tracker (Midterm Project)  
**Developer:** Solo  
**Purpose:** Reference the tools, patterns, and concepts already practiced in CS3720 Mobile Applications Development while building the midterm app.

## What the assignment actually requires

Section 3 of the midterm instructions requires us to demonstrate the topics covered **through Week 8 (excluding backend)**. It also says **"Any other topic included is optional."** This does **not** ban new technologies, but our development preference is to stick to familiar course techniques unless a requirement makes an addition necessary.

## Technologies and concepts we've worked with

| Area | Previous class experience | Midterm use |
|---|---|---|
| React Native and JSX | Multiple Expo class activities and mini project | Build screens using functional components |
| JavaScript | State, event handlers, asynchronous functions, UI logic | Main application language |
| Expo / Expo Go | Created and tested mobile projects on emulator and phone | Develop and test the app; use **Expo SDK 58** for current setup |
| Expo Router | Multi-screen navigation (e.g., Robot Explorer) | Navigate among the four primary screens |
| Core React Native components | `View`, `Text`, `Image`, `TextInput`, `ScrollView`, `FlatList`, `Button`, `Pressable` | Layout, forms, lists, and navigation |
| StyleSheet and Flexbox | Styled screens and layouts in prior activities | Consistent spacing, positioning, and visual design |
| React hooks | `useState`, `useEffect`, and `useRef` in class apps | Handle form fields, lists, and loading behavior; `useRef` only if useful |
| Event handling | `onPress`, `onChangeText`, other component callbacks | Navigation, submit/save, filtering, status updates |
| JSON | Read and display JSON data in class activities | Structure application records and suggested starter data |
| `fetch()` with `async/await` | Remote JSON/API requests (e.g., Robot Explorer) | Fulfill the explicit JSON fetching requirement |
| AsyncStorage | Sticky Reminders and local photo/description activity | Persist created applications and status edits |
| Input forms | `TextInput` and user-input handling | Add Application screen with validation |
| Local image/assets use | Images, camera/photo activities, robot visuals | Company logos or fallback images |
| Reusable components | Multi-screen React Native structure and shared UI concepts | Application cards, headers, buttons, status chips |
| Git/GitHub | Version control across course and other projects | Track development progress and changes |

## Other course experience — not needed for this midterm

- **FastAPI / Render:** Used to deploy backend endpoints for class activities and Mini Project 1.
- **WebSockets:** Used in Echo & Chat and photo chat.
- **Camera / file system:** Used in the photo activity and Mini Project 1.
- **React Native Paper / themes:** Explored in Activity 10.
- **Expo sensors:** Experimented with accelerometer-based interactions.

These are familiar tools, but adding them to the midterm is **not necessary**. The assignment explicitly says to demonstrate topics through Week 8, excluding backend.

## Current app: four primary screens and an edit form

1. **Home / Dashboard:** App title, solo developer name, course information, welcome section, total saved applications, recent application, and navigation buttons.
2. **Add Application:** Form for company, job title, application date, status, and optional notes; validation; save confirmation.
3. **All Applications:** Saved applications in a `FlatList`, company initials, status badges, sorting by recently added/date/status, and navigation to Details. Search and status filtering remain to be built.
4. **Application Details:** Full information and notes; immediate status updates; confirmed deletion; navigation to the prefilled Edit Application form. Other edits require Save Changes.

Screens are connected through Expo Router. The Dashboard count and most recently added application refresh on return. Applications, Add, and Details use white bottom navigation extending through the bottom safe area. Company logos are deferred; initials are the current design.

## Data approach — important distinction

- **AsyncStorage:** Saves and retrieves applications added or edited by the user, surviving app restarts. Data is serialized/deserialized using JSON.
- **`fetch()` + `async/await`:** Separately required by the rubric to retrieve data from a **JSON source or API**. AsyncStorage does **not** count as `fetch()`.
- **Implementation decision to make:** Choose a dependable fetchable JSON source (such as a hosted starter JSON resource or an existing public API) and optionally import starter records into the local app. A JSON file bundled with the app via `require()` is not by itself a demonstration of `fetch()`; don't assume `fetch()` on a bundled asset path works in Expo Go.
- **Loading/errors:** Show meaningful loading, error, and empty states for data display.

## Current code organization

```text
JobApplicationTracker/
├── app/                 # Expo Router route files and layout
├── screens/             # Main screen implementations
├── components/          # Reusable UI pieces
├── assets/              # Images, icons, optional JSON assets
├── utils/               # AsyncStorage and data helpers
├── STRUCTURE.md         # Detailed project blueprint
└── CLASS_TECH_STACK.md  # This reference
```

Use **functional components only**. Keep code clearly commented and modular. The exact folder structure can evolve as we build.

## Section 3 requirement checklist

- [x] React Native fundamentals and JSX
- [ ] Complete core-component rubric review: `View`, `Text`, `ScrollView`, `TextInput`, `FlatList`, and `Pressable` are used. App screens do not yet use `Image` or the built-in `Button`; verify the exact assignment expectations before marking this complete.
- [x] `StyleSheet` and Flexbox
- [x] Expo Router or other approved navigation
- [x] `useState` and `useEffect`
- [x] Event handling (`onPress`, `onChangeText`, etc.)
- [ ] JSON-source fetching with **`fetch()` and `async/await`**
- [x] Input form and validation
- [x] Modular screens/components/folders

**Status (November 2, 2026):** Core screens and local application management are implemented and have been reviewed by the user in Expo Go. Checked items reflect implemented coverage, not a completed final rubric audit. iOS bundle, syntax, and storage behavior checks passed. Comprehensive device testing and submission preparation remain; lint/typecheck tooling is not installed or configured.

## Build principles

1. Build one feature at a time and test it in Expo Go.
2. Prioritize the professor's rubric over optional features.
3. Keep navigation and styling consistent across screens.
4. Prefer simple, familiar techniques over unnecessary dependencies.
5. Save screenshots of app progress and AI-assisted development for the mandatory PDF report.
6. Complete and test the ZIP, PDF report, and demo video before the **November 8, 2026, 11:59 PM** deadline.
