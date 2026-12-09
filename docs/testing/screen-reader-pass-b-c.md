# Screen reader passes B and C: overlays and navigation

Pass B covers Phase 3 Wave 1 (Tooltip, Modal, Dropdown Menu). Pass C covers Wave 2 (Pagination, Skip Link, Footer, Tabs, Table of Contents, Navigation Header, Second Navigation Header, Navigation Drawer, Slideout Menu and the page shell). They are one document because both waves are built and the setup is the same. Run B first, then C.

Automated axe tests already pass on every story. This pass checks what axe cannot: what a screen reader user hears, in what order, and whether each control can be operated.

Mashrabiya UI is an unofficial library, not affiliated with or endorsed by DGA.

Expect about a day for one person who already uses both screen readers.

## 1. Set up

Use the setup, story URL format, keys table and result vocabulary from [screen-reader-pass-a.md](screen-reader-pass-a.md), sections 1 and 2. Same runs: VoiceOver with Safari, NVDA with Firefox, and NVDA with Chrome if time allows. Same rule: open each story alone through `iframe.html`, in `ar-SA` and in `en`.

Two additions for these passes:

- Several checks need a narrow window. For "narrow", make the browser window about 800 pixels wide, or zoom to 200 percent on a laptop screen. The header collapses below 960 CSS pixels.
- Overlays (Modal, Drawer, Slideout) are opened from a button. After closing one, note where the screen reader says focus is.

Put results in `docs/reports/screen-reader-pass-b-c-YYYY-MM-DD.md` using the template in section 5. Matrix rows are updated from that report.

## 2. Checks for every story

Run G1 to G5 from Pass A on each story. For overlays also run:

| ID  | Check                                           | Expected                                                                                                        |
| --- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| O1  | Open the overlay from its trigger with the key. | The screen reader announces a dialog, with a name, and focus is inside it.                                      |
| O2  | Try to reach the page behind it (arrows, Tab).  | You cannot: the page behind is not reachable while the overlay is open.                                         |
| O3  | Close it with Escape.                           | It closes and focus returns to the trigger, whose name is read. If you do not hear it, record where focus went. |

## 3. Pass B: overlays

### Tooltip

Story: `components-tooltip--placements`.

| ID   | Check                                         | Expected                                                                                 |
| ---- | --------------------------------------------- | ---------------------------------------------------------------------------------------- |
| TT-1 | Tab to a trigger.                             | The name is read, then the tooltip text as its description.                              |
| TT-2 | Press Escape while the tooltip is showing.    | The tooltip hides, focus stays on the trigger, and the page does not lose its place.     |
| TT-3 | Browse the page without focusing the trigger. | The tooltip text is not read as separate content; it is only a description of its owner. |

### Modal

Stories: `components-modal--confirmation` (alert dialog), `components-modal--centered`.

| ID   | Check                                          | Expected                                                                                                          |
| ---- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| MD-1 | Open Confirmation.                             | Announced as an alert dialog with the title as its name. Record whether the body text is also read automatically. |
| MD-2 | Open Centered.                                 | Announced as a dialog with the title as its name.                                                                 |
| MD-3 | Move through the content.                      | Title, body, then the buttons in order. The decorative icon is not read.                                          |
| MD-4 | The close button.                              | Named "Close" (Arabic equivalent in `ar-SA`); the X glyph is not read.                                            |
| MD-5 | Tab and Shift+Tab repeatedly.                  | Focus cycles inside the dialog and never reaches the page behind it.                                              |
| MD-6 | Escape, then activate a button that closes it. | Both close it; focus returns to the trigger each time.                                                            |
| MD-7 | The modal while the page is scrolled down.     | The page does not scroll behind it, and the screen reader does not announce page content from behind.             |

### Dropdown Menu

Stories: `components-dropdownmenu--sections`, `components-dropdownmenu--selection`.

