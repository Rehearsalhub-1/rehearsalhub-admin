# RehearsalHub Admin (`rehearsalhub-admin`)

Expo / React Native mobile administration application for HQ Admins, Zone Coordinators, Church Coordinators, and scoped screen administrators.

## Stack
- **Framework**: Expo (~57) + React Native + TypeScript
- **Navigation**: React Navigation (Native Stack + Bottom Tabs)
- **State Management**: Zustand (`src/stores/adminStore.ts`) + React Context (`ZoneContext`, `AlertContext`)
- **Media / Audio**: `expo-audio`, `expo-video`, `expo-document-picker`, `expo-web-browser`

## Project Structure
```text
src/
  components/    # Reusable modals (editSong, masterEditSong, MediaSelectionModal, RestrictedHeader)
  constants/     # Theme tokens and layout constants
  context/       # Zone/Church scope switching and alerts
  hooks/         # Domain data hooks (useMembers, etc.)
  navigation/    # Stack & bottom-tab navigators with granular adminScreens guards
  screens/       # Admin screens (Dashboard, Programs, ProgramSongs, MasterLibrary, MediaLibrary, Members, Attendance, Churches, Schedule, Geofence)
  services/      # Typed API client wrapper for rehearsalhub-api
  stores/        # Persisted session and admin state
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` with `EXPO_PUBLIC_API_URL`.
3. Start Expo:
   ```bash
   npm start
   ```

## Granular Admin Screen Access
Administrators can assign individual screens (`attendance`, `programs`, `master_library`, `media`, `schedule`, `submitted_songs`, `members`, `notifications`, `churches`, `geofence`) to any member in **Members -> Edit Member**. When `session.adminScreens` is non-empty, `AppNavigator` restricts tabs and screen guards exclusively to those screens.

## Type-Checking
```bash
npx tsc --noEmit
```

