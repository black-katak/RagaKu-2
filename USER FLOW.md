# RagaKu: new user flow

This is a proposal for how RagaKu should work, not a description of the app today. Button and screen names are in Indonesian, as they would appear in the app.

## The idea

**Open the app, see what to do today, do it, see progress.** Everything else supports that loop.

1. **Show value before asking for an account.** A new user gets their first plan before registering.
2. **Ask only what the first plan needs.** Everything else can wait.
3. **Health safety comes first.** Screening happens before any calorie target or plan is shown.
4. **One main button per screen.**
5. **Never a dead end.** Every error offers a retry or another way forward.

## What changes

| Today | New flow |
|---|---|
| Register, then onboarding, then Beranda | Setup, then first plan, then register |
| Health screening happens inside the Rencana chat | Health screening is setup step 2 |
| The user makes a plan by going through the chat | One button on Hari Ini makes the plan. The chat is for changing it |
| The plan can be read, but nothing opens the workout session | "Mulai latihan" starts a session built from the plan |
| Finishing a session saves nothing | Finishing saves the workout and shapes the next plan |
| Photo measurement is under Profil | Measurement is under Progres, next to the results it affects |
| Tabs: Beranda, Rencana, Progres, Profil | Tabs: **Hari Ini, Progres, Coach, Profil** |

## Overview

```mermaid
flowchart TD
    A["Open app"] --> B{"Setup finished on this phone?"}
    B -- Yes --> H["Hari Ini"]
    B -- No --> W["Welcome"]
    W -- "Sudah punya akun" --> L["Masuk"]
    L --> LC{"Profile found?"}
    LC -- Yes --> H
    LC -- No --> S
    W -- "Mulai" --> S["Setup: 4 short steps"]
    S --> SC{"Safe to make a plan?"}
    SC -- No --> M["Hari Ini in Mode Pantau, no plan"]
    SC -- Yes --> R["Your result"]
    R --> P["First plan"]
    P --> ACC["Save with an account, or Nanti saja"]
    ACC --> H
    H --> T["Mulai latihan"]
    T --> F["Selesai and feedback"]
    F --> G["Progres"]
    G -- "Next day" --> H
```

## Sitemap

The overview shows the order people move in. The sitemap shows where every screen lives.

```mermaid
flowchart LR
    APP["RagaKu"] --> NEW["Before setup"]
    APP --> TABS["Main app: 4 tabs"]

    NEW --> W["Welcome"]
    W --> IN["Masuk"]
    IN --> LP["Lupa password"]
    W --> SU["Setup"]
    SU --> HS["Your result"]
    HS --> RP["First plan"]
    RP --> DF["Daftar, can be skipped"]

    TABS --> HI["Hari Ini"]
    TABS --> PR["Progres"]
    TABS --> CO["Coach"]
    TABS --> PF["Profil"]

    HI --> SE["Sesuaikan"]
    HI --> LA["Workout session"]
    LA --> FB["Workout feedback"]
    HI --> ME["Meal detail"]

    PR --> BB["Log weight"]
    PR --> UT["Body measurement"]
    PR --> RL["Workout history"]

    CO --> TP["Review plan change"]

    PF --> DT["Goal and body data"]
    PF --> KS["Kesehatan"]
    PF --> PL["Workout preferences"]
    PF --> PG["Reminders"]
    PF --> AK["Account and data"]
```

### Full list

"Sheet" means a small panel that slides up over the current screen. "Full screen" means the tabs are hidden.