| ID   | Check                                               | Expected                                                                                              |
| ---- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| DM-1 | Focus the trigger.                                  | Announced as a button with a menu (menu button or pop-up button) and collapsed.                       |
| DM-2 | Open it with Enter, Space or Down Arrow.            | A menu is announced and focus is on the first item.                                                   |
| DM-3 | Arrow through items.                                | Each item is read with its label. The trailing text (a shortcut or a count) is read as a description. |
| DM-4 | Sections story: move across a section boundary.     | The section label is announced as a group name, or heard when entering the group. Record which.       |
| DM-5 | Type the first letter of an item.                   | Focus jumps to the matching item.                                                                     |
| DM-6 | The disabled item.                                  | Read as unavailable or dimmed; activating it does nothing.                                            |
| DM-7 | Selection story: choose items.                      | Checked or selected state is announced for each item, and a single-select choice closes the menu.     |
| DM-8 | Escape.                                             | The menu closes and focus returns to the trigger.                                                     |
| DM-9 | With NVDA, open and choose without switching modes. | Works from browse mode. If NVDA needs Insert+Space first, record Partial.                             |

## 4. Pass C: navigation and shell

### Pagination

Stories: `components-pagination--sizes`, `components-pagination--client-state`.

| ID   | Check                               | Expected                                                                                                                            |
| ---- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| PG-1 | Reach the pagination.               | A navigation landmark named "Results pages" (Arabic equivalent), containing a list.                                                 |
| PG-2 | Each page link.                     | Named "Page N" with the visible number (Arabic-Indic digits in `ar-SA` if the story uses them). The current page is "current page". |
| PG-3 | Previous on page 1.                 | Read as unavailable or dimmed; Tab skips it.                                                                                        |
| PG-4 | The collapsed "…" between pages.    | Not read.                                                                                                                           |
| PG-5 | ClientState: activate another page. | The page number changes. Record whether the screen reader announces the new current page, and where focus is afterwards.            |

### Skip Link

Story: `components-skiplink--default`.

| ID   | Check                         | Expected                                                                                    |
| ---- | ----------------------------- | ------------------------------------------------------------------------------------------- |
| SK-1 | Press Tab once on a new load. | The skip link is the first stop and is read as a link with its text.                        |
| SK-2 | Activate it.                  | Focus and the reading position move to the main content; the next read is the main heading. |

### Footer

Stories: `components-footer--default`, `components-footer--dark-green`.

| ID   | Check                                  | Expected                                                                                             |
| ---- | -------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| FT-1 | List landmarks (VO rotor, NVDA D).     | One footer landmark (content information) and one navigation named "Site links" (Arabic equivalent). |
| FT-2 | Headings list.                         | Each group title is a heading; links under it are in a list.                                         |
| FT-3 | The icon buttons in the inline groups. | Named by their labels; the glyph is not read.                                                        |
| FT-4 | Dark green tone.                       | Reads the same as the default tone.                                                                  |

### Tabs

Stories: `components-tabs--sizes`, `components-tabs--vertical`.

| ID   | Check                                   | Expected                                                                                                               |
| ---- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| TB-1 | Reach the tab list.                     | A tab list with a name; the selected tab reads as "tab, selected, 1 of N".                                             |
| TB-2 | Arrow keys.                             | Focus and selection move between tabs and the panel content changes. In `ar-SA`, Right Arrow goes to the previous tab. |
| TB-3 | Tab from the tab list.                  | Focus goes into the active panel, not to the next tab.                                                                 |
| TB-4 | The panel.                              | Announced as a tab panel named by its tab.                                                                             |
| TB-5 | Vertical story: Up and Down arrows.     | Move between tabs.                                                                                                     |
| TB-6 | Icons in tabs, if the story shows them. | Not read.                                                                                                              |

### Table of Contents

Stories: `components-tableofcontents--static`, `components-tableofcontents--follows-scroll`.

| ID   | Check                           | Expected                                                                                                                                                  |
| ---- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TC-1 | Reach the contents.             | A navigation named "On this page" (Arabic equivalent), with nested lists; nesting depth is announced.                                                     |
| TC-2 | Static: the current item.       | Announced as the current location.                                                                                                                        |
| TC-3 | Activate a link.                | The reading position and focus move to the matching heading.                                                                                              |
| TC-4 | FollowsScroll: scroll the page. | The current link changes. It must not be announced on every change (there is no live region by design); record if you hear it. Re-read the list to check. |

### Navigation Header and Second Navigation Header

Stories: `components-navigationheader--default`, `components-navigationheader--full-width`, `components-secondnavigationheader--gray`, `components-secondnavigationheader--primary`.

