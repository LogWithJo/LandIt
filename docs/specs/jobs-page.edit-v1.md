1. Edit in table.tsx in `/jobs` specifically in `/jobs?stage=interview`
2. when rendering the table in interview stage filter the jobs into 3 levels ( only in code not UI ) and split them based on
   Classify based on
   ## Filtration

- **Upcoming**: `interview_at !== null`, `new Date(interview_at) > now`
- **Unset**: `interview_at === null`
- **Finished**: `interview_at !== null`, `new Date(interview_at) <= now`

3. for every job row add the suitable group of action buttons based on their filter category

## Action Buttons Group

3. finished interviews & waiting logging offer
   - put `finished` under a big heading and then a talbe of jobs with a `log offer` and `set to rejected` and it's data
4. upcoming interviews
   - put `upcoming` under a big heading and then a table of jobs with a `change date` & `cancelled` and `reject` button
5. Unset date
   - put `Unset date interviews` under a big heading and a table of jobs with a `set date` & `reject` button
