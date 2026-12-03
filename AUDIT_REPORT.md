# RagaKu audit report

**Date:** 2026-12-03
**Code audited:** frontend from `origin/Takka` (`2a6f982`, 5 commits ahead of `main`); backend from `main` / `jayden` (`790d202`). The backend is identical on both branches.
**Method:** read-only. No code, config or Firestore data was changed. Endpoints were tested with FastAPI TestClient, with Gemini and OpenRouter mocked, plus one real OpenRouter `/plan` call.

**Verdict:** the main features work for a demo, but one setting outside the repo, the Firestore Security Rules, could stop the demo at the end of onboarding. Saving and loading data per user is still mostly a prototype.

> Note: this file is saved on the `jayden` branch, which does **not** contain Takka's 5 commits yet. File and line references are for the Takka branch.

What Takka's commits change:
- The Gemini model name in the README now matches the code's default.
- The microphone (`RECORD_AUDIO`) permission is removed.
- `active-session` is now registered as a screen (but nothing opens it yet).
- If fonts fail to load, the app now continues instead of freezing on the splash screen.
- Onboarding and accessibility fixes, plus web layout fixes.

---

## Checks run

| Check | Result |
|---|---|
| `npx tsc --noEmit` | ✅ No errors |
| `npx expo lint` | ✅ No errors or warnings |
| Backend import (`from app.main import app`) and `compileall` | ✅ All 7 API routes load |
| Backend tests (`backend/tests/test_smoke.py`) | ✅ 12 of 12 pass |
| Frontend tests | None exist |

The first typecheck run in the temporary copy showed 2 errors. That's because `expo-env.d.ts` is git-ignored and wasn't copied. With it added, typecheck is clean, so this is not a code problem.

### Endpoint smoke test

| Endpoint | Result |
|---|---|
| `GET /health` | 200, and both AI keys show as configured |
| `POST /api/v1/estimate-body` (mocked Gemini) | 200 with valid data. Missing photo: 422. GIF: 415. Empty file: 400. Gemini busy on both models: 503 with the Indonesian "busy" message. Gemini rejects the image: 502 |
| `POST /api/v1/measure` (mocked Gemini) | 200 |
| `POST /api/v1/plan` | Blocked by health screening: 409 (correct). Invalid input: 422 (correct). **Real OpenRouter call: 200**, with 2088 kcal, 3 exercises and 4 meals |
| `POST /api/v1/health-summary` | 200 |

None of the endpoints returned a 500. No real `/estimate-body` or `/measure` call was made because there was no real full-body photo to send.

### Environment variables

| Variable | Root `.env` | `backend/.env` |
|---|---|---|
| `EXPO_PUBLIC_FIREBASE_*` (all 6) | SET | – |
| `EXPO_PUBLIC_API_URL` | **MISSING** | – |
| `GEMINI_API_KEY` | – | SET |
| `GEMINI_MODEL` | – | SET (`gemini-3.5-flash-lite`) |
| `GEMINI_FALLBACK_MODEL` | – | **MISSING** |
| `OPENROUTER_API_KEY` | – | SET |
| `CORS_ALLOW_ORIGINS` | – | SET (`*`) |

- **There is effectively no backup Gemini model.** Without `GEMINI_FALLBACK_MODEL`, the backup defaults to `gemini-3.5-flash-lite`, which is the same as the main model, so the backend never falls back.
- **A missing `EXPO_PUBLIC_API_URL` is fine in Expo Go** on the same Wi-Fi, because `src/lib/api.ts` sends requests through Metro on the PC. An installed build would fall back to `10.0.2.2` or `localhost` and couldn't reach the backend from a real phone.
- **The root example file is named `.env.examples`**, with an extra "s", so nobody will find it under the usual name `.env.example`.
- **Camera permissions:** `CAMERA` plus the `expo-camera` and `expo-image-picker` permission messages are set in `app.json`. The microphone permission is gone on Takka. The Android package is still `com.anonymous.RagaKu`.

---

## 1. Feature status