| ID   | Check                                  | Expected                                                                      |
| ---- | -------------------------------------- | ----------------------------------------------------------------------------- |
| NH-1 | List landmarks on the header story.    | A banner and a navigation named "Main" (Arabic equivalent).                   |
| NH-2 | The current link.                      | Announced as current page.                                                    |
| NH-3 | Narrow window: reach the menu button.  | A button named "Menu", collapsed. The links are not reachable and not read.   |
| NH-4 | Activate it.                           | Now expanded; the links are reachable.                                        |
| NH-5 | Focus a link, then press Escape.       | The menu collapses and focus returns to the menu button.                      |
| NH-6 | Wide window again.                     | The menu button is gone and the links are reachable.                          |
| SN-1 | Second header: list landmarks.         | One navigation named "Secondary" (Arabic equivalent). No second banner.       |
| SN-2 | Links with icons, and the end buttons. | Icons are not read; icon buttons are named. Same on the primary (green) tone. |

### Navigation Drawer

Stories: `components-navigationdrawer--white`, `components-navigationdrawer--green`, `components-navigationdrawer--in-modal`.

| ID   | Check                                      | Expected                                                                                                                                               |
| ---- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ND-1 | Docked story: reach the panel.             | A navigation named "Site" (Arabic equivalent) with a list.                                                                                             |
| ND-2 | The parent row ("Services").               | Announced as expandable or a disclosure, with expanded or collapsed. Enter or Space toggles it and the state is re-announced.                          |
| ND-3 | The current item.                          | Announced as current page.                                                                                                                             |
| ND-4 | The disabled item.                         | Read as dimmed or unavailable and not as a link; Tab skips it.                                                                                         |
| ND-5 | The divider.                               | Not read.                                                                                                                                              |
| ND-6 | InModal: open, move, close (run O1 to O3). | Dialog named "Site menu" (Arabic equivalent), a navigation inside it, a close button named "Close menu". It opens on the start side: right in `ar-SA`. |
| ND-7 | Green tone.                                | Reads the same as white.                                                                                                                               |

### Slideout Menu

Stories: `components-slideoutmenu--white`, `components-slideoutmenu--gray`.

| ID   | Check                         | Expected                                                                                                                               |
| ---- | ----------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| SO-1 | Open it (run O1 to O3).       | Dialog named by its title. The description line is not linked to the dialog by design; record whether you hear it when moving through. |
| SO-2 | The actions row.              | Two buttons ("Cancel", "Apply" or the Arabic equivalents) reached before the groups.                                                   |
| SO-3 | The groups.                   | Each is a group named by its label (for example "Sort"). Rows are buttons, except the "Go to" row, which is a link.                    |
| SO-4 | The disabled row.             | Read as unavailable or dimmed.                                                                                                         |
| SO-5 | Activate "Cancel" or "Apply". | The panel closes and focus returns to the trigger.                                                                                     |
| SO-6 | Rows are not a menu.          | Arrow keys do not move between rows (this is by design, ADR 0009); Tab does. Record if the screen reader announces a menu role.        |

### Page shell

Story: `patterns-page-shell--page`.

| ID   | Check                                       | Expected                                                                                                                                                                      |
| ---- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PS-1 | List all landmarks, in order.               | One banner, then navigations "Main" and "Secondary", then main (containing "On this page" and "Results pages"), then one footer with "Site links". No two have the same name. |
| PS-2 | List headings.                              | One level 1 heading, then section headings in order, then the footer group headings.                                                                                          |
| PS-3 | Skip link, then the first heading after it. | The skip link is the first stop; after it, reading starts inside main.                                                                                                        |
| PS-4 | Narrow window.                              | The "Main" landmark disappears from the list until the menu button is expanded; everything else remains.                                                                      |

## 5. Phones

Run once on a real device each, in Arabic and English, with the production-like static build served on your network (or the Windows and macOS machines' address, if the phone can reach it):

- Android with TalkBack and Chrome.
- iPhone with VoiceOver and Safari.

Check on the shell story, by swiping: the skip link is first; the header menu button opens and closes the links; the drawer and the slideout open as dialogs, cannot be swiped out of, and close with the close button (and with the two-finger scrub gesture on iOS or the Back gesture on Android); tabs change with a double tap; pagination reads the current page.

Record Pass or a description for each of these six items, per device, in the report.

## 6. Results template

Copy this into `docs/reports/screen-reader-pass-b-c-YYYY-MM-DD.md`.

```markdown
# Screen reader passes B and C results (YYYY-MM-DD)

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

Arabic pronunciation problems, mixed Arabic and Latin text, anything the checks did not ask about.
```
