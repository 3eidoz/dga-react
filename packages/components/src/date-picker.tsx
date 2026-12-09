"use client";

import { parseDate, type DateValue } from "@internationalized/date";
import { forwardRef, type ReactNode, type Ref } from "react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DatePicker as AriaDatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  I18nProvider,
  Popover,
  useLocale,
  type DatePickerProps as AriaDatePickerProps,
} from "react-aria-components";
import { cx } from "./cx.js";
import { appearanceAttribute, FieldLabel, FieldMessages, type FieldAppearance } from "./field-parts.js";
import { useOverlayContainer } from "./provider.js";

/** The calendar the field and the grid display. The stored value is always Gregorian (ADR 0010). */
export type DatePickerCalendar = "gregory" | "islamic-umalqura";

export interface DatePickerProps extends Omit<
  AriaDatePickerProps<DateValue>,
  | "children"
  | "className"
  | "style"
  | "render"
  | "value"
  | "defaultValue"
  | "onChange"
  | "minValue"
  | "maxValue"
  | "placeholderValue"
  | "granularity"
  | "hourCycle"
  | "shouldForceLeadingZeros"
  | "isDateUnavailable"
  | "defaultOpen"
  | "isOpen"
  | "onOpenChange"
> {
  label: ReactNode;
  description?: ReactNode;
  /** Shown when the field is invalid. Supply it in the page language. */
  errorMessage?: ReactNode;
  /** A Gregorian date as `YYYY-MM-DD`, or `null` for empty. Leave it out for an uncontrolled field. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with a Gregorian `YYYY-MM-DD` string, or `null` when the field is cleared. */
  onChange?: (value: string | null) => void;
  /** Earliest and latest selectable date, as Gregorian `YYYY-MM-DD`. */
  minValue?: string;
  maxValue?: string;
  /**
   * Calendar shown in the field and the grid. Set it explicitly: the component does not infer it from the
   * locale, because the server and the browser can disagree about the default for `ar-SA` (ADR 0010).
   * The Umm al-Qura table covers Hijri years 1300 to 1600 (Gregorian 1882 to 2174).
   */
  calendar?: DatePickerCalendar;
  /** Accessible name of the button that opens the calendar. Supply it in the page language. */
  calendarButtonLabel: string;
  size?: "lg" | "md";
  appearance?: FieldAppearance;
  className?: string;
}

function toDateValue(iso: string | null | undefined): DateValue | null | undefined {
  if (iso == null) return iso;
  try {
    return parseDate(iso);
  } catch {
    // A malformed string is treated as empty rather than throwing in render.
    return null;
  }
}

/**
 * A date field with a calendar popover. The value in and out is a Gregorian ISO string, so consumers never
 * handle a date library type (ADR 0010). Hijri (Umm al-Qura) is a display calendar selected with `calendar`.
 * Range selection, the Figma year dropdown and the quick options column are not built yet.
 */
export const DatePicker = forwardRef(function DatePicker(
  {
    label,
    description,
    errorMessage,
    value,
    defaultValue,
    onChange,
    minValue,
    maxValue,
    calendar = "gregory",
    calendarButtonLabel,
    size = "lg",
    appearance = "outline",
    className,
    validationBehavior = "aria",
    ...props
  }: DatePickerProps,
  ref: Ref<HTMLButtonElement>,
) {
  const overlayContainer = useOverlayContainer();
  const { locale } = useLocale();
  // The calendar comes from a Unicode extension on the locale, so React Aria renders the field and the grid in it.
  // Other extensions (numerals, for example `-u-nu-latn`) are kept; only an existing calendar is replaced.
  const withoutCalendar = locale.replace(/-ca(?:-[a-z0-9]{3,8})+/gi, "");
  const calendarLocale = `${withoutCalendar}${withoutCalendar.includes("-u-") ? "" : "-u"}-ca-${calendar}`;
  return (
    <I18nProvider locale={calendarLocale}>
      <AriaDatePicker
        {...props}
        granularity="day"
        validationBehavior={validationBehavior}
        value={toDateValue(value)}
        defaultValue={toDateValue(defaultValue)}
        minValue={toDateValue(minValue) ?? undefined}
        maxValue={toDateValue(maxValue) ?? undefined}
        onChange={onChange ? (next) => onChange(next == null ? null : next.toString()) : undefined}
        className={cx("msh-field", "msh-datepicker", className)}
        data-size={size}
        data-appearance={appearanceAttribute(appearance)}
      >
        <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel>
        <Group className="msh-field__control msh-datepicker__group">
          <DateInput className="msh-datepicker__input">
            {(segment) => <DateSegment segment={segment} className="msh-datepicker__segment" />}
          </DateInput>
          <Button ref={ref} className="msh-datepicker__trigger" aria-label={calendarButtonLabel}>
            <span className="msh-datepicker__icon" aria-hidden="true" />
          </Button>
        </Group>
        <FieldMessages description={description} errorMessage={errorMessage} />
        <Popover className="msh-popover msh-datepicker__popover" UNSTABLE_portalContainer={overlayContainer}>
          <Dialog className="msh-datepicker__dialog">
            <Calendar className="msh-calendar">
              <header className="msh-calendar__header">
                <Button slot="previous" className="msh-calendar__nav">
                  <span className="msh-calendar__chevron" data-direction="previous" aria-hidden="true" />
                </Button>
                <Heading className="msh-calendar__title" />
                <Button slot="next" className="msh-calendar__nav">
                  <span className="msh-calendar__chevron" data-direction="next" aria-hidden="true" />
                </Button>
              </header>
              <CalendarGrid className="msh-calendar__grid">
                <CalendarGridHeader>
                  {(day) => <CalendarHeaderCell className="msh-calendar__weekday">{day}</CalendarHeaderCell>}
                </CalendarGridHeader>
                <CalendarGridBody>
                  {(date) => <CalendarCell date={date} className="msh-calendar__cell" />}
                </CalendarGridBody>
              </CalendarGrid>
            </Calendar>
          </Dialog>
        </Popover>
      </AriaDatePicker>
    </I18nProvider>
  );
});
