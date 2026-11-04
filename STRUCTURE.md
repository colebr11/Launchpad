# Job Application Tracker — Project Structure & Implementation Plan

**Course:** CS3720 Mobile Applications Development — Fall 2026  
**Developer:** Austin Cole (solo; instructor approved)  
**Midterm due:** November 8, 2026 at 11:59 PM  
**Status (November 2, 2026):** Core screens and local application management are implemented. Search/status filtering, JSON fetching, final rubric verification, and submission materials remain.

## 1. Project Goal

Build a polished four-screen mobile app where users can add job/internship applications, see an overview, browse and search saved applications, and view/update individual application statuses. The midterm is the foundation for a more capable final project.

**Current stack:** React Native with JavaScript and JSX, Expo / Expo Go, Expo Router, functional components, React hooks, AsyncStorage, and JSON. No backend is required for the midterm.

## 2. Current Screens

| Screen | Implemented functionality | Remaining work |
| --- | --- | --- |
| **Home / Dashboard** | Branding, developer/course information, total applications, most recently added application preview, navigation | Final device testing |
| **All Applications** | Saved records, initials, status badges, sorting, Details navigation, loading/error/empty states | Search, status filtering, JSON fetching integration |
| **Add Application** | Company, position, date, status, notes, required-text validation, local saving and confirmation | Final device testing |
| **Application Details** | Full record and notes, immediate status saving, confirmed deletion | Final device testing |
| **Edit Application** | Reuses the Add form with saved values, Save Changes, and Cancel | Final device testing |

The uploaded mockups are **design references**, not exact required layouts. Keep all four screens even though the assignment describes three suggested screen categories.

## 3. Section 3 — Topic-by-Topic Coverage

- [x] **React Native fundamentals / JSX:** Functional components and JSX throughout.
- [ ] **Core components:** `View`, `Text`, `TextInput`, `FlatList`, `ScrollView`, and `Pressable` are used. `Image` and the built-in `Button` are not currently used in app screens; review exact rubric expectations.
- [x] **StyleSheet / Flexbox:** Shared visual language, responsive layouts, and safe-area handling implemented.
- [x] **Navigation:** Expo Router connects all screens, including the edit form. Back labels use readable screen names.
- [x] **Hooks:** `useState`, `useEffect`, and `useRef` are used; `useFocusEffect` refreshes Dashboard, Applications, and Details on return.
- [x] **Event handling:** Form input, sorting, status updates, navigation, and confirmed deletion implemented. Search/filter events are still pending.
- [ ] **`fetch()` + `async/await`:** Choose a dependable JSON source, fetch and display its data, and handle loading/failure. AsyncStorage and bundled JSON imports do not satisfy this requirement.
- [x] **Input validation:** Company and position are required; the date picker supplies a date and limits future dates. Save failures are reported.
- [x] **Modular code:** Route files, screens, shared cards/icons, status options, and storage helpers are separated.

Checked items reflect implemented coverage and user review in Expo Go. A comprehensive final rubric audit and device test pass are still required.

**Important data distinction:** Use the fetched JSON as starter/demo data (or a data source meeting the assignment's fetch requirement), and **AsyncStorage** as persistence for user-created applications and status edits. Define a consistent data model and merging strategy so changes don't disappear or duplicate records.

## 4. Current Folder Organization

```text
JobAppTracker/
├── app/
│   ├── _layout.jsx
│   ├── index.jsx
│   ├── applications.jsx
│   ├── add.jsx
│   ├── application/[id].jsx
│   └── edit/[id].jsx
├── screens/
│   ├── HomeScreen.jsx
│   ├── ApplicationsScreen.jsx
│   ├── AddApplicationScreen.jsx
│   ├── ApplicationDetailsScreen.jsx
│   └── EditApplicationScreen.jsx
├── components/
│   ├── ApplicationCard.jsx
│   └── FormIcon.jsx
├── assets/                        # Expo app icons and splash assets
├── utils/
│   ├── storage.js                  # Local reads, saves, updates, deletion
│   └── applicationOptions.js      # Shared status choices
└── package.json
```

Expo Router's `app/` folder defines routes; `screens/` holds screen implementations. The unused placeholder screen has been removed.

## 5. Accepted UI and Data Decisions

- Launchpad branding with navy text, blue actions, pale orange backgrounds, and white application cards.
- Company initials for now; real logos are deferred.
- White bottom navigation extends through the bottom safe area on Applications, Add, and Details.
- Dashboard displays the total count and most recently **added** application, not the latest application date.
- Applications defaults to recently added, with application-date and alphabetical-status sorting available.
- Details follows the original mockup with only Edit Status and Edit Application controls, plus confirmed deletion.
- Selecting a status in Details saves immediately. The edit form requires Save Changes; Cancel discards unsaved edits.
- Updates preserve record IDs and insertion order. Storage writes are serialized to avoid overlapping writes losing records.

## 6. Remaining Implementation and Verification

1. Add company/position search and status filtering alongside the existing sort control.
2. Choose and integrate a genuine fetchable JSON source. Define merging/import behavior without duplicating or overwriting saved applications.
3. Audit exact rubric coverage, especially `Image`/`Button` expectations and JSON fetching.
4. Complete device testing: add/edit/status/delete, cancel paths, persistence after restart, navigation, empty/error states, long content, keyboard behavior, and safe areas.
5. Set up lint/typecheck tooling. Current checks pass for iOS bundling, JavaScript/JSX syntax, and storage operations; these do not replace device tests.
6. Prepare submission artifacts and capture evidence of AI use during development.

## 7. Assignment Deliverables

- [ ] **Source ZIP:** Entire Expo project **without `node_modules`**, runs without errors.
- [ ] **PDF report:** `CS3720_Midterm_TeamName.pdf` (adapt the team designation to solo submission). Course/developer info; app overview; at least 3 annotated screenshots; **AI-use screenshots and brief explanations**; reflection and final-project plans.
- [ ] **Screen-capture demo:** Show navigation and the app's features; suggested length 2–4 minutes, preferably narrated.

**Due:** Sunday, November 8, 2026 at 11:59 PM. The instructions state there is no deadline extension.

## 8. Future Project Ideas (Not Required for Midterm)

Potential Final Project upgrades: FastAPI backend and cloud storage, resume upload, AI-assisted matching/ranking. Do **not** let these distract from the midterm rubric.