```text
RagaKu
├── Before setup
│   ├── Welcome
│   ├── Masuk
│   │   └── Lupa password
│   ├── Setup
│   │   ├── 1. Goal and age
│   │   ├── 2. Health conditions and injuries
│   │   ├── 3. Body data
│   │   └── 4. Workout place, days and minutes
│   ├── Your result
│   ├── First plan
│   └── Daftar (can be skipped)
│
└── Main app
    ├── Hari Ini (tab, opens first)
    │   ├── Sesuaikan (sheet)
    │   ├── Workout session (full screen)
    │   │   └── Workout feedback
    │   └── Meal detail (sheet)
    │       └── Ganti menu
    │
    ├── Progres (tab)
    │   ├── Catat (sheet)
    │   │   ├── Log weight
    │   │   └── Body measurement (full screen)
    │   │       ├── Isi manual
    │   │       ├── Pakai foto: consent, guide, camera or gallery
    │   │       └── Check, save and compare
    │   └── Workout history
    │
    ├── Coach (tab)
    │   └── Review plan change (sheet, with Terapkan)
    │
    └── Profil (tab)
        ├── Goal and body data
        ├── Kesehatan
        ├── Workout preferences
        ├── Reminders
        └── Account and data
            ├── Daftar or Masuk (guests only)
            ├── Log out (account users only)
            └── Delete everything
```

### Who can open what

| User | Hari Ini | Progres | Coach | Profil |
|---|---|---|---|---|
| Setup not finished | No | No | No | No |
| Guest | Yes, one AI plan per day | Yes, saved on this phone | Yes, with a daily limit | Yes, with Daftar or Masuk |
| Account user | Yes | Yes, saved to the account | Yes | Yes |
| Mode Pantau | No plan or workout session | Yes. With a history of an eating disorder, weight and measurements are hidden | Yes, without workout plans or calorie advice | Yes |

---

## Flow 1: First time in the app

**Goal:** from opening the app to a first plan in about 2 minutes.

### 1.1 Welcome
- One sentence: what RagaKu does.
- Main button: **Mulai**. Text link: **Sudah punya akun? Masuk**.

### 1.2 Setup
Each step shows its progress (1 of 4), has a back button, and is saved as the user goes. Closing the app doesn't lose answers.

| Step | Question | Input | Why we need it |
|---|---|---|---|
| 1 | **Apa tujuanmu?** and age | One goal: turun berat, bentuk otot, naik berat, or jaga kebugaran. Age as a number | Sets the plan direction. RagaKu is for ages 18 to 80 |
| 2 | **Ada kondisi kesehatan?** | Hamil, penyakit kronis, riwayat gangguan makan, or **Tidak ada**. Then injured areas (optional) | Decides whether a plan is safe and which movements to avoid |
| 3 | **Data tubuhmu** | Height, weight, and sex used for the calculation | BMI and calorie target |
| 4 | **Latihanmu** | Place (rumah tanpa alat, rumah dengan alat, gym), days per week, minutes per session | Makes the plan realistic |

Rules:
- Step 2 can't be skipped. The user must pick a condition or "Tidak ada".
- No body numbers are pre-filled, so nobody accepts someone else's height or weight by mistake.
- Step 3 explains that sex is only used in the formula.

**Asked later, not in setup:** target weight, detailed equipment, favourite sports, food notes, body measurements.

### 1.3 When the answers change the path

| Answer | What happens |
|---|---|
| Under 18 or over 80 | Stop at step 1 with a kind explanation. Don't collect health data |
| Pregnant or chronic illness | No plan or calorie target. Finish setup and open **Mode Pantau** |
| History of an eating disorder | Skip steps 3 and 4. Open Mode Pantau with no weight, BMI, calories, photos or weigh-in reminders |
| Underweight and wants to lose weight | Explain why weight loss isn't offered, and suggest jaga kebugaran or naik berat |

**Mode Pantau** suggests talking to a health professional and keeps only the features that are suitable. The user can update their answers in Profil.

### 1.4 Your result
- BMI with its category in plain words, and the daily calorie target.
- Optional: choose a target weight within the healthy range.
- Short disclaimer: an estimate, not medical advice.
- Main button: **Buat rencana pertamaku**.

### 1.5 First plan
- While it loads, show what is happening. The user can leave the screen and come back.
- The plan shows today's workout, then meals.
- Main button: **Mulai latihan**. Second button: **Simpan rencanaku**.

### 1.6 Account
- Opens from "Simpan rencanaku", or after the first workout.
- Asks for name, email and password only.
- **Nanti saja** is always available. Guest data stays on the phone, and the screen says so.
- After registering, guest data moves into the account automatically.

