# Page Spec: Interviews Page

Route: `/interviews`

## 1. Goal & Scope

- this page shows three types of interviews ( finished interviews & waiting logging offer, upcoming interviews, date isn't set for the interview )
- **OutOf Scope**: don't edit any page except the working files of related interviews page and sidebar navigation and `/jobs/$jobId`

## 2. Layout & UI Sections

- add the interviews page link nav in sidebar under `/jobs` and above `/settings`
- the page is spread under 3 section & the filters section:

1. finished interviews & waiting logging offer
   - put `finished` under a big heading and then a talbe of jobs with a `log offer` and `set to rejected` and it's data
2. upcoming interviews
   - put `upcoming` under a big heading and then a table of jobs with a `change date` & `cancelled` and `reject` button
3. Unset date
   - put `Unset date interviews` under a big heading and a table of jobs with a `set date` & `reject` button

- on all filter: put the three sections a trigger component where user can disappear any section
- sort all jobs in section 1 ( finshed ) based on the finished first ( finished date ) , and sort jobs in sectino 2 ( upcoming ) based on which comes first, and sort section 3 ( Unset) based on which added first

```
four filters `All` , `Finished`, `upcoming`, `Unset`
if it isn't all put the title with the table only and let the button be active
on Trigger close show [+] Finished (2) ( make the number as a badge )
on Trigger open show [-] Finished (2) ( apply that on all )
table of data with a log button action ( with shadcn )
if there is no finished and filter is all put it as
Finished (0) - No interviews finiished
Upcoming (2) ( make the number as a badge )
table of data with a change date button  ( with shadcn )
Upcoming (0) - No upcoming interviews
Unset (2) ( make the number as a badge )
table of data with a set date button  ( with shadcn )
Unset (0) - no Unset interviews found
```

### Related Notes

- create the buttons in shared state because we will use them in tables and in detail files
- **Change Date && Set Date**: while creating the change date button create it in a single alone component and use it in the parent component, in the button comopnnet create a modal which opens on button click, accepts a date chnaging/ setting a date and on confirm create a request and on success use the success-msg and close and update the page
  note: database uses timestamptz type

### Button Actions in API

- `log offer`: redirects to `/jobs/$JobId/log-offer` only
- `rejected`: set outcome to `rejected` and outcome_at to `now()`
- `change date`: opens the modal and changes it
- `cancel`: set the date as null
- `set date`: opens the same modal as change date with different words

### UI of date setter/change modal

- create it in the center of the page with a layout blur and on click on it close the modal with a close sign and a title change/set date and a date input and a confirm button and on success show success-msg

## 3. Data & State

- **API**: in @update-job.api.ts and @update-job.query.ts create a mutation hook for accepting this changes
- **Route**: create teh route in `/_authenticated/_app/interviews`
- **Search Params**: create a zod schema in the `/interivews` which accepts the filter key as all, finished, upcoming, Unset

## 4. States

- **Loading**: use the shard global loading on request loading
- **Success**: on any success use success-msg shared component
- **Error**: use the error componenet of the project

## 5. User Flow

- [ ] user can see the 3 sections, can choose which section to appear completely
- [ ] user can log offer or reject a finsihed interview, change date or cancel or reject upcoming interview, setdate or reject Unset interview

## 6. Architecture

- **Shadcn**: use shadcn components if it isn't found stop and request from me to install specific component
- **Checks**: after finishing run the project linting/build and checks commands and if output error fix it before finishing
- **FSD**: use the `AGENTS.md` folder structure FSD
- **Types**: for Unset types in this file search for types and schemas in this project on files which extends .schema.ts for additional information

## Additional subTasks

1. in `/jobs/$JobId`: create a filter called Action buttons for the page where it accepts the stage and depending on it appears the related buttons ( but if rejected don't ) it doesn't hold till now all buttons but for finished buttons states like ( saved, applied, interview )

## Filtration

- **Upcoming**: `interview_at !== null`, `new Date(interview_at) > now`
- **Unset**: `interview_at === null`
- **Finished**: `interview_at !== null`, `new Date(interview_at) <= now`

## Cancelled Classifications

1. if upcoming interview is cancelled: set `interview_at = null` only
