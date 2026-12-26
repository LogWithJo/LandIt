# Page Spec: Log CV (Onboarding & Route Gate)

Route: `/log-cv` (under `/_authenticated/log-cv` — outside `/_authenticated/_app` shell, or guarded separately so users without a saved CV cannot access `/dashboard` or any other child under `/_authenticated/_app`)

## 1. Goal & Scope

- **Goal:** Enforce a two-step login and onboarding flow where users who sign in via Google or GitHub must submit their structured CV JSON into the `profiles` table (`cv_content` and `updated_at`) before they can access `/dashboard` or any other `/_authenticated` route.
- **Allowed edits:**
  - New route: `/log-cv` (or matching path outside the main app layout)
  - Existing route guard: `/_authenticated` `beforeLoad` / auth guard file
  - New FSD slice: `features/log-cv/` (API function, mutation hook, Zod schema, UI components)
  - Reference-only: the existing New Job page (to mirror the exact same raw-text → AI redirect → paste JSON pattern)
- **Out of Scope:** Do NOT modify any other pages, sidebar items, or files outside the allowed list above.

## 2. Layout & UI Sections

- **Sidebar:** Leave untouched (hidden/not rendered on `/log-cv` since it is an onboarding gate prior to `/_authenticated/_app`).
- **Filters / Search Params:** None required.
- **Sections:**
  1. **Step 1 — Input Raw CV Content**
     - Sort: N/A
     - Columns/Fields: Textarea for pasting raw CV content via `Ctrl + A`, `Ctrl + C`, and `Ctrl + V`
     - Actions: Automatically injects the pasted raw CV text into the parser prompt template below
     - Empty state: Standard empty textarea placeholder instructing the user to copy and paste their full CV text
  2. **Step 2 — Open AI Parser (ChatGPT or Claude)**
     - Sort: N/A
     - Columns/Fields: Copy-prompt action / pre-filled prompt preview matching the New Job page flow
     - Actions: Redirect buttons to open **ChatGPT** or **Claude** with the populated prompt
     - Empty state: Disable or prompt user if raw CV input is empty
  3. **Step 3 — Paste AI JSON Output & Confirm**
     - Sort: N/A
     - Columns/Fields: Textarea/input for pasting the JSON output returned by ChatGPT or Claude
     - Actions: **Confirm / Save CV** button (validates JSON with Zod, sends request to Supabase `profiles` table, then redirects to `/dashboard`)
     - Empty state: Empty textarea placeholder prompting the user to paste the JSON code block output

### CV Parser Prompt Template

````txt
You are an expert CV/resume parser. I will give you raw, unformatted text copied directly from a CV (Ctrl+A / Ctrl+V).

Your task is to analyze the text, detect every section/topic that actually exists in the CV (e.g., personal info, summary, experience, education, skills, projects, certifications, languages, etc.), and extract the content into a single clean JSON object.

Rules:
1. Return ONLY a valid JSON object inside a ```json code block — no intro, no explanation, no extra text.
2. Dynamically create top-level keys based on the sections actually found in the CV (use clear `snake_case` key names like `personal_info`, `summary`, `work_experience`, `education`, `skills`, `projects`, `certifications`, `languages`).
3. Do NOT invent, guess, or add missing data. If a field/value is not present in the text, omit it or set it to `null`.
4. Keep the original wording and details accurate — do not summarize or drop bullet points inside experience or projects.
5. Group repeated items (like multiple jobs, degrees, or projects) as arrays of objects.

Raw CV Text:
"""
[Paste your Ctrl+A / Ctrl+V CV text here]
"""
````

3. Classification / Filtering Rules (Auth & CV Route Gate)
   Validation applies to every route under /_authenticated using the profiles table (cv_content and updated_at are required project-wide alongside authentication):

Authenticated & Has Valid CV (profile?.cv_content and profile?.updated_at exist): Allow access to /dashboard and all /_authenticated child routes (if visiting /log-cv intentionally, follow existing route behavior or redirect to /dashboard).

Authenticated & Missing CV (!profile?.cv_content || !profile?.updated_at): Block access to /dashboard and any child route under /_authenticated, and redirect immediately to /log-cv.

Unauthenticated: Redirect to login (existing auth behavior).

4. Actions & API Mutations
   Save / Confirm CV (useLogCv): Calls the new API function in features/log-cv/ to save/upsert cv_content (parsed JSON) and updated_at (new Date().toISOString()) for the authenticated user in Supabase's profiles table.

Validates the pasted JSON payload with Zod before sending.

On success: show shared success-msg, invalidate profile/auth queries, and redirect to /dashboard.

Redirect to AI: Buttons to open ChatGPT or Claude using the exact same redirect/copy pattern used on the existing New Job page.

Shared components: Reuse the same prompt-copy / AI-redirect UI pattern from the New Job page where possible.

5. Data & State
   API / Query: Create a new features/log-cv/ slice containing:

API function (Supabase update/upsert to profiles)

React Query mutation hook

Zod validation schema for cv_content and the save payload

Search Params (Zod): None required.

Types: Read exact column names and types for profiles (cv_content, updated_at, and user ID foreign key) from existing .schema.ts / supabase.ts before writing code.

6. UI States (Fixed)
   Loading: Use the shared global loading component.

Success: Use the shared success-msg component.

Error: Use the shared project error component.

7. User Flows
   [ ] User logs in via Google or GitHub (Step 1) -> app checks profiles table -> if cv_content / updated_at is missing, redirects to /log-cv instead of /dashboard.

[ ] User skips /log-cv or manually navigates to any child route under /_authenticated -> blocked and redirected back to /log-cv.

[ ] User pastes raw CV text (Ctrl+A / Ctrl+C / Ctrl+V) -> clicks ChatGPT or Claude redirect button -> pastes the returned JSON output -> clicks Confirm -> Zod validates -> Supabase saves cv_content and updated_at in profiles -> shows success-msg -> redirects to /dashboard.

[ ] Returning user who already has cv_content and updated_at in profiles logs in -> bypasses /log-cv and lands directly on /dashboard.

8. Additional Notes & Implementation Details
   Two-Step Login Requirement: profiles.cv_content and profiles.updated_at carry the same project-wide enforcement level as authentication.

Mirror New Job Page Pattern: Inspect the existing New Job page before building /log-cv so the raw-text-to-AI-redirect-to-JSON-paste UX stays consistent across the app.

9. Architecture & Checks (Fixed)
   FSD: Follow the folder structure and rules in AGENTS.md.

Shadcn/ui: Use existing shadcn components. If a required component is missing, STOP and ask me to install it first.

No guessing: If anything is ambiguous or contradicts existing schemas, ask before coding.

Checks: After finishing, run lint, typecheck, and build commands and fix any errors before reporting back.
