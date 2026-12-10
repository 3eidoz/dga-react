# Screen reader pass E: Date Picker and Table

Pass E covers Phase 3 Wave 4: Date Picker and Table. It follows the same method as passes B, C and D. The Phase 3 plan calls this the Wave 4 pass.

Automated axe tests, keyboard tests and a 320px check already pass for both. This pass checks what they cannot: what a screen reader user hears when typing a date in segments, when moving through a calendar in Arabic with the Umm al-Qura calendar, and when sorting or selecting rows in a table.

Mashrabiya UI is an unofficial library, not affiliated with or endorsed by DGA.

Expect about half a day for one person who already uses both screen readers.

## 1. Set up

Use the setup, story URL format, keys table and result vocabulary from [screen-reader-pass-a.md](screen-reader-pass-a.md), sections 1 and 2. Same runs: VoiceOver with Safari, NVDA with Firefox, and NVDA with Chrome if time allows. Open each story alone through `iframe.html`, in `ar-SA` and in `en`.

Put results in `docs/reports/screen-reader-pass-e-YYYY-MM-DD.md` using the template in section 5. Matrix rows are updated from that report.

Run G1 to G5 from Pass A on each story first. For the calendar popover also run O1 to O3 from [screen-reader-pass-b-c.md](screen-reader-pass-b-c.md), section 2.

## 2. Date Picker

Stories: `components-date-picker--calendars`, `components-date-picker--states`, `components-date-picker--controlled`.

The Calendars story has three fields: Gregorian with a value, Umm al-Qura (Hijri) with the same value, and an empty Gregorian one. The date in the story is 2026-12-09, which is 29 Jumada al-Akhirah 1448 in Umm al-Qura.

| ID    | Check                                                          | Expected                                                                                                                                                                                      |
| ----- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DP-1  | Browse to the Gregorian field.                                 | A group with the field name and the helper text. The three segments (day, month, year) and the calendar button follow in order.                                                               |
| DP-2  | Focus the day segment.                                         | Announced with its role and name (day), its current value and that it is an editable segment. Record the exact words.                                                                         |
| DP-3  | Type a day, then Tab (or the arrow keys) to the next segment.  | The new value is read as you move. Typing a full day moves to the month on its own. Record whether that jump is announced.                                                                    |
| DP-4  | Arrow Up and Down on a segment.                                | The value changes and the new value is announced each time.                                                                                                                                   |
| DP-5  | The empty field.                                               | Each segment is read as empty with its placeholder meaning, not as the placeholder letters alone. Record what you hear.                                                                       |
| DP-6  | The calendar button.                                           | Named "Open calendar" plus the field name (the Arabic equivalent). It is a button, with no description that repeats the date.                                                                 |
| DP-7  | Open the calendar with Enter.                                  | A dialog with a name. Focus is on the selected day, which is read with its full date and "selected". Record the exact wording.                                                                |
| DP-8  | Move with the arrow keys, Page Up and Page Down.               | Each day is read with its full date (weekday, day, month, year). Moving into another month announces the new month and year. Page Up and Down change the month.                               |
| DP-9  | The calendar grid.                                             | Read as a grid with column headers for the weekdays. Days outside the month are marked or skipped. Record which.                                                                              |
| DP-10 | Select a day with Enter.                                       | The dialog closes, focus returns to the field or the button, and the new value is read from the field. Record where focus is and what is read.                                                |
| DP-11 | Escape in the calendar.                                        | Closes without changing the value; focus returns to the calendar button.                                                                                                                      |
| DP-12 | The Umm al-Qura field in `ar-SA`.                              | The segments and the calendar read the Hijri month name and year (1448), not the Gregorian ones. Record whether the voice pronounces the Hijri month names correctly.                         |
| DP-13 | The Umm al-Qura field in `en`.                                 | The same Hijri date, with English month names. The year is 1448 in both locales.                                                                                                              |
| DP-14 | Hijri day 30 in a 29 day month (known limit, ADR 0010).        | In the Hijri field, put the day on 29 and press Arrow Up. Record what is heard. The value must not change to a day that does not exist, and the screen reader should not claim it did.        |
| DP-15 | States story: the invalid field.                               | The error text is read with the group as its description, and the group is announced as invalid.                                                                                              |
| DP-16 | States story: the disabled and the read-only fields.           | Disabled is read as unavailable. Read-only reads its value and says read only, and the segments cannot be changed.                                                                            |
| DP-17 | States story: the required field with a minimum and a maximum. | Announced as required. A day outside 2026-12-01 to 2026-12-31 is read as unavailable in the calendar and cannot be chosen.                                                                    |
| DP-18 | Controlled story.                                              | After choosing a day, the value shown below the field (an ISO string) changes. That text is not announced and does not need to be. Record whether the field itself is read with the new date. |
| DP-19 | Numerals in `ar-SA`.                                           | Record whether the field shows Arabic-Indic or Western digits and whether the voice reads them correctly. Owner decision D5 on numerals is still open, so this is a finding, not a defect.    |

