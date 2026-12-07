# Screen reader pass A: Phase 2 components

This is the manual check that Phase 3 decision D3 requires before Wave 1 starts. It covers the 12 components built in Phase 2, in Arabic and English, with VoiceOver and NVDA. Automated axe tests already pass on every story; this pass checks what axe cannot: what a screen reader user actually hears, in what order, and whether they can operate each control.

Mashrabiya UI is an unofficial library, not affiliated with or endorsed by DGA.

Expect half a day to a day for one person who already uses both screen readers.

## 1. Set up

### Screen readers and browsers

| Run | Platform                | Screen reader  | Browser |
| --- | ----------------------- | -------------- | ------- |
| 1   | macOS                   | VoiceOver      | Safari  |
| 2   | Windows 10 or 11        | NVDA (current) | Firefox |
| 3   | Windows, if time allows | NVDA           | Chrome  |

TalkBack and iOS VoiceOver are not part of pass A; the Phase 3 plan schedules them for the end of Waves 2 and 4.

For Arabic you need an Arabic voice. On macOS, add one under System Settings, Accessibility, VoiceOver, VoiceOver Utility, Speech. NVDA ships with eSpeak NG, which speaks Arabic; a Windows Arabic language pack gives OneCore Arabic voices if you prefer them. Turn on automatic language switching in both, because the stories set `lang` on the page.

Write down before you start: operating system version, screen reader version, browser version, and the voice used for each language.

### Running the stories

On the machine that has the repository:

```sh
pnpm install
pnpm build
pnpm --filter @mashrabiya-ui/storybook build
node scripts/serve.mjs storybook-static
```

The last command serves the built stories at `http://127.0.0.1:6107`. It only listens on the local machine. For the Windows runs, either clone the repository on the Windows machine and run the same commands there (Node 22 and pnpm needed), or copy the `storybook-static` folder and `scripts/serve.mjs` across and run `node serve.mjs storybook-static`. Opening `iframe.html` straight from disk does not work.

Open each story on its own, outside the Storybook interface, so the screen reader only meets the component:

```text
http://127.0.0.1:6107/iframe.html?id=STORY_ID&viewMode=story&globals=locale:ar-SA
http://127.0.0.1:6107/iframe.html?id=STORY_ID&viewMode=story&globals=locale:en
```

`ar-SA` renders right to left in Arabic; `en` renders left to right in English. Run every story in both.

### Keys used below

| Action                        | VoiceOver (VO is Control+Option)    | NVDA                      |
| ----------------------------- | ----------------------------------- | ------------------------- |
| Read next and previous        | VO+Right, VO+Left                   | Down, Up (browse mode)    |
| Move focus                    | Tab, Shift+Tab                      | Tab, Shift+Tab            |
| Activate                      | VO+Space                            | Enter or Space            |
| List headings, links, fields  | VO+U (rotor)                        | Insert+F7 (elements list) |
| Next heading, landmark, field | rotor, or VO+Command+H for headings | H, D, F                   |
| Switch browse and focus mode  | not needed                          | Insert+Space              |

## 2. How to record results

For each check write one of: Pass, Fail, Partial, Not tested. For anything other than Pass, write down what you heard, word for word if you can, and which locale and run it was.

Expected results describe what must be conveyed (name, role, state, description, error), not exact wording. Each screen reader phrases things differently; "button, Send" and "Send, button" are both a pass.

Put the results in `docs/reports/screen-reader-pass-a-YYYY-MM-DD.md` using the template in section 6. The matrix rows are then updated from that report, not from memory.

## 3. Checks for every story

Run these on each story before the component checks.

| ID  | Check                                                                        | Expected                                                                                                      |
| --- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| G1  | Read the whole story from the top with the reading command.                  | Arabic text is read with the Arabic voice in `ar-SA`, English with the English voice in `en`.                 |
| G2  | Compare reading order with what you see.                                     | Order follows the visual order: right to left in Arabic, left to right in English.                            |
| G3  | Listen for decorative content.                                               | Icons, separators, spinners and the "…" glyph are not read as text or as unlabelled images.                   |
| G4  | Tab through every control and back with Shift+Tab.                           | Every interactive control is reached once, in visual order; disabled controls are skipped unless noted below. |
| G5  | Watch the focus indicator while tabbing (sighted tester or a second person). | Focus is always visible.                                                                                      |

## 4. Component checks

Story IDs go in the URL in section 1.

### Button

Stories: `components-button--variants`, `components-button--pending-on-press`, `components-button--new-styles`, `components-button--icons-and-sizes`, `components-button--destructive`, `components-button--on-color`.

