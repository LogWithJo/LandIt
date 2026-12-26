# Page Spec: [Page Name]

Route: `/jobs/$Jobid` (under `/_authenticated/jobs/$jobId.index.tsx`)

## 1. Goal & Scope

- **Goal:** chnage the existing state and filter before loading the page if the job has stage = offer or not
- **Allowed edits:** This page's route & FSD slice, shared files if needed.
- **Out of Scope:** Do NOT modify any other pages or files outside the allowed list above.

## 2. Layout & UI Sections

- **Sidebar:** Leave untouched.
- **Filters / Search Params:** None (relies on `$JobId` param and `JobQueryOption`).
- **Conditional Render Rule:** If `job.stage === 'offer'`, render the Offer Details layout below; otherwise, render the existing normal `/jobs/$JobId` page.
- **Layout:** Read-only centered layout inside the existing authenticated shell (no action buttons for now).
- **Sections:**
  1. **Page Header**
     - Back link: `← Back to Jobs`
     - Existing job title, company, and status badge (`Offer`).
  2. **Offer Summary Strip (3 KPI Cards)**
     - `Wallet` icon — **Net Salary** (`salary_net`, e.g., `25,000 EGP / mo`)
     - `Laptop` icon — **Work Mode** (`work_mode` + `days_in_office`, e.g., `Hybrid • 2 days in office`)
     - `TrendingUp` icon — **Growth Score** (`growth_score`, e.g., `8 / 10`)
  3. **Financials Card** (`Banknote` header icon)
     - `Wallet` — Net Salary (`salary_net`)
     - `Gift` — Annual Bonus (`bonus_annual`)
     - `Car` — Commute Cost (`commute_cost_money`)
     - `ShieldCheck` — Social Insurance (`has_social_insurance`: `Included` / `Not included` badge)
     - `Monitor` — Equipment Provided (`equipment_provided`: `Provided` / `Not provided` badge)
  4. **Time & Work Mode Card** (`Clock` header icon)
     - `Laptop` — Work Mode (`work_mode`)
     - `Calendar` — Days in Office (`days_in_office`, hidden or `0` if `work_mode === 'remote'`)
     - `Timer` — Commute Time (`commute_time_minutes`, e.g., `45 min`)
     - `Clock` — Working Hours / Day (`working_hours_per_day`, e.g., `8 hrs / day`)
     - `Sliders` — Flexible Hours (`flexible_hours`: `Yes` / `No` badge)
  5. **Benefits & Growth Card** (`Sparkles` header icon)
     - `Palmtree` — PTO Days (`pto_days`, e.g., `21 days / year`)
     - `GraduationCap` — Learning Budget (`learning_budget`, e.g., `5,000 EGP / year`)
     - `TrendingUp` — Growth Score (`growth_score`, e.g., `8 / 10` with simple visual progress bar)
  6. **Existing Job Details Section** (`FileText` header icon)
     - Reuses the existing job details fields/components below the offer breakdown.

### Data Type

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

## 3. Classification / Filtering Rules

Only include the offer page if stage === offer if not render the normal page

## 4. Actions & API Mutations

- till now there is no user action in this page
- **Shared components:** [Any button/modal that should live in `shared/` or `features/` for reuse]

## 5. Data & State

- **API / Query:** Reuse JobQueryOption
- **Search Params (Zod):** none
- **Types:** Read exact column names and types from existing `.schema.ts` / `supabase.ts` before writing code.

## 6. UI States (Fixed)

- **Loading:** Use the shared global loading component.
- **Error:** Use the shared project error component.

## 7. User Flows

- user can see all job & offer details

## 8. Architecture & Checks (Fixed)

- **FSD:** Follow the folder structure and rules in `AGENTS.md`.
- **Shadcn/ui:** Use existing shadcn components. If a required component is missing, STOP and ask me to install it first.
- **No guessing:** If anything is ambiguous or contradicts existing schemas, ask before coding.
- **Checks:** After finishing, run lint, typecheck, and build commands and fix any errors before reporting back.