## 3. Table

Stories: `components-table--variants`, `components-table--sorting`, `components-table--selection`.

| ID    | Check                                                                                     | Expected                                                                                                                                                                           |
| ----- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TB-1  | Browse to the first table.                                                                | Announced as a table with its caption as the name, the number of rows and the number of columns.                                                                                   |
| TB-2  | Move cell by cell with the table keys (VoiceOver table navigation, NVDA Ctrl+Alt+arrows). | Each cell reads its column header and, for the first column, its row header. Record whether the row header (the request number) is read for each cell in the row.                  |
| TB-3  | The scroll region around the table.                                                       | Reached by Tab with a name ("Open requests, scrollable"). Record whether the role and name are read.                                                                               |
| TB-4  | Variants story: striped, contained and compact.                                           | Same reading as the plain table. Row colors and borders carry no information.                                                                                                      |
| TB-5  | Sorting story: browse to the Date header (sorted ascending).                              | Read as a column header with "sorted ascending" (or the localized equivalent) and as a button.                                                                                     |
| TB-6  | Press the Amount header with Enter or Space.                                              | The sort state of Amount becomes ascending and the Date header loses it. Record whether the screen reader announces the change without you moving. Silence is expected, see below. |
| TB-7  | Press Amount again.                                                                       | Descending. Move to the header and read it again to confirm.                                                                                                                       |
| TB-8  | The sort arrows.                                                                          | Not read. The state comes only from the header's sort attribute.                                                                                                                   |
| TB-9  | The link version of sorting (second table in the Sorting story).                          | The headers are links with the same sort state. The sorted column reads its state. Activating a link navigates, which the story does not follow; only the reading is checked.      |
| TB-10 | Selection story: the select-all checkbox.                                                 | Named "Select all requests" and read as a mixed (partly checked) checkbox, because one row starts selected.                                                                        |
| TB-11 | The row checkboxes.                                                                       | Each is named "Select request R-1042" (or the Arabic equivalent) and reads checked or not checked. The checkbox sits in the first cell of its row.                                 |
| TB-12 | Check and uncheck rows.                                                                   | The status text under the table ("2 of 4 requests selected") is announced politely without moving focus. Record whether it is spoken, and how long after.                          |
| TB-13 | Check all, then uncheck all.                                                              | Select all becomes checked, then unchecked, and the status announces "4 of 4" then "0 of 4".                                                                                       |
| TB-14 | Selected row styling.                                                                     | A selected row is not announced as selected by the row itself (it has no selected state by design, ADR 0012). Only the checkbox says so. Record whether that is enough to follow.  |
| TB-15 | Text in `ar-SA`: dates and amounts.                                                       | Dates and amounts, which are Latin digits in a right-to-left row, are read in order and not reversed. Record anything read backwards.                                              |

Known by design (ADR 0012): the table is a native table, not a grid, so there is no cell by cell arrow key navigation inside the page; screen reader table keys do the cell navigation instead. Sorting changes the rows without an automatic announcement; if TB-6 and TB-7 are silent, record that. It is a finding for the consumer guidance (announce sort changes through `TableStatus`), not a defect in the component.

## 4. Phones

Run once on a real device each, in Arabic and English, with the production-like static build served on your network:

- Android with TalkBack and Chrome.
- iPhone with VoiceOver and Safari.

Check on the Date Picker: the segments are focusable and a swipe up or down changes the value; the calendar button opens the dialog; a day is chosen with a double tap and the dialog closes. Check on the Table: the scroll region can be scrolled with a two finger swipe, the sort headers work with a double tap, and the checkboxes read their names.

Record Pass or a description for each of these items, per device, in the report.

## 5. Results template

Copy this into `docs/reports/screen-reader-pass-e-YYYY-MM-DD.md`.

```markdown
# Screen reader pass E results (YYYY-MM-DD)

Tester:
Commit tested:

| Run | OS and version | Screen reader and version | Browser and version | Arabic voice | English voice |
| --- | -------------- | ------------------------- | ------------------- | ------------ | ------------- |
| 1   |                |                           |                     |              |               |
| 2   |                |                           |                     |              |               |
| 3   | Phone: Android |                           |                     |              |               |
| 4   | Phone: iOS     |                           |                     |              |               |

## Results

Only list checks that are not a Pass in every run and locale. Everything not listed passed.

| ID  | Run | Locale | Result | What was heard or what happened |
| --- | --- | ------ | ------ | ------------------------------- |
|     |     |        |        |                                 |

## Not tested

| ID  | Reason |
| --- | ------ |

## Notes
```
