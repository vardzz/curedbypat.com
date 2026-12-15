export const STUDIO_TIMEZONE = "Asia/Manila";

export const DAILY_TIME_SLOTS = [
  { value: "10:00", label: "10:00 AM" },
  { value: "11:30", label: "11:30 AM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "14:30", label: "2:30 PM" },
  { value: "16:00", label: "4:00 PM" },
  { value: "17:30", label: "5:30 PM" },
] as const;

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
