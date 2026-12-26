# Page Spec: CV View & Edit (`/cv` & `/edit-cv`)

Routes:

- View: `/cv` (under `/_authenticated/_app/cv`)
- Edit: `/edit-cv` (under `/_authenticated/edit-cv` — **no app shell/sidebar**)

## 1. Goal & Scope

- **Goal:** Display the authenticated user's dynamic CV JSON (`profiles.cv_content`) as formatted static sections on `/cv`, and allow editing every top-level key and nested child via section-based textareas on `/edit-cv`.
- **Allowed edits:**
  - Routes:
    - `src/routes/_authenticated/_app/cv.tsx`
    - `src/routes/_authenticated/edit-cv.tsx`
  - Pages (FSD slices):
    - `src/pages/cv/`
    - `src/pages/edit-cv/`
  - Features (FSD slices — exact required tree):
    - `src/features/get-cv/api/get-cv.api.ts`
    - `src/features/get-cv/api/get-cv.query.ts`
    - `src/features/get-cv/model/get-cv.schema.ts`
    - `src/features/edit-cv/api/edit-cv.api.ts`
    - `src/features/edit-cv/api/edit-cv.query.ts`
    - `src/features/edit-cv/model/edit-cv.schema.ts`
  - Sidebar file (only if a nav link for `/cv` does not already exist).
- **Out of Scope:** Do NOT modify any other pages, `/log-cv`, or files outside the allowed list above.

## 2. Layout & UI Sections

- **Sidebar:**
  - On `/cv`: Rendered inside `_authenticated/_app` layout. Leave existing links untouched (or add a `CV` link pointing to `/cv` if missing).
  - On `/edit-cv`: Excluded completely (placed directly under `_authenticated/`, not `_authenticated/_app`).
- **Filters / Search Params:** None.
- **Sections (`/cv` — View Page):**
  1. **Header Bar**
     - Fields: Page title (`CV`) and optional `updated_at` timestamp.
     - Actions: `Edit CV` button → redirects to `/edit-cv`.
  2. **Dynamic CV Content**
     - Sort: Preserve key order as returned from `profiles.cv_content`.
     - Fields: Render each top-level JSON key as a formatted heading (convert `snake_case` to readable Title Case), displaying its value as static data via new dedicated CV display components.
     - Nested data: If a key contains an object or array of objects, render child keys as sub-headings/nested blocks with the same visual hierarchy.
     - Empty state: `"No CV data found"` (with a button linking to `/log-cv` or `/edit-cv`).
- **Sections (`/edit-cv` — Edit Page):**
  1. **Header Bar**
     - Fields: Page title (`Edit CV`).
     - Actions: `Save Changes` button (submits updated JSON) and `Cancel` / `Back` button → navigates back to `/cv`.
  2. **Dynamic Section Editor**
     - Sort: Preserve key order as returned from `profiles.cv_content`.
     - Fields: For each top-level key of the JSON, render a container card with the key as its title and a `Textarea` bound to that key's content.
     - Nested children: If a key's value is a nested object (or array of items), render a container with the same card style and recursively render each child key beneath it with its own title and `Textarea`.
     - Actions: Inline text editing per key/child, plus `Save Changes` to persist the full updated `cv_content` object.
     - Empty state: `"No CV data found to edit"` with a link back to `/cv` or `/log-cv`.

## 3. Classification / Filtering Rules

Only include records where: `profiles.id === auth.user.id` (scoped to the authenticated user via Supabase RLS/session).

- **Leaf value (`string | number | boolean`):** Render as static text on `/cv`; render as a single `Textarea` inside its key container on `/edit-cv`.
- **Array of primitives (`string[]`):** Render as a list on `/cv`; render as a `Textarea` (e.g., newline-separated) or item list on `/edit-cv`.
- **Nested object / Array of objects:** Recursively render with the same container + heading style, placing each child key and its `Textarea` underneath its parent container.

## 4. Actions & API Mutations

- **`Edit CV` (on `/cv`):** Navigate to `/edit-cv`.
- **`Save Changes` (on `/edit-cv`):** Validate edited structure with `edit-cv.schema.ts` (Zod) → call `useEditCv` mutation updating `profiles.cv_content` and `profiles.updated_at` in Supabase → show shared `success-msg` → invalidate `get-cv` query cache → redirect to `/cv`.
- **`Cancel` / `Back` (on `/edit-cv`):** Navigate back to `/cv` without saving.
- **Shared components:** Reuse existing `shadcn/ui` primitives (`Card`, `Button`, `Textarea`, etc.) and project-shared loading/error/success components. Create CV-specific recursive display/editor components inside `src/pages/cv/` and `src/pages/edit-cv/` (or `src/features/` only if shared between both pages).

## 5. Data & State

- **API / Query (strict folder tree inside `src/features/`):**
  ```txt
  src/features/
  ├── get-cv/
  │   ├── api/
  │   │   ├── get-cv.api.ts       # Supabase fetch function for profiles.cv_content
  │   │   └── get-cv.query.ts     # TanStack Query options (cvQueryOptions)
  │   └── model/
  │       └── get-cv.schema.ts    # Input/response Zod schemas
  └── edit-cv/
      ├── api/
      │   ├── edit-cv.api.ts      # Supabase update function for profiles.cv_content & updated_at
      │   └── edit-cv.query.ts    # TanStack Query mutation options (useEditCv)
      └── model/
          └── edit-cv.schema.ts   # Validation Zod schemas for edited CV payload
  ```

Search Params (Zod): None.

Types: Read exact column names and types (profiles, cv_content, updated_at) from existing .schema.ts / supabase.ts before writing code. Do not guess column names or types.

6. UI States (Fixed)
   Loading: Use the shared global loading component.

Success: Use the shared success-msg component.

Error: Use the shared project error component.

7. User Flows
   [ ] Authenticated user visits /cv → sees their cv_content rendered dynamically with headings for every key inside the _authenticated/_app shell.

[ ] User clicks Edit CV on /cv → navigates to /edit-cv (rendered without _app shell/sidebar).

[ ] User edits one or more top-level or nested child textareas on /edit-cv → clicks Save Changes → Zod validates → Supabase updates cv_content & updated_at → success-msg appears → cache invalidates → redirects to /cv showing updated data.

[ ] User clicks Cancel / Back on /edit-cv → returns to /cv with unchanged data.

8. Architecture & Checks (Fixed)
   FSD: Follow the folder structure and rules in AGENTS.md.

Shadcn/ui: Use existing shadcn components. If a required component (e.g., Textarea) is missing, STOP and ask me to install it first.

No guessing: If anything is ambiguous (e.g., how arrays of primitives should serialize in Textarea or exact profiles columns) or contradicts existing schemas, ask before coding.

Checks: After finishing, run lint, typecheck, and build commands and fix any errors before reporting back.