---

## Flow 2: Every day

**Goal:** start today's workout with one tap from Hari Ini.

```mermaid
flowchart TD
    H["Hari Ini"] --> D{"What is today?"}
    D -- "No plan yet" --> N["Buat rencana hari ini"]
    N --> P["Plan ready"]
    D -- "Plan ready" --> P
    D -- "Rest day" --> R["Istirahat: meals and light stretching"]
    D -- "Workout done" --> X["Selesai: summary and remaining meals"]
    P -- "Too hard, short on time, or in pain" --> C["Sesuaikan"]
    C --> P
    P --> S["Mulai latihan"]
    S --> E["One exercise at a time"]
    E --> Q{"More exercises?"}
    Q -- Yes --> E
    Q -- No --> F["Ringan, Pas or Berat?"]
    F --> V["Workout saved"]
    V --> X
```

### 2.1 Hari Ini
The main button depends on the day:

| State | Main button | Also shown |
|---|---|---|
| No plan yet | **Buat rencana hari ini** | Yesterday's result |
| Plan ready | **Mulai latihan** | Exercises, total minutes, meals |
| Session paused | **Lanjutkan latihan** | Exercises left |
| Workout done | **Lihat progres** | Summary, remaining meals |
| Rest day | None | Meals, with "Tetap mau latihan?" as a link |

A plan from an earlier day never appears as today's plan.

### 2.2 Sesuaikan
Quick choices, with no typing: **Waktuku cuma 15 menit**, **Terlalu berat**, **Ada yang sakit**, **Ganti latihan**. "Ada yang sakit" asks where, then removes the movements that use that area.

### 2.3 Workout session
1. One exercise per screen: name, timer and intensity.
2. Controls: **Jeda**, **Lewati**, **Selesai**.
3. **Ada yang sakit** is always visible. It stops the timer, and advises getting medical help for severe pain, chest pain, dizziness or trouble breathing.
4. Leaving asks for confirmation and keeps the progress.
5. At the end, one question: **Ringan, Pas, atau Berat?** The answer adjusts the next plan.
6. The session works offline once the plan is on the phone.

### 2.4 Meals
- Tap a meal to mark it as eaten.
- **Ganti menu** offers an alternative with similar calories.

---

## Flow 3: Progress and body measurement

**Goal:** show whether it's working, without making the user log every day.

### 3.1 Progres
- Top: workouts finished this week compared with the goal.
- Then: weight trend and waist trend.
- Main button: **Catat**, with two choices: **Berat badan** and **Ukuran tubuh**.
- With no data yet, show one example and one button, not empty charts.

### 3.2 Log weight
A small sheet opens with the last weight filled in. Adjust it and save. Once a week is enough.

### 3.3 Measure the body

```mermaid
flowchart TD
    A["Ukuran tubuh"] --> B{"How?"}
    B -- "Isi manual" --> M["Enter the numbers"]
    B -- "Pakai foto" --> C["Consent: where the photo goes"]
    C -- "Tidak setuju" --> M
    C -- "Setuju" --> D["Photo guide, then camera or gallery"]
    D --> E["Processing"]
    E -- "Failed or busy" --> X["Coba lagi, or Isi manual"]
    X --> E
    X --> M
    E -- "Done" --> F["Check and correct the numbers"]
    M --> G["Save"]
    F --> G
    G --> H["Compare with last time"]
```

- The consent screen says clearly that the photo is sent to Google Gemini for processing and that RagaKu doesn't store it.
- Photo results are labelled as estimates, and every number can be edited before saving.
- Neck size is optional. Without it, body fat is not shown, never guessed.
- If camera access is denied, the user can still use the gallery or enter numbers manually.

---

## Flow 4: Coach

**Goal:** answer questions and change the plan. The user never has to chat to get a plan.

1. The chat opens with suggestions based on today, such as "Ganti menu makan siang" or "Kenapa latihan ini?".
2. If the user asks for a change, Coach shows **before and after**.
3. The plan only changes after the user taps **Terapkan**. Hari Ini then updates.
4. For medical questions, Coach suggests a health professional and doesn't diagnose.
5. In Mode Pantau, Coach doesn't give workout plans or calorie advice.

