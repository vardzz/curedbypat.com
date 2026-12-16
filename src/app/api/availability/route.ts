import { NextResponse } from "next/server";
import {
  getTimeSlotsForTechnician,
  isSlotInPastForToday,
} from "@/app/lib/booking-slots";
import {
  getAvailabilityData,
  isGoogleSheetsConfigured,
} from "@/app/lib/google-sheets";
import { checkRateLimit, getClientIp } from "@/app/lib/rate-limit";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_PATTERN = /^\d{4}-\d{2}$/;

export async function GET(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`avail:${clientIp}`, 60, 60_000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many availability requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";
  const tech = searchParams.get("tech") ?? "";
  const rawMonth = searchParams.get("month") ?? "";
  const month = MONTH_PATTERN.test(rawMonth) ? rawMonth : undefined;

  if (!DATE_PATTERN.test(date) || !tech) {
    return NextResponse.json(
      { error: "Missing or invalid date/tech parameters." },
      { status: 400 },
    );
  }

  try {
    const { bookedTimes, allClosed, closedTimes, closedDates } =
      await getAvailabilityData(date, tech, month);
    const bookedSet = new Set(bookedTimes);
    const closedSet = new Set(closedTimes);

    const techSlots = getTimeSlotsForTechnician(tech);
    const slots = techSlots.map((slot) => ({
      value: slot.value,
      label: slot.label,
      available:
        !allClosed &&
        !closedSet.has(slot.value) &&
        !bookedSet.has(slot.value) &&
        !isSlotInPastForToday(date, slot.value),
    }));

    return NextResponse.json({
      date,
      technicianId: tech,
      sheetsConfigured: isGoogleSheetsConfigured(),
      slots,
      closedDates,
    });
  } catch (err) {
    console.error("Availability check error:", err);
    return NextResponse.json(
      { error: "Unable to check availability right now." },
      { status: 500 },
    );
  }
}
