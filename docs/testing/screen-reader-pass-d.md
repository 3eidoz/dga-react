# Screen reader pass D: status, steps and upload

Pass D covers Phase 3 Wave 3: Progress Bar, Progress Indicator (Steps), Radial Stepper and File Upload. It follows the same method as passes B and C.

Automated axe tests and a keyboard test with the real file chooser already pass. This pass checks what they cannot: what a screen reader user hears, in what order, and whether the upload can be completed without seeing the screen.

Mashrabiya UI is an unofficial library, not affiliated with or endorsed by DGA.

Expect about half a day for one person who already uses both screen readers.

## 1. Set up

Use the setup, story URL format, keys table and result vocabulary from [screen-reader-pass-a.md](screen-reader-pass-a.md), sections 1 and 2. Same runs: VoiceOver with Safari, NVDA with Firefox, and NVDA with Chrome if time allows. Open each story alone through `iframe.html`, in `ar-SA` and in `en`.

Put results in `docs/reports/screen-reader-pass-d-YYYY-MM-DD.md` using the template in section 6. Matrix rows are updated from that report.

Run G1 to G5 from Pass A on each story first.

## 2. Progress Bar

Stories: `components-progress-bar--sizes-and-tones`, `components-progress-bar--states`.

| ID   | Check                                                    | Expected                                                                                                                                   |
| ---- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| PB-1 | Browse to a bar with a value (for example 50%).          | Announced as a progress bar with its name and the value ("50 percent", or the localized text in Arabic).                                   |
| PB-2 | Browse to the indeterminate bar.                         | Announced as a progress bar with its name and no value. Record whether the screen reader says "busy" or "unknown".                         |
| PB-3 | The large bar, which prints the figure inside the fill.  | The figure is not read twice: it is hidden from the screen reader and the value comes from the bar.                                        |
| PB-4 | The error and the success bars.                          | The helper text ("The upload failed", "The upload is complete") is read with the bar, as its description. The state is in words.           |
| PB-5 | The bar with a visually hidden label.                    | The name is still read.                                                                                                                    |
| PB-6 | Does the screen reader announce a changing value itself? | Record what happens when the value changes (the demo is static; use the File Upload loading row). Do not expect an automatic announcement. |

## 3. Progress Indicator (Steps)

Stories: `components-progress-indicator--horizontal`, `components-progress-indicator--vertical`.

| ID   | Check                                    | Expected                                                                                                                                       |
| ---- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| PI-1 | Browse into the list.                    | A list with its name ("Application steps") and the item count (four items).                                                                    |
| PI-2 | Move through the items.                  | Each item reads its position ("1 of 4"), its title and its status in words ("Completed", "Current step", "Not started"), then the description. |
| PI-3 | The current step.                        | Announced as the current step. Record the exact words (current step, current item).                                                            |
| PI-4 | The numbers and the tick in the circles. | Not read: only the list position and the status text are heard.                                                                                |
| PI-5 | Tab through the page.                    | The steps take no tab stop. Nothing in the list is focusable.                                                                                  |
| PI-6 | Dots variant and vertical layout.        | Same reading as the circles variant.                                                                                                           |

## 4. Radial Stepper

Stories: `components-radial-stepper--sizes`, `components-radial-stepper--tones`.

| ID   | Check                                  | Expected                                                                                                     |
| ---- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| RS-1 | Browse to a stepper.                   | The position ("2 of 4", or the Arabic text), the title, the description and the next step are read in order. |
| RS-2 | The ring graphic.                      | Not read and not announced as an image or a group.                                                           |
| RS-3 | The 40 and 48 pixel sizes.             | The position text is still read in full, even though it is small on screen.                                  |
| RS-4 | The on-colour variant on a green fill. | Same reading as the other variants.                                                                          |

## 5. File Upload

Stories: `components-file-upload--single`, `components-file-upload--multiple`, `components-file-upload--states`.

Use real files from your computer. A PDF, a PNG and one file with an unsupported type (for example .exe or .zip) are enough. Rename one file with Arabic letters.

| ID    | Check                                         | Expected                                                                                                                                      |
| ----- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| FU-1  | Browse to the field.                          | A group with the field name, then the helper text, then the "Choose files" button. The helper is read with the button as its description.     |
| FU-2  | Tab to the button and press Enter or Space.   | The native file chooser opens. Choose the PDF and the PNG. The chooser is the operating system's, so record how your screen reader treats it. |
| FU-3  | After choosing files.                         | A polite announcement says how many files were added (for example "2 files added"). Record whether it is spoken without moving focus.         |
| FU-4  | Move through the file list.                   | Each row reads the file name, then its status in words ("Uploaded"), then the remove button named "Remove" plus the file name.                |
| FU-5  | The Arabic file name next to English text.    | The name is read as one unit and does not reorder the words around it.                                                                        |
| FU-6  | Choose the unsupported file.                  | It is not added, and the announcement says a file was rejected and why.                                                                       |
| FU-7  | Activate a remove button.                     | The row goes, "File removed" is announced, and focus lands somewhere sensible. Record where focus went. If it is lost, note it as a defect.   |
| FU-8  | Choose the same file again after removing it. | It is added again.                                                                                                                            |
| FU-9  | States story: the loading row.                | The status is read ("Uploading") and a progress bar named after the file is reachable, with its value.                                        |
| FU-10 | States story: the error row.                  | The error message is read as the row's description, in addition to the status "Failed".                                                       |
| FU-11 | The disabled field.                           | The button is read as unavailable, and nothing can be added.                                                                                  |
| FU-12 | Drag and drop.                                | Not part of this pass: it is a pointer gesture. Record only that every other check above can be done without it.                              |
| FU-13 | Single story: after one file is added.        | The "Choose a file" button is replaced by the file row. Record whether the screen reader tells you the button went away, and where focus is.  |

## 6. Phones

Run once on a real device each, in Arabic and English, with the production-like static build served on your network:

- Android with TalkBack and Chrome.
- iPhone with VoiceOver and Safari.

Check on the File Upload stories, by swiping: the button opens the phone's file picker; after choosing a file the row is reachable and the "added" announcement is heard; the remove button works with a double tap. Check the Progress Indicator reads as a list on both phones.

Record Pass or a description for each of these four items, per device, in the report.

## 7. Results template

Copy this into `docs/reports/screen-reader-pass-d-YYYY-MM-DD.md`.

```markdown
# Screen reader pass D results (YYYY-MM-DD)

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
