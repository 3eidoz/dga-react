# ADR 0010: Dates are Gregorian ISO strings, with Hijri as a display calendar

Status: accepted by the owner on 2026-12-09.
**Context:** Arabic first, Saudi audience. Date Picker (FRM-008) must work in Arabic and English, in RTL and LTR, and with the Hijri (Umm al-Qura) calendar. No DGA requirement for Hijri was found, so nothing here claims conformance.
**Decision:**

1. The date picker is built on React Aria `DatePicker` with `@internationalized/date`, which is already in the dependency tree through React Aria Components.
2. The value in and out of the component is a Gregorian ISO 8601 date string (`YYYY-MM-DD`), or an empty value. Consumers never import `@internationalized/date`. The library is an implementation detail and can be replaced.
3. Hijri (Umm al-Qura) is a display and entry calendar chosen with an explicit `calendar` prop (`"gregory"` or `"islamic-umalqura"`). The stored value stays the Gregorian equivalent. The component never infers the calendar from the locale (see below).
4. Date-only values carry no time zone. "Today" uses the user's local zone. A `timeZone` prop is not built; it comes with Time Picker (COM-004), when zoned values are needed.
5. Numerals (Arabic-Indic or Western) follow the locale string the provider passes. The owner has not set a default, so the component adds none.

**Verified on 2026-12-09 in `@internationalized/date` 3.12.4 (spike, not assumed):**

- The Umm al-Qura table covers Hijri years 1300 to 1600, which is Gregorian 1882 to 2174. Conversion round-trips (2026-12-09 is 1448-06-29 and converts back). Outside the table the library did not throw for the years tried (Gregorian 1800 to 2400), so those dates come from an approximation, not the official calendar. The component documents the supported range and does not promise Umm al-Qura accuracy outside it.
- In a Hijri month with 29 days (1448-06 is one), the day segment of the field still accepts 30 (its range is the longest month of the calendar). Pressing Arrow Up on day 29 shows 30 and `onChange` is not called, because 1448-06-30 does not exist. This is React Aria behaviour, not something this component adds; the calendar grid does not offer the day. It is a known limitation of typing into the field and is covered in the story notes.
- In Node with this ICU build, `ar-SA` formats dates in the Gregorian calendar with Arabic-Indic digits. Browsers may default `ar-SA` to Umm al-Qura. A calendar chosen by locale could therefore differ between server and browser and break hydration, which is why decision 3 requires an explicit prop.

**Tradeoffs:** a Hijri to Gregorian conversion on every change; about 51 kB over DropdownInput (measured earlier in the Wave 0 spike); the string API needs conversion code and `@internationalized/date` as a direct dependency of `@mashrabiya-ui/components`. Time Picker (COM-004) will need zoned values and reopens the time zone question. Today's date and `Intl` output can differ between server and client, so the Next.js smoke test must render a date picker on the server.
**Consequences:** moderate to reverse before 1.0 (the value format is API) and expensive after. The string format keeps the component usable in server components, forms and JSON with no date library on the consumer side. Do not claim DGA conformance on Hijri until a requirement is found.
