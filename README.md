# FitForge — AI-Powered Gym & Nutrition Tracker

FitForge is a mobile-first fitness tracking web application that bridges personalized metabolic goal calculation, intelligent Push/Pull/Legs workout tracking with AI progressive overload guidance, and multimodal AI meal photo recognition with editable verification into a unified dark-themed dashboard.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following key decisions were confirmed during Phase 1 clarification:
> - **Workout Split Philosophy**: Auto-rotating 3-day Push / Pull / Legs (PPL) split that automatically rotates to the next split day based on the user's latest logged session, with automatic Greek God accessory inclusion (Lateral Raise, Face Pull, Cable Curl, Cable Crunch) when the Greek God aesthetic goal is active.
> - **Food Photo Input**: Camera capture via mobile device camera (`capture="environment"`) and image file upload, routed to server-side Gemini 3.8 Flash Vision for instant nutritional estimation, followed by an editable review sheet before saving.
> - **Starter Sample History**: Pre-populated realistic 7-day history of completed workouts, daily nutrition logs, and bodyweight recordings for immediate exploration of analytics, while preserving full onboarding reset capabilities.

---

## 1. Overview & Core Concept

FitForge solves the fragmentation between workout note-taking and calorie counting apps. Rather than forcing users to juggle two disconnected platforms, FitForge integrates metabolic targets directly with gym volume tracking.

- **Primary Persona**: Dedicated trainees and fitness enthusiasts seeking an aesthetic or performance physique (Cut, Maintain, Bulk, or Greek God aesthetic) who want friction-free logging, visual plate-themed progress rings, and real AI coaching grounded in their personal data.
- **Key Value Proposition**: Snap a meal photo to log macros in seconds, execute a structured PPL workout that recommends weights based on your previous logs, and receive actionable coaching based on actual adherence trends.

---

## 2. User Experience & Visual Design

