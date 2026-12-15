import { NextResponse } from "next/server";
import {
  DAILY_TIME_SLOTS,
  isSlotInPastForToday,
} from "@/app/lib/booking-slots";
import {
  getBookedSlotsForDate,
  isGoogleSheetsConfigured,
} from "@/app/lib/google-sheets";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? "";
  const tech = searchParams.get("tech") ?? "";

  if (!DATE_PATTERN.test(date) || !tech) {
    return NextResponse.json(
      { error: "Missing or invalid date/tech parameters." },
      { status: 400 },
    );
  }

  try {
    const bookedTimes = await getBookedSlotsForDate(date, tech);
    const bookedSet = new Set(bookedTimes);

    const slots = DAILY_TIME_SLOTS.map((slot) => ({
      value: slot.value,
      label: slot.label,
      available:
        !bookedSet.has(slot.value) && !isSlotInPastForToday(date, slot.value),
    }));

    return NextResponse.json({
      date,
      technicianId: tech,
      sheetsConfigured: isGoogleSheetsConfigured(),
      slots,
    });
  } catch (err) {
    console.error("Availability check error:", err);
    return NextResponse.json(
      { error: "Unable to check availability right now." },
      { status: 500 },
    );
  }
}