---

## Flow 5: Coming back

| Situation | What the user sees |
|---|---|
| After the first workout | An offer to set a reminder. Notification permission is only asked for now |
| Reminder tapped | Opens Hari Ini, ready to start |
| Once a week | A short summary and a prompt to log weight |
| Away for 3 days or more | "Mulai pelan-pelan lagi" with a shorter session. No guilt and no lost streak |
| Every 4 weeks | A prompt to measure again and check the goal |

Users with a history of an eating disorder never get weight or measurement prompts.

---

## Flow 6: Account and profile

| Action | Flow |
|---|---|
| Edit goal, body data or workout preferences | Profil, edit, save. Then ask: "Perbarui rencana hari ini?" |
| Update health answers | Profil, Kesehatan. Plans turn on or off immediately |
| Forgot password | Masuk, enter email, receive a real reset link, set a new password |
| Log in on a phone with guest data | Ask which to keep: the account's data or this phone's data |
| Log out | Confirm. Data leaves the phone and stays in the account |
| Delete everything | Explain what is deleted, confirm, delete from phone and server, return to Welcome |

---

## When something goes wrong

| Problem | What the user sees | Way forward |
|---|---|---|
| No internet | "Kamu sedang offline" | The saved plan, workout session and weight log still work |
| Plan can't be made | "Rencana belum bisa dibuat" | **Coba lagi**, or **Pakai rencana terakhir** if the health answers haven't changed |
| Photo service is busy | "Layanan sedang sibuk" | **Coba lagi**, or **Isi manual** |
| Body not clear in the photo | What to fix, such as "Seluruh badan harus terlihat" | **Foto ulang**, or **Isi manual** |
| Account sync fails | A small "Belum tersinkron" label | Retries by itself and never blocks the user |

---

## Screens needed

| Screen | Starting point in the app today | Work |
|---|---|---|
| Welcome | `onboarding/index.tsx` | Change: show it before login |
| Setup, 4 steps | `onboarding/*` | Change: new order, fewer questions, add screening |
| Your result | BMI section of `beranda.tsx` | New screen using existing calculations |
| Hari Ini | `beranda.tsx` and `rencana-hari-ini.tsx` | Combine, and add the daily states |
| Workout session | `active-session.tsx` | Change: use the plan's exercises and save the result |
| Workout feedback | Ringan, pas, berat choice in `active-session.tsx` | Change: ask once at the end and save it |
| Progres | `progress.tsx` | Change: add workouts and the Catat button |
| Body measurement | `measurement.tsx` and `ukuran.tsx` | Combine, and allow editing results |
| Coach | Chat in `rencana.tsx` | Change: remove screening, add Terapkan |
| Profil | `profil.tsx` | Change: add health answers and workout preferences |
| Masuk, Daftar, Lupa password | Existing screens | Change: real accounts and real reset emails |
| Reminders | None | New |

## Suggested build order

1. **The daily loop:** Hari Ini, then a workout session from the plan, then a saved workout in Progres. This is the biggest gap today.
2. **The new setup:** 4 steps, with screening moved to step 2 and Mode Pantau.
3. **Measurement and Coach:** move measurement to Progres, and add before and after with Terapkan.
4. **Accounts:** real login first, then guest mode and moving guest data.
5. **Coming back:** reminders and the weekly summary.

## Decisions for the team

| Question | Suggested answer |
|---|---|
| Can guests make AI plans? | Yes, one per day. The server needs a limit first, so the AI quota can't be used up |
| Is real login possible before the deadline? | If not, keep registration first and build steps 1 to 3. The rest of the flow still works |
| Should plans be made automatically each morning? | No. One tap saves AI quota on days the user doesn't open the plan |

## How to tell if it works

Ask 5 people who have never seen the app to try it, without helping them:

- They get their first plan in about 2 minutes.
- They start a workout without asking where to tap.
- They can find where to log their weight.
- They can explain what happens to their photo.