### Key User Flows

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                             FITFORGE USER JOURNEY                           │
├─────────────────┬──────────────────┬───────────────────┬────────────────────┤
│ 1. Onboarding   │ 2. Today Hub     │ 3. Train Session  │ 4. Food & Progress │
│                 │                  │                   │                    │
│ • Age, Sex,     │ • Circular Plate │ • Auto-rotated    │ • Camera snap/drop │
│   Height, Weight│   Calorie Ring   │   Push/Pull/Legs  │ • Gemini AI vision │
│ • Activity &    │ • Macro Targets  │ • Greek God bonus │   macro breakdown  │
│   Goal Choice   │   (P / C / F)    │   accessories     │ • Editable review  │
│ • Mifflin-St    │ • Daily meals    │ • Weight x Reps   │ • Weight trendline │
│   Jeor BMR/TDEE │   & logged work  │ • AI Progressive  │ • Volume bar chart │
│ • Target tweak  │ • Quick Actions  │   Overload note   │ • AI Coach insight │
└─────────────────┴──────────────────┴───────────────────┴────────────────────┘
```

1. **Onboarding & Metabolic Calibration**:
   - Clean, step-by-step profile builder collecting Age, Sex, Height (cm), Weight (kg), Activity Level (Sedentary 1.2 to Very Active 1.9), and Goal (Cut -20%, Maintain 0%, Bulk +15%, Greek God -5%).
   - Displays Mifflin-St Jeor BMR, TDEE, calculated daily calories, protein (1.8–2.2 g/kg), fat (~25% / 9), and remaining carbohydrates (/ 4).
   - Computes BMI with standard clinical category and a clear non-medical disclaimer.
   - All targets have inline override steppers allowing users to fine-tune macros to their liking.

2. **Today Tab (Daily Command Center)**:
   - Signature Gym Plate Circular Ring depicting calories consumed vs. daily target with large tabular `kcal left` or `kcal over`.
   - Three horizontal macro progress bars (Teal for Protein, Amber for Carbs, Rose for Fat) displaying current grams vs. goal.
   - Today's workout banner: summarizes today's completed lift session or invites the user to start the next suggested split.
   - Chronological meal timeline with calorie badges, macro breakdown, and instant delete action.

3. **Train Tab (PPL Workout Engine)**:
   - Dynamic split header indicating the next session in the rotation (`Push Day`, `Pull Day`, or `Leg Day`), with a short goal-tailored coaching note.
   - Exercise library cards with expandable set logs (Reps $\times$ Weight kg). Users can add sets, remove sets, or add additional exercises from the library.
   - Greek God mode: automatically appends high-priority hypertrophy accessories (Lateral Raises, Face Pulls, Incline Bicep Curls, Cable Woodchoppers/Crunches).
   - AI Progressive Overload Advisor: inspects the user's previous session for each lift and suggests the next micro-increment (e.g. `Bench Press: last session 80kg x 8 reps -> Aim for 82.5kg x 6-8 or 80kg x 9`).
   - Session completion calculates total tonnage volume ($\sum \text{reps} \times \text{weight}$) and logs the workout to persistent history.

4. **Food Tab (Vision Recognition & Manual Logging)**:
   - Primary action: "Snap Meal Photo" button triggering camera capture or gallery selection, alongside a clean manual-entry fallback form.
   - Instant preview card showing photo thumbnail and Gemini vision analysis status.
   - Editable Verification Sheet: displays detected dish name, brief culinary description, estimated calories, protein, carbs, fat, and confidence indicator (`high`, `medium`, `low`). The user can edit any number before committing to their log.

5. **Progress Tab (Visual Analytics & AI Coach)**:
   - Bodyweight trend line chart with weekly moving averages.
   - Training volume bar chart tracking tonnage across the last 8 logged gym sessions.
   - 7-day calorie adherence bar chart with target threshold line.
   - Dedicated "Ask AI Coach" feature: submits the user's real stats (goal, workout frequency, calorie adherence, weight delta) to Gemini 3.8 Flash to generate 3–4 sentences of concise, actionable feedback.

### Visual Identity & Theme

- **Aesthetic Direction**: High-performance dark gym atelier. High contrast, clean geometric surfaces, zero visual noise or neon clutter.
- **Palette Tokens**:
  - Background Canvas: `#14171A` (rich charcoal)
  - Card & Modal Surfaces: `#1D2126` (elevated dark slate)
  - Borders & Hairlines: `#2E333A` (subtle structural divider)
  - Primary Text: `#F5F3EE` (warm off-white, high readability)
  - Muted Text: `#8B9099` (soft neutral gray)
  - Train Accent: `#F2545B` (energetic coral-red)
  - Nutrition Accent: `#4ECDC4` (clean teal)
  - Goal / Progress Accent: `#E8B44A` (warm amber gold)
- **Typography**: Athletic display headings with tabular numbers (`font-bold tracking-tight font-sans`) paired with legible body prose. Clean unboxed metadata separated by middots (`·`).
- **Mobile Ergonomics**: Max-width container (`480px`) centered on desktop with subtle device framing or wide-viewport responsive support, fixed thumb-zone bottom navigation bar (4 tabs: Today, Train, Food, Progress), and smooth bottom-sheet modals for quick entry.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Server-Side Gemini API Proxy**:
  - *Chosen Approach*: Route Gemini 3.8 Flash multimodal vision and coaching calls through server-side endpoints (`/api/food-vision`, `/api/ai-coach`, `/api/workout-suggestion`) using `@google/genai` with `process.env.GEMINI_API_KEY`.
  - *Why*: Enforces strict server-side API key protection and enables structured JSON schema validation without exposing keys to the browser.
- **Decision 2: Client-Side Persistent LocalStorage with Seed Hydration**:
  - *Chosen Approach*: Store profile, workout logs, food items, and bodyweight recordings in `localStorage` with a pre-packaged 7-day starter dataset and an option to reset/re-onboard anytime.
  - *Why*: Delivers an immediate, zero-latency experience with full offline reliability for gym environments where cellular reception may be patchy.
- **Decision 3: Mandatory Food Verification Step**:
  - *Chosen Approach*: Never auto-commit AI meal estimates directly to the log; always present an interactive review sheet with editable inputs and confidence score.
  - *Why*: Fulfills nutritional accuracy requirements and avoids user frustration from automated misidentifications.

---

