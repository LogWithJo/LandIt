# Page Spec: Log Offer

Route: `/jobs/$JobId/log-offer` (under `/_authenticated/jobs/log-offer.tsx`)

## 1. Goal & Scope

- **Goal:** user log the offer details and coonfirm
- **Allowed edits:** This page's route & FSD slice, `shared files if needed`.
- **Out of Scope:** Do NOT modify any other pages or files outside the allowed list above.

## 2. Layout & UI Sections

- **Sidebar:** Leave untouched.
- **Filters / Search Params:** None (route relies only on `$JobId` param and local form state).
- **Layout:** Centered single-column form divided into three grouped cards inside the existing authenticated shell.
- **Sections:**
  1. **Page Header**
     - Back link: `← Back to Job Details` (navigates to `/jobs/$JobId`).
     - Title: `Log Offer`
     - Subtitle: `Record the offer details below. Required fields are marked *.`
  2. **Financials Card**
     - **Fields:**
       - `salary_net` (number, required) — Net Salary *
       - `bonus_annual` (number, optional) — Annual Bonus
       - `commute_cost_money` (number, optional) — Commute Cost
       - `has_social_insurance` (boolean checkbox/switch) — Social insurance included
       - `equipment_provided` (boolean checkbox/switch) — Laptop / equipment provided
  3. **Time & Work Mode Card**
     - **Fields:**
       - `work_mode` (`'remote' | 'hybrid' | 'onsite'`, required) — Segmented radio/toggle buttons
       - `days_in_office` (number, required if not `'remote'`, hidden/set to `0` if `'remote'`) — Days in Office / Week *
       - `commute_time_minutes` (number, optional, hidden/set to `0` if `'remote'`) — Commute Time (min)
       - `working_hours_per_day` (number, required) — Working Hours / Day *
       - `flexible_hours` (boolean checkbox/switch) — Flexible hours
  4. **Benefits & Growth Card**
     - **Fields:**
       - `pto_days` (number, optional) — PTO Days / Year
       - `learning_budget` (number, optional) — Learning Budget / Year
       - `growth_score` (number, optional) — Personal rating for growth potential (`1–5` button scale or numeric input matching schema)
  5. **Form Footer & Actions**
     - Inline Zod validation error summary (displayed above buttons if validation fails on submit).
     - Secondary button: `Cancel` (navigates back to `/jobs/$JobId`).
     - Primary button: `Confirm Offer` (runs Zod validation, then triggers `onConfirm` mutation).
  6. **State Feedback Area**
     - **Loading:** Shared global loading component.
     - **Success:** Shared `success-msg` component, then redirect to `/jobs?stage=interview`.
     - **Error:** Shared project error component (stays on the same page).

### there are required/optional fields ( offer data )

- salary_net — net salary (number)
- bonus_annual — annual bonus (number)
- commute_cost_money — monthly/daily commute cost (number)
- has_social_insurance — social insurance included (boolean)
- equipment_provided — laptop/equipment provided (boolean)
- work_mode — 'remote' | 'hybrid' | 'onsite'
- days_in_office — number of days in office per week (number)
- commute_time_minutes — commute time in minutes (number)
- working_hours_per_day — working hours per day (number)
- flexible_hours — flexible schedule (boolean)
- pto_days — paid time off days per year (number)
- learning_budget — annual learning/courses budget (number)
- growth_score — personal rating for growth potential (number)

## 3. Classification / Filtering Rules

if the job isn't stage = 'interview' redirect to the /jobs/$JobId

## 4. Actions & API Mutations

- **onConfirm:** create an overlay over update-job.api.ts in update-job.query.ts is called when user confirm, onsuccess show success-msg and return to `/jobs?stage=interview` and on error show error and stay on the page, run a zod validation on Confirm if something lacks show error before sending request

## 5. Data & State

- **API / Query:** Extend an overlay over update-job.api.ts in update-job.query.ts mutation
- **Search Params (Zod):** none
- **Types:** Read exact column names and types from existing `.schema.ts` / `supabase.ts` before writing code.

## 6. UI States (Fixed)

- **Loading:** Use the shared global loading component.
- **Success:** Use the shared `success-msg` component.
- **Error:** Use the shared project error component.

## 7. User Flows

- [ ] user clicks on log offer it redirects it to `/jobs/$JobId/log-offer` in the page user log offer data and press confirm and on success it returns to jobs page

## 8. Architecture & Checks (Fixed)

- **FSD:** Follow the folder structure and rules in `AGENTS.md`.
- **Shadcn/ui:** Use existing shadcn components. If a required component is missing, STOP and ask me to install it first.
- **No guessing:** If anything is ambiguous or contradicts existing schemas, ask before coding.
- **Checks:** After finishing, run lint, typecheck, and build commands and fix any errors before reporting back.

## Data Type

{
"salary_net": 25000,
"bonus_annual": 10000,
"commute_cost_money": 500,
"has_social_insurance": true,
"equipment_provided": true,
"work_mode": "hybrid",
"days_in_office": 2,
"commute_time_minutes": 45,
"working_hours_per_day": 8,
"flexible_hours": true,
"pto_days": 21,
"learning_budget": 5000,
"growth_score": 8
}
