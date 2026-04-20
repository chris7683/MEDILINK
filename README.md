# MediLink - Clinic Management App

Frontend-only MVP for a clinic management mobile app built with React Native, Expo, and TypeScript.

## Setup & Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (iOS/Android) or press `i` for iOS simulator / `a` for Android emulator.

## Mock Accounts

| Role         | Email              | Password      |
|--------------|--------------------|---------------|
| Doctor/Admin | doctor@clinic.com  | password123   |
| Patient      | patient@email.com  | password123   |
| Staff        | staff@clinic.com   | password123   |

## Route Map

### Auth Flow
- `/welcome` - Landing page
- `/login` - Login screen
- `/forgot-password` - Password reset
- `/activate-account` - First-time password setup
- `/auth-loading` - Session check + role-based redirect

### Doctor App (Tabs)
- `/(doctor)/home` - Dashboard with stats, upcoming appointments, AI brief
- `/(doctor)/appointments` - Appointment list with filters
- `/(doctor)/appointments/[id]` - Appointment details
- `/(doctor)/appointments/new` - Create appointment
- `/(doctor)/messages` - Conversation list
- `/(doctor)/messages/[id]` - Message thread with AI summary + suggested replies
- `/(doctor)/patients` - Patient list
- `/(doctor)/patients/[id]` - Patient details (medications, appointments, adherence)
- `/(doctor)/patients/[id]/medications/new` - Prescribe medication
- `/(doctor)/profile` - Doctor profile + logout

### Patient App (Tabs)
- `/(patient)/home` - Dashboard with stats, next appointment, medications
- `/(patient)/appointments` - Appointment list with filters
- `/(patient)/appointments/[id]` - Appointment details
- `/(patient)/appointments/book` - Book appointment
- `/(patient)/messages` - Conversation list
- `/(patient)/messages/[id]` - Message thread
- `/(patient)/medications` - Medication list with adherence
- `/(patient)/medications/[id]` - Medication details + adherence log
- `/(patient)/profile` - Patient profile + logout

## Architecture

```
app/                    # expo-router routes
  (doctor)/             # Doctor tab navigator + screens
  (patient)/            # Patient tab navigator + screens
src/
  components/           # Shared UI components
  context/              # React context (AuthContext)
  features/             # Feature folders (reserved for future)
  mocks/                # Mock data
  services/             # Fake service layer
  theme/                # Design tokens (colors, spacing, typography, radii, shadows)
  types/                # TypeScript types
```

## Supabase Integration Points

When ready to add a real backend, replace the mock service layer in `src/services/`:

- `auth.ts` - Replace with Supabase Auth (email/password, session management)
- `appointments.ts` - Replace with Supabase queries to `appointments` table
- `messages.ts` - Replace with Supabase Realtime for conversations/messages
- `patients.ts` - Replace with Supabase queries to `patients` table
- `medications.ts` - Replace with Supabase queries to `medications` table

The `AuthContext` in `src/context/AuthContext.tsx` wraps the auth service and can be updated to use Supabase's `onAuthStateChange` listener.
