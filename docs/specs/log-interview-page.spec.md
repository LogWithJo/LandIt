# Page Spec: Log-interview

Route: `/jobs/$JobId/log-interview` ( under `/_authenticated/jobs/log-interview.tsx`)

## 1. Goal & Scope

- **Goal:** a simple page with an input for date (timpestampz) and a confirm button
- **Allowed edits:** you can edit in `src/pages/log-interview` and `src/features/update-job`.
- **Out of Scope:** Do NOT modify any other pages or files outside the allowed list above.

## 2. Layout & UI Sections

- **Sidebar:** Leave untouched.
- **Filters / Search Params:** None (route relies only on `$JobId` param and local form state).
- **Layout:** Centered single-card layout inside the existing authenticated shell.
- **Sections:**
  1. **Page Header**
     - Back link: `← Back to Job Details` (navigates to `/jobs/$JobId`).
     - Title: `Log Interview`
     - Subtitle: `Select the scheduled date and time for this interview.`
  2. **Interview Form Card**
     - **Field — Interview Date & Time (`interview_at`):**
       - Label: `Interview Date & Time *`
       - Input: `datetime-local` or DateTime picker (converted to ISO `timestamptz` string on submit).
       - Validation: Required; `Confirm Interview` remains disabled if empty or submitting.
     - **Helper Text:**
       - `This will move the job stage to "interview" and set the outcome to "pending".`
     - **Actions:**
       - Primary button: `Confirm Interview` (triggers `LogInterview` mutation).
       - Secondary button: `Cancel` (navigates back to `/jobs/$JobId`).
  3. **State Feedback Area**
     - **Loading:** Shared global loading component.
     - **Success:** Shared `success-msg` component, then redirect to `/interviews`.
     - **Error:** Shared project error component (stays on the same page).

## 3. Classification / Filtering Rules

- Only Open page where: `stage === applied` , if not redirect to `/jobs/$JobId`

## 4. Actions & API Mutations

- **LogInterview:** `setsstage → 'interview'`, `outcome → 'pending'`, `interview_at === the user input date`

## 5. Data & State

- **API / Query:** create a log interview mutation in `src/features/update-job` that extends from `update-job.api.ts` and use the costumized updated
- **Types:** Read exact column names and types from existing `.schema.ts` / `supabase.ts` before writing code.

## 6. UI States (Fixed)

- **Loading:** Use the shared global loading component.
- **Success:** Use the shared `success-msg` component.
- **Error:** Use the shared project error component.

## 7. User Flows

- [ ] user get in the page and seledct the date, press confirm, ( success msg, redirects to `/interviews` || error msg, stays on the same page)

## 8. Architecture & Checks (Fixed)

- **FSD:** Follow the folder structure and rules in `AGENTS.md`.
- **Shadcn/ui:** Use existing shadcn components. If a required component is missing, STOP and ask me to install it first.
- **No guessing:** If anything is ambiguous or contradicts existing schemas, ask before coding.
- **Checks:** After finishing, run lint, typecheck, and build commands and fix any errors before reporting back.