| Feature | Status | Backend ready? | Frontend connected? | Problems / what's missing |
|---|---|---|---|---|
| Login and registration | Partially working / mock | n/a | Yes | Accounts are stored only on the phone, with a simple non-cryptographic password hash (`src/lib/auth.ts:36`). Firebase Auth is set up (`src/lib/firebase.ts:27`) but never used. |
| Screen guards (logged out, onboarding not done) | Connected, not run | n/a | Yes | Screens are correctly locked by login state and onboarding state (`src/app/_layout.tsx:104-118`, `src/app/index.tsx`). Logout only removes the session, not the user's data. |
| Onboarding | Partially working | n/a | Yes | The last step **waits for a Firestore write** to `users/demo-user-ragaku` (`src/app/onboarding/activities.tsx:79`). If it fails, the user can't finish onboarding. |
| Profile saved to Firestore | Partially working / mock | n/a | Write only | Every user writes to one shared ID (`src/constants/mockUser.ts:1`). `getUserProfile` and `getUserWorkoutPlans` are never called, so nothing is ever read back. |
| Photo measurement (`/measure`) | **Working** (backend, with mocked Gemini) / connected (app) | Yes | Yes, from Profil and Ukuran | Gemini "busy" (503) is shown as "Layanan pengukuran belum aktif" ("the measurement service isn't active") (`src/app/measurement.tsx:47`). Neck size isn't collected. |
| Height/weight from photo (`/estimate-body`) | Not used | Yes (works with mocked Gemini) | **No** | Only `src/hooks/useBodyEstimator.ts` calls it, and no screen uses that hook. |
| Measurements saved | Partially working | – | Yes | Saved on the phone, plus a Firestore write to the shared ID that is allowed to fail (`src/app/measurement.tsx:84`, `src/app/(tabs)/ukuran.tsx:73`). |
| AI daily plan | **Working** (real call returned 200) | Yes (OpenRouter) | Yes | There's no fake fallback plan in the app; on error it shows a retry button (`src/app/(tabs)/rencana.tsx:289-299`). The plan is kept only in screen memory and is lost on restart. The Firestore save goes to the shared ID and is never read (`src/app/(tabs)/rencana.tsx:281`). |
| AI chat / coach | Partially working / mock | No chat endpoint | Inside the Rencana tab | The Rencana tab looks like a chat, but typed messages are matched by keyword. Plan-related words generate a real plan with the text as a preference (`src/app/(tabs)/rencana.tsx:363`). Anything else gets a fixed reply (`src/app/(tabs)/rencana.tsx:136-148`). There's no general AI chat. |
| Progress tracker | Partially working | n/a | Yes | Weight and waist are logged on the phone only (`src/app/(tabs)/progress.tsx:59`). The charts use real logged data, not sample arrays (`src/app/(tabs)/progress.tsx:66-69`). |
| Active workout session | **Not working / unreachable** | n/a | No | It's registered as a screen on Takka (`src/app/_layout.tsx:117`), but nothing navigates to it. The exercise content is hard-coded (`src/app/active-session.tsx:18`), and finishing it saves nothing. `workout.tsx` doesn't exist. |
| Workout logging | **Missing** | – | – | There's no way to log a completed workout. |
| Firestore rules and indexes | **Not in the repo** | – | – | There's no `firestore.rules`, `firestore.indexes.json` or `firebase.json`, so they couldn't be checked. |
| Delete all data | Connected | Yes | Yes | Clears local data, the server cache and local accounts (`src/app/(tabs)/profil.tsx:120-124`). It doesn't delete the Firestore documents. |

---

## 2. Demo walkthrough

