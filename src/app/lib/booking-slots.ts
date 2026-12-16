export const STUDIO_TIMEZONE = "Asia/Manila";

export type TimeSlot = {
  value: string;
  label: string;
};

const PAT_ALY_TIME_SLOTS: readonly TimeSlot[] = [
  { value: "08:00", label: "8:00 AM" },
  { value: "10:30", label: "10:30 AM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "15:00", label: "3:00 PM" },
];

const AIRA_TIME_SLOTS: readonly TimeSlot[] = [
  { value: "08:00", label: "8:00 AM" },
  { value: "12:00", label: "12:00 PM" },
];

export const TECHNICIAN_TIME_SLOTS: Record<string, readonly TimeSlot[]> = {
  pat: PAT_ALY_TIME_SLOTS,
  aly: PAT_ALY_TIME_SLOTS,
  aira: AIRA_TIME_SLOTS,
};

export const ALL_TIME_SLOTS: readonly TimeSlot[] = [
  { value: "08:00", label: "8:00 AM" },
  { value: "10:30", label: "10:30 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "15:00", label: "3:00 PM" },
];

export function getTimeSlotsForTechnician(
  technicianId: string,
): readonly TimeSlot[] {
  return (
    TECHNICIAN_TIME_SLOTS[technicianId.trim().toLowerCase()] ??
    PAT_ALY_TIME_SLOTS
  );
}

export function getTimeSlotLabel(timeValue: string): string {
  return ALL_TIME_SLOTS.find((s) => s.value === timeValue)?.label ?? timeValue;
}

export function getManilaTodayString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: STUDIO_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getManilaCurrentMinutes(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: STUDIO_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());

  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return hour * 60 + minute;
}

export function isSlotInPastForToday(
  dateStr: string,
  slotHHMM: string,
): boolean {
  const today = getManilaTodayString();
  if (dateStr < today) return true;
  if (dateStr > today) return false;

  const [h, m] = slotHHMM.split(":").map(Number);
  const slotMinutes = h * 60 + m;
  // Require at least 60 minutes lead time for same-day bookings
  return slotMinutes <= getManilaCurrentMinutes() + 60;
}

export const MAX_ADVANCE_BOOKING_DAYS = 90;

export function getMaxBookingDateString(): string {
  const today = getManilaTodayString();
  const [y, m, d] = today.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + MAX_ADVANCE_BOOKING_DAYS));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isDateOutsideBookingWindow(dateStr: string): boolean {
  const today = getManilaTodayString();
  const maxDate = getMaxBookingDateString();
  return dateStr < today || dateStr > maxDate;
}
