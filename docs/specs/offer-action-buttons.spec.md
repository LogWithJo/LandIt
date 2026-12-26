# Page Spec: Offer Action Buttons

Route: `/jobs` and `/jobs/$jobid` (under `/_authenticated/_app/jobs/jobs.tsx`)

## 1. Goal & Scope

- **Goal:** user can accept or decline the offer
- **Allowed edits:** This page's route & FSD slice, shared files if needed.
- **Out of Scope:** Do NOT modify any other pages or files outside the allowed list above.

## 2. Layout & UI Sections

- **Sidebar:** Leave untouched
- **Filters / Search Params:** none
- **Sections:**
  1. **accept**
  2. **decline**

## 4. Actions & API Mutations

- **Accept:** send a request with outcome = 'accepted', outcome_at = now(),
- **Decline:** send a request with outcome = 'declined', outcome_at = now()
- **Shared components:** shared/ui/offer-action-buttons.tsx

## 5. Data & State

- **API / Query:**: use update-job.api.ts and build another mutation in update-job.query.ts
- **Search Params (Zod):** validate response and output
- **Types:** Read exact column names and types from existing `.schema.ts` / `supabase.ts` before writing code.

## 6. UI States (Fixed)

- **Loading:** Use the shared global loading component.
- **Success:** Use the shared `success-msg` component.
- **Error:** Use the shared project error component.

## 7. User Flows

- [ ] user clicks the button shows a success or errors

note:
in table:

- onSucces or error keep it in the offer tab with a badge "success/error" instead of buttons
- render this buttons in the jobs page at tab offer and in the detail page
  in detail page:
- if the user is on job page don't show the buttons rather show an accepted or declined badge instead of them

## 8. Architecture & Checks (Fixed)

- **FSD:** Follow the folder structure and rules in `AGENTS.md`.
- **Shadcn/ui:** Use existing shadcn components. If a required component is missing, STOP and ask me to install it first.
- **No guessing:** If anything is ambiguous or contradicts existing schemas, ask before coding.
- **Checks:** After finishing, run lint, typecheck, and build commands and fix any errors before reporting back.

## onClick

- on click on either one of both show a confirmation modal and on confrim take the action