1. **Register and log in:** works. Accounts are stored on the phone.
2. **Onboarding steps 1–4:** the UI works. ⚠️ **First possible break: tapping finish on step 4.** It needs Firestore to accept the write to `users/demo-user-ragaku`. If the Rules require a signed-in Firebase user (the app never signs in to Firebase), or the Firebase console's "test mode" rules have expired, or the phone is offline, the user gets an error and **can't reach the main tabs at all**.
3. **Measurement (Profil → Ukur dengan foto):** works if the backend is running and Gemini isn't busy. If Gemini is busy, the user sees a misleading "belum aktif" ("not active") message.
4. **Generate a plan (Rencana):** works; the real call succeeded. The plan disappears after an app restart.
5. **Log a workout:** ❌ not possible. There's no button or screen for it.
6. **View progress:** works if weight is logged in the Progres tab.

---

## 3. Prioritized fixes

### P0: could break the demo

| What | Where | Effort |
|---|---|---|
| Check the Firestore Rules in the Firebase console. Either allow the `users/demo-user-ragaku` write, or stop onboarding from waiting on it, like the other Firestore writes already do. | Firebase console, `src/app/onboarding/activities.tsx:79` | S |
| Merge `Takka` into `main` before the demo, so the font fix and the screen guard are included. | git | S |
| Make sure the backend is running and the phone is on the same Wi-Fi as the PC (Expo Go goes through Metro). | Running setup | S |

### P1: visible bugs or big gaps

| What | Where | Effort |
|---|---|---|
| Show the backend's "busy" message instead of "belum aktif". | `src/app/measurement.tsx:47` | S |
| **Wrong body fat % sent to the plan.** A missing neck size becomes `0`. For a man with an 80 cm waist and 172 cm height, that gives about **44%** body fat instead of about 16%. Photo scans never include neck size, so this happens for every photo-only user. Send `null` when neck size is missing. | `src/app/(tabs)/rencana.tsx:210` | S |
| Set `GEMINI_FALLBACK_MODEL` to a different model so the backup actually works. | `backend/.env` | S |
| Switch to Firebase Auth and use the real user ID instead of `MOCK_USER_ID`. It's used in 5 places: `onboarding/activities.tsx:80`, `rencana.tsx:281`, `ukuran.tsx:73`, `measurement.tsx:84`, `useBodyEstimator.ts:56`. This also makes "Lupa password" ("forgot password") real. | `src/lib/auth.ts`, `src/components/auth-context.tsx` | M–L |
| Keep local data separate per account, or clear it on logout. Right now keys like `ragaku.profile` are shared by every user. | `src/lib/storage.ts:11-14` | M |
| Save the plan on the phone or read it back from Firestore, so it survives a restart. | `src/app/(tabs)/rencana.tsx` | M |
| Connect `active-session` to the plan's exercises and log the workout when it finishes, or remove it. | `src/app/active-session.tsx` | M |
| Either give `/estimate-body` a screen or delete the hook. | `src/hooks/useBodyEstimator.ts` | S–M |

### P2: polish

| What | Where | Effort |
|---|---|---|
| Add auth, a rate limit and a CORS allowlist before hosting the backend. | `backend/app/main.py` | M |
| Add `eas.json`, change the Android package name, and set `EXPO_PUBLIC_API_URL` for builds. | `app.json` | S |
| Rename `.env.examples` to `.env.example`. | repo root | S |
| Update Docs.md, which still describes the old TensorFlow `/measure`. | `Docs.md` | S |
| Remove the dead `measurement.py` and the `MEASUREMENT_COMMAND` setting. | `backend/app/services/measurement.py`, `backend/app/config.py` | S |
| Add `firestore.rules` and the index file to the repo. | repo root | S |
| Add tests for the app's own logic, such as the health calculations and the data mappers. | `src/lib/` | M |

---

## 4. What could not be verified

- **Firestore Rules and indexes:** they aren't in the repo, so it's unknown whether the app's writes are allowed or whether any query needs an index.
- **Any Firestore read or write:** the real database was not touched, on purpose.
- **A real `/estimate-body` or `/measure` call:** there was no real body photo. Both were tested with mocked Gemini responses.
- **Running the app on a phone, emulator or web:** nothing was run interactively, including the camera permission flow, offline behavior and charts.
- **Takka's visual changes** (onboarding layout and colors): typecheck and lint pass, but they weren't checked on screen.