| ID    | Check                                               | Expected                                                                                                                                                                                                                         |
| ----- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BTN-1 | Each button in Variants.                            | Announced as a button with its visible text.                                                                                                                                                                                     |
| BTN-2 | The disabled button in Variants.                    | Read as unavailable or dimmed in browse mode; Tab skips it.                                                                                                                                                                      |
| BTN-3 | The last button in Variants (shown with a spinner). | Reachable with Tab, announced as a button with its visible name and as unavailable or dimmed. Activating it does nothing.                                                                                                        |
| BTN-4 | The second row in NewStyles (selected buttons).     | Announced as toggle buttons and as pressed (VoiceOver may say "selected"). The first row: not pressed, or no toggle state.                                                                                                       |
| BTN-5 | Icon-only buttons in IconsAndSizes.                 | Announced with the name "Details" (Arabic equivalent in `ar-SA`); the plus glyph is not read. The third one is pressed.                                                                                                          |
| BTN-6 | Destructive story.                                  | Names are read as written. Destructive styling is visual only; the name must carry the meaning. Record whether each name does.                                                                                                   |
| BTN-7 | PendingOnPress: focus the button and activate it.   | "Submitting your request" (Arabic equivalent in `ar-SA`) is announced without moving focus, and the button reads as unavailable or dimmed. Activating it again in the next four seconds does nothing; then it returns to normal. |

### Text Input

Stories: `components-textinput--states`, `components-textinput--appearances`, `components-textinput--addons`.

| ID    | Check                                                 | Expected                                                                                                                                                                                                                                        |
| ----- | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TXT-1 | First field in States.                                | Label, "required", the help text as a description, and the field type (edit text).                                                                                                                                                              |
| TXT-2 | Second field in States (invalid, value 10234).        | Label, "invalid" or "invalid entry", the error message, and the value.                                                                                                                                                                          |
| TXT-3 | Type digits into the national ID field in `ar-SA`.    | The field is left to right inside the Arabic page; digits are echoed as typed and read back in order.                                                                                                                                           |
| TXT-4 | Disabled field.                                       | Read as unavailable or dimmed; Tab skips it.                                                                                                                                                                                                    |
| TXT-5 | Appearances story.                                    | Each filled appearance announces the same as the outline one; appearance is visual only.                                                                                                                                                        |
| TXT-6 | First field in Addons (phone with "+966" before it).  | The label, "Phone number (+966)" or the Arabic equivalent, is read with the country code. The "+966" box itself is hidden from screen readers by design, so the label is the only place it is heard. Record how "+966" is spoken in each voice. |
| TXT-7 | Second field in Addons (amount with "SAR" after it).  | The label says "Amount in Saudi riyals", so the currency is conveyed even though "SAR" is not read.                                                                                                                                             |
| TXT-8 | Third field in Addons (search with a magnifier icon). | Label read; the icon is not.                                                                                                                                                                                                                    |

### Textarea

Stories: `components-textarea--states`, `components-textarea--appearances`.

| ID   | Check                   | Expected                                                               |
| ---- | ----------------------- | ---------------------------------------------------------------------- |
| TA-1 | First field in States.  | Label, required, description, and a multi-line edit field.             |
| TA-2 | Second field (invalid). | Label, invalid, error message.                                         |
| TA-3 | Type several lines.     | Enter adds a new line and does not leave the field or submit anything. |

### Dropdown Input

Stories: `components-dropdowninput--states`, `components-dropdowninput--appearances`.

| ID   | Check                                                                             | Expected                                                                                                                 |
| ---- | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| DD-1 | Focus the first dropdown.                                                         | Announced as a pop-up button or combo box with the label, the placeholder or "no selection", required and the help text. |
| DD-2 | Open it with Space, Enter or Alt+Down.                                            | A list opens; the screen reader announces the list or the first option, and the option count if it reports one.          |
| DD-3 | Move through options with the arrow keys.                                         | Each city is read. The fourth one is announced as unavailable or skipped.                                                |
| DD-4 | Type the first letter of a city.                                                  | Focus jumps to the matching option.                                                                                      |
| DD-5 | Choose an option with Enter.                                                      | The list closes, focus returns to the button, and the new value is announced.                                            |
| DD-6 | Open, then press Escape.                                                          | The list closes without changing the value; focus returns to the button.                                                 |
| DD-7 | Second dropdown (invalid).                                                        | Invalid state and the error message are announced.                                                                       |
| DD-8 | Third dropdown (pre-selected value).                                              | The selected city is part of the announcement.                                                                           |
| DD-9 | With NVDA, check you can open and choose without switching to focus mode by hand. | Works from browse mode; if NVDA needs Insert+Space first, record Partial.                                                |

