# PocketPantry

GIN528 – Mobile Programming · Final Exam Part 1 (take-home) · USEK · Fall 2026/2027

| | |
|---|---|
| **Student** | Maria Fadi Akiki |
| **Student ID** | 202400005 |
| **Framework** | React Native with Expo (SDK 58), TypeScript |

## Links

| | |
|---|---|
| **Repository** | https://github.com/mariaakikiiiii/PocketPantry |
| **Demo video** | https://drive.google.com/file/d/1HP50iGpcPTbaArvWe3PMwCjgl8mRgYU1/view?usp=sharing |
| **APK (Android)** | https://drive.google.com/file/d/1AfvpqBxHA3v1Q7JC_0vepQDUcRP2QhWP/view?usp=sharing |

## My rules

My student ID is **202400005** (digits 2 0 2 4 0 0 0 0 5).

| Rule | How I got it | My value |
|---|---|---|
| **A. Soon threshold** | Last digit is **5** → table: 0 or 5 → 2 days | **2 days**: 0 to 2 days left is *Soon* |
| **B. Sort order** | Second-to-last digit is **0**, which is even | **By expiry date**: fewest days left first; same days left → A–Z by name |
| **C. Extra field** | Sum of digits 2+0+2+4+0+0+0+0+5 = **13**; 13 ÷ 3 = 4 remainder **1** | **Storage location**: Fridge, Freezer or Pantry, chosen from a list, shown as the word |

The rules are not typed by hand anywhere in the app. `src/config/student.ts` holds my ID and
`deriveRules()` in `src/logic/rules.ts` works the three rules out from it, so the screens and the tests
always follow the same values. A test (`__tests__/rules.test.ts`) checks that my ID gives exactly
these rules, and also checks the example ID from the exam sheet.

## Why React Native (Expo)

- **One TypeScript codebase for Android and iOS.** I can test on my own phone with Expo Go, with no Android Studio setup.
- **Logic is plain TypeScript.** Status, sort, validation and barcode parsing are pure functions, so Jest tests them quickly without an emulator.
- **Small set of well-known libraries:** React Navigation (screens), AsyncStorage (persistence), the community date picker, and the built-in `fetch` for the web service.
- **EAS Build** produces an installable Android APK in the cloud.

## Features

| # | Feature | Where |
|---|---|---|
| 1 | Status rule: `daysLeft < 0` Expired (red), `0..threshold` Soon (orange), above OK (green) | `src/logic/status.ts`, `src/logic/dates.ts` |
| 2 | List: `PocketPantry (n)` title, sorted by rule B, empty state, `+ Add item` button | `src/screens/ListScreen.tsx`, `src/logic/sort.ts` |
| 3 | Add / Edit form: name required ≤ 40, date picker (no past date when adding), rule C field, inline errors, no save while invalid | `src/screens/FormScreen.tsx`, `src/logic/validation.ts`, `src/logic/extraField.ts` |
| 4 | Barcode lookup on Open Food Facts with spinner, disabled button, `Product not found`, `No connection, try again` | `src/services/barcode.ts` |
| 5 | Detail screen with Edit and Delete (`Delete <name>?` dialog with Cancel / Delete) | `src/screens/DetailScreen.tsx` |
| 6 | Items saved on the phone with AsyncStorage | `src/storage/pantryStorage.ts`, `src/state/PantryContext.tsx` |
| 7 | Automated tests | `__tests__/` |

## Project structure

```
App.tsx                      navigation stack: List, Detail, Form
src/config/student.ts        my name, my ID -> RULES (the only place to change)
src/logic/rules.ts           ID -> rules A, B, C
src/logic/dates.ts           daysLeft (calendar days), "in 3 days" / "today" / "2 days ago"
src/logic/status.ts          Expired / Soon / OK and their colours
src/logic/sort.ts            sort by expiry or by name with the tie-break
src/logic/extraField.ts      parse, validate and format price / location / quantity
src/logic/validation.ts      form validation
src/services/barcode.ts      Open Food Facts request and response parsing
src/storage/pantryStorage.ts AsyncStorage load / save
src/state/PantryContext.tsx  shared list of items, saved after every change
src/screens/                 ListScreen, FormScreen, DetailScreen
src/components/              StatusBadge, ChoiceChips
__tests__/                   Jest tests
```

## How to run the app

Requirements: Node.js 20+ and either the **Expo Go** app on an Android/iOS phone or an Android emulator.

```bash
npm install
npx expo start
```

Then scan the QR code with Expo Go (Android) or the Camera app (iOS), or press `a` to open the Android emulator.

### Build the Android APK

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

EAS prints a link to download the `.apk` when the build finishes.

Or build it locally (needs Android SDK + JDK 21):

```bash
npx expo prebuild --platform android
cd android
./gradlew assembleRelease
# -> android/app/build/outputs/apk/release/app-release.apk
```

On Windows, build from a folder path without spaces and with Windows long paths enabled; the
React Native C++ build fails otherwise.

## How to run the tests

```bash
npm test
```

69 tests in 5 files:

- `status.test.ts`: the status at **−1, 0, my threshold and my threshold + 1**, every possible threshold 2–6, `daysLeft` across months, years and a daylight-saving change, and the days text.
- `sort.test.ts`: both sort orders, **including the tie-break**, on a list with equal days and equal names (case-insensitive).
- `rules.test.ts`: working out the rules from an ID (the example from the exam sheet and every last digit).
- `validation.test.ts`: name length, past date when adding vs editing, price / quantity / unit / location validation and formatting.
- `barcode.test.ts`: response parsing (found, status 0, empty name) and the lookup with a fake `fetch` (found, 404, network error, server error), plus reading saved data.

Type check: `npm run typecheck`

## Screenshots

Taken on an Android 15 emulator (Pixel 7) running the release APK.

| List (Expired / Soon / OK) | Empty list | Add with errors | After restart |
|---|---|---|---|
| ![List](docs/screenshots/list.png) | ![Empty](docs/screenshots/empty.png) | ![Add errors](docs/screenshots/add-errors.png) | ![After restart](docs/screenshots/after-restart.png) |

| Lookup: found | Lookup: not found | Lookup: offline |
|---|---|---|
| ![Found](docs/screenshots/lookup.png) | ![Not found](docs/screenshots/lookup-not-found.png) | ![Offline](docs/screenshots/lookup-offline.png) |

| Detail | Edit | Delete dialog |
|---|---|---|
| ![Detail](docs/screenshots/detail.png) | ![Edit](docs/screenshots/edit.png) | ![Delete](docs/screenshots/delete-dialog.png) |

## Links

- Screen recording: *(Google Drive / YouTube unlisted link)*
- Android APK: *(Google Drive link)*

## One thing I would improve

**Expiry reminders.** Right now the user has to open the app to see what is about to expire. I would use
`expo-notifications` to schedule a local notification on the morning an item becomes *Soon* (expiry minus
my threshold), and cancel or move it when the item is edited or deleted. That is exactly the moment the
app is meant to help: before the food is thrown away.