## 4. Technical Architecture & Data Strategy

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           FITFORGE CLIENT (VITE + REACT)                    │
│                                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                         ACTIVE TAB ROUTER                           │   │
│   │   [Today Hub]       [Train / PPL]     [Food Logger]   [Progress]    │   │
│   └────────┬───────────────────┬─────────────────┬──────────────┬───────┘   │
│            │                   │                 │              │           │
│   ┌────────┴───────────────────┴─────────────────┴──────────────┴───────┐   │
│   │                 FITFORGE STATE & PERSISTENCE MANAGER                │   │
│   │    • Profile & Targets     • Workout History & Exercises            │   │
│   │    • Food Logs Timeline    • Weight Tracking History                │   │
│   │    • LocalStorage Sync & Starter Demo Dataset                       │   │
│   └────────────────────────────┬────────────────────────────────────────┘   │
└────────────────────────────────┼────────────────────────────────────────────┘
                                 │ HTTP POST (Base64 Image / Fitness Metrics)
                                 ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SERVER PROXY (EXPRESS / VITE HANDLERS)                   │
│                                                                             │
│   POST /api/food-vision      POST /api/ai-coach    POST /api/workout-advice │
│   [Gemini Multimodal Vision] [Gemini Context LLM]  [Progressive Overload]   │
│                                │                                            │
│                                ▼                                            │
│   Google Gemini API (`gemini-3.8-flash` via `@google/genai` SDK)            │
│   `httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }`            │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Models

```ts
interface UserProfile {
  age: number;
  sex: 'male' | 'female';
  heightCm: number;
  weightKg: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'cut' | 'maintain' | 'bulk' | 'greek_god';
  goalCalories: number;
  goalProtein: number;
  goalCarbs: number;
  goalFat: number;
  onboarded: boolean;
}

interface WorkoutExerciseSet {
  reps: number;
  weightKg: number;
  completed?: boolean;
}

interface WorkoutExercise {
  id: string;
  name: string;
  category: 'push' | 'pull' | 'legs' | 'accessory';
  sets: WorkoutExerciseSet[];
}

interface WorkoutLog {
  id: string;
  date: string; // ISO date string
  title: string;
  split: 'push' | 'pull' | 'legs';
  exercises: WorkoutExercise[];
  volumeKg: number;
  notes?: string;
}

interface FoodLog {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  description?: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  photoUrl?: string;
  confidence?: 'low' | 'medium' | 'high';
}

interface WeightLog {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
}
```

### Server API Endpoints

1. `POST /api/food-vision`:
   - Receives image base64 data and mimeType.
   - Calls `gemini-3.8-flash` with structured JSON schema requesting `{ name, description, calories, protein_g, carbs_g, fat_g, confidence }`.
   - Returns structured nutritional estimation.
2. `POST /api/ai-coach`:
   - Receives user's current goal, 7-day average calorie intake vs target, recent workout frequency, and bodyweight changes.
   - Returns a sharp 3–4 sentence tactical coaching assessment.
3. `POST /api/workout-advice`:
   - Analyzes recent volume and previous weights for a chosen split and lift to provide progressive overload recommendations.

---

## 5. Implementation Sequence & Milestones

1. **Server Setup**: Implement Express/Vite API routes for Gemini vision and text inference with server-side SDK telemetry.
2. **State & Calculations**: Mifflin-St Jeor engine, TDEE multiplier, macro calculators, and persistence manager with pre-loaded 7-day realistic data.
3. **Onboarding & Profile Modal**: Editable profile drawer with BMI calculations, medical disclaimer, and macro adjustments.
4. **Today Tab**: Circular Gym Plate calorie gauge, macro status bars, chronological meal feed, and quick actions.
5. **Train Tab**: PPL rotation engine, exercise catalog, set logger with volume calculation, Greek God accessories, and progressive overload guidance.
6. **Food Tab**: Multimodal camera/upload sheet, Gemini AI vision parsing, review and manual entry drawer.
7. **Progress Tab**: SVG/Canvas weight trend line, volume bar chart, 7-day calorie adherence chart, and AI Coach generator.
8. **Polish & Verification**: Mobile viewport testing, touch target sizing ($\ge 44\text{px}$), and final compilation check.