### Checkbox

Stories: `components-checkbox--states`, `components-checkbox--group`.

| ID   | Check                                             | Expected                                                                            |
| ---- | ------------------------------------------------- | ----------------------------------------------------------------------------------- |
| CB-1 | First checkbox in States.                         | Checkbox, label, not checked, required, help text.                                  |
| CB-2 | Second checkbox (invalid).                        | Invalid and the error message.                                                      |
| CB-3 | Toggle a checkbox with Space.                     | The new state is announced.                                                         |
| CB-4 | The read-only checked checkbox.                   | Checked, and read-only if the screen reader reports it; Space does not change it.   |
| CB-5 | The two disabled checkboxes.                      | Unavailable; their checked state is still read in browse mode.                      |
| CB-6 | Group story, the "all channels" checkbox at load. | Announced as mixed or partially checked, because one of three channels is selected. |
| CB-7 | Check "all channels", then uncheck one channel.   | All three become checked; after unchecking one, "all channels" returns to mixed.    |
| CB-8 | Move into the group.                              | The group label and its help text are announced when entering the group.            |

### Radio

Stories: `components-radio--states`, `components-radio--unmatched-values`, `components-radio--clearing-the-value`.

| ID   | Check                                                                                            | Expected                                                                                                                                                                                                                     |
| ---- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RD-1 | Tab into a group in States.                                                                      | The group label, then the radio with its label, its position ("1 of 3"), and its state.                                                                                                                                      |
| RD-2 | Arrow keys inside a group, in both locales.                                                      | Up and Down move and select in every group. In the horizontal group in States, Left and Right follow the visual direction: in Arabic, Left moves to the next option.                                                         |
| RD-3 | The radio with a description.                                                                    | The description is read with that radio.                                                                                                                                                                                     |
| RD-4 | Tab out of a group.                                                                              | One Tab leaves the group; the group is a single tab stop.                                                                                                                                                                    |
| RD-5 | UnmatchedValues, first group (no option selected).                                               | Tab enters on the first radio; none is checked.                                                                                                                                                                              |
| RD-6 | UnmatchedValues, second group (the selected option is disabled).                                 | In Chromium and Firefox, Tab enters the group on the enabled option. Safari skips the whole group, as it does with plain HTML radios; record what happens with VoiceOver, it is a known browser behaviour, not a new defect. |
| RD-7 | ClearingTheValue: select an option in the first group, then activate the Cancel button above it. | The selection is cleared; moving back into the group announces no checked option.                                                                                                                                            |
| RD-8 | Second group: select an option, then activate the reset button.                                  | The form reset clears the group.                                                                                                                                                                                             |

### Link

Story: `components-link--variants`.

| ID    | Check                               | Expected                                                                                  |
| ----- | ----------------------------------- | ----------------------------------------------------------------------------------------- |
| LNK-1 | The link inside the first sentence. | Read as a link in the flow of the sentence; the surrounding text is not split oddly.      |
| LNK-2 | The three standalone links.         | Each is a link with its text; the links list (rotor or Insert+F7) shows meaningful names. |

### Alert

Stories: `components-alert--tones`, `components-alert--white-and-actions`, `components-alert--dismiss`, `components-alert--live-alerts`.

| ID   | Check                                               | Expected                                                                                                                                                                                                                                                                      |
| ---- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AL-1 | Read each alert in Tones.                           | The tone word comes first ("Information", "Success", "Warning", "Error", "Note", or the Arabic words), then the title and body. These alerts are static content, so they are not announced on their own when the page loads; that is intended.                                |
| AL-2 | The alerts with actions in WhiteAndActions.         | The two buttons are read after the message and reached with Tab after it.                                                                                                                                                                                                     |
| AL-3 | The close button.                                   | A button named "Close" (Arabic equivalent in `ar-SA`).                                                                                                                                                                                                                        |
| AL-4 | Dismiss story: activate the close button.           | The alert disappears and a "Details" button replaces it. Record where focus lands and what is announced. If focus falls back to the top of the page or nothing is announced, record Fail; the component does not manage focus after dismissal and the fix would belong there. |
| AL-5 | LiveAlerts: focus "Submit request" and activate it. | The error alert is announced straight away, interrupting other speech: the tone word, the title and the body. Focus stays on the button. Activate it again: it is announced again.                                                                                            |
| AL-6 | LiveAlerts: focus "Save draft" and activate it.     | "Draft saved" with its tone word is announced once the screen reader is idle, without moving focus. Activate it again: it is announced again. If either press is silent, record Fail with the run.                                                                            |

### Tag

Stories: `components-tag--tones`, `components-tag--sizes-and-shapes`.

| ID   | Check                                                | Expected                                                                                                 |
| ---- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| TG-1 | Read the tags.                                       | Plain text; no button or link role. Tone is shown by colour and must also be in the text, as it is here. |
| TG-2 | Icon-only tags in SizesAndShapes (last two per row). | Read by their hidden labels ("Approved" and the danger word); the dot is not read.                       |
| TG-3 | Tab through the story.                               | Tags are not focusable.                                                                                  |

### Card

Stories: `components-card--effects`, `components-card--composition`, `components-card--expandable`, `components-card--selectable`.

| ID   | Check                                                    | Expected                                                                                                                               |
| ---- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| CD-1 | Effects: navigate by heading.                            | Each card title is a level 2 heading.                                                                                                  |
| CD-2 | Composition: read the first card.                        | The image is announced with its alternative text; the decorative icon is not; title, body, the two tags as text, then the two buttons. |
| CD-3 | Expandable, first card: Tab to the toggle.               | A button with the toggle name, collapsed. The title is a level 3 heading.                                                              |
| CD-4 | Activate the toggle.                                     | State changes to expanded; the revealed details are next in reading order, after the button.                                           |
| CD-5 | Second card (starts expanded) and third card (disabled). | The second reads expanded with its details; the third's toggle is unavailable and skipped by Tab.                                      |
| CD-6 | Selectable, each card.                                   | One checkbox per card, named by the card title, with the card text as its description. The second is checked, the third unavailable.   |
| CD-7 | Toggle a selectable card with Space.                     | The checkbox state changes and is announced.                                                                                           |

### Accordion

Stories: `components-accordion--sizes`, `components-accordion--variations`.

| ID   | Check                                               | Expected                                                    |
| ---- | --------------------------------------------------- | ----------------------------------------------------------- |
| AC-1 | Navigate by heading.                                | Each question is a level 2 heading containing a button.     |
| AC-2 | Each section button.                                | Announced with its expanded or collapsed state.             |
| AC-3 | Activate a collapsed section.                       | It expands; the answer follows the button in reading order. |
| AC-4 | Variations, first accordion (multiple open).        | Opening one section does not close the other.               |
| AC-5 | Variations, second accordion: the disabled section. | Read as unavailable; Tab skips it.                          |
| AC-6 | The section with the long title.                    | The whole title is read as the button name.                 |

### Breadcrumbs

Stories: `components-breadcrumbs--trails`, `components-breadcrumbs--collapsed`.

| ID   | Check                                                       | Expected                                                                                                                                        |
| ---- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| BC-1 | Landmarks list (rotor, or D in NVDA).                       | Each trail is a navigation landmark with the breadcrumb label, not an unnamed "navigation".                                                     |
| BC-2 | Read a trail.                                               | A list with its item count; links for earlier pages; the last item is announced as the current page and is not a link. Separators are not read. |
| BC-3 | Collapsed: the button between the first and the last items. | A button named with the expand label, for example "Show the full path".                                                                         |
| BC-4 | Activate it.                                                | The hidden items appear and focus moves to the first link that was hidden. The screen reader reads that link.                                   |

## 5. Not covered by this pass

Out of scope here: 200% and 400% zoom, text spacing, Windows contrast themes and touch devices. They are separate manual checks in the accessibility strategy.

## 6. Results template

Copy this into `docs/reports/screen-reader-pass-a-YYYY-MM-DD.md`.

```markdown
# Screen reader pass A results (YYYY-MM-DD)

Tester:
Commit tested:

| Run | OS and version | Screen reader and version | Browser and version | Arabic voice | English voice |
| --- | -------------- | ------------------------- | ------------------- | ------------ | ------------- |
| 1   |                |                           |                     |              |               |
| 2   |                |                           |                     |              |               |

## Results

Only list checks that are not a Pass in every run and locale. Everything not listed passed.

| ID  | Run | Locale | Result | What was heard or what happened |
| --- | --- | ------ | ------ | ------------------------------- |
|     |     |        |        |                                 |

## Not tested

| ID  | Reason |
| --- | ------ |

## Notes

Arabic pronunciation problems, mixed Arabic and Latin text, anything the checks did not ask about.
```
