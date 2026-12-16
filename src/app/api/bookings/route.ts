import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { removalItems } from "@/app/content/removal";
import { services } from "@/app/content/services";
import { technicians } from "@/app/content/technicians";
import {
  getTimeSlotsForTechnician,
  isSlotInPastForToday,
} from "@/app/lib/booking-slots";
import { validateBookingDetails } from "@/app/lib/booking-validation";
import {
  appendBookingToSheet,
  getBookedSlotsForDate,
  getClosedSlotsForDate,
  isClientBlocked,
  isGoogleSheetsConfigured,
} from "@/app/lib/google-sheets";

type BookingRequestBody = {
  date?: string;
  time?: string;
  technicianId?: string;
  serviceId?: string;
  removalId?: string;
  customerName?: string;
  instagramHandle?: string;
  email?: string;
  phone?: string;
  notes?: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function createReferenceCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.randomBytes(6);
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  return `CBP-${code}`;
}

export async function POST(request: Request) {
  let body: BookingRequestBody;
  try {
    body = (await request.json()) as BookingRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const date = body.date?.trim() ?? "";
  const time = body.time?.trim() ?? "";
  const technicianId = body.technicianId?.trim() ?? "";
  const serviceId = body.serviceId?.trim() ?? "";
  const removalId = body.removalId?.trim() || "none";
  const customerName = body.customerName?.trim() ?? "";
  const instagramHandle = body.instagramHandle?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const phone = body.phone?.trim() ?? "";
  const notes = body.notes?.trim() ?? "";

  if (!DATE_PATTERN.test(date)) {
    return NextResponse.json(
      { error: "Please select a valid appointment date." },
      { status: 400 },
    );
  }

  const technician = technicians.find((t) => t.id === technicianId);
  if (!technician) {
    return NextResponse.json(
      { error: "Selected nailtech was not found." },
      { status: 400 },
    );
  }

  const validSlot = getTimeSlotsForTechnician(technician.id).some(
    (s) => s.value === time,
  );
  if (!validSlot || isSlotInPastForToday(date, time)) {
    return NextResponse.json(
      { error: "Please select an available time slot." },
      { status: 400 },
    );
  }

  const service = services.find((s) => s.id === serviceId);
  if (!service) {
    return NextResponse.json(
      { error: "Selected service was not found." },
      { status: 400 },
    );
  }

  const removal =
    removalId === "none"
      ? null
      : (removalItems.find((r) => r.id === removalId) ?? null);

  const validation = validateBookingDetails({
    customerName,
    phone,
    instagramHandle,
    email,
    notes,
  });

  if (!validation.valid) {
    return NextResponse.json(
      {
        error:
          validation.firstError ??
          "Please provide valid booking details before submitting.",
      },
      { status: 400 },
    );
  }

  if (!isGoogleSheetsConfigured()) {
    return NextResponse.json(
      {
        error:
          "Google Sheets booking database is not configured yet. Please add GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY.",
      },
      { status: 503 },
    );
  }

  try {
    const blocked = await isClientBlocked({
      phone,
      instagramHandle,
      email,
    });
    if (blocked) {
      return NextResponse.json(
        {
          error:
            "Unable to complete this booking online. Please message @curedbypat.x on Instagram for assistance.",
        },
        { status: 403 },
      );
    }

    const { allClosed, closedTimes } = await getClosedSlotsForDate(
      date,
      technician.id,
    );
    if (allClosed || closedTimes.includes(time)) {
      return NextResponse.json(
        {
          error:
            "That date or time slot is currently closed for bookings. Please pick another schedule.",
        },
        { status: 409 },
      );
    }

    const existingBooked = await getBookedSlotsForDate(date, technician.id);
    if (existingBooked.includes(time)) {
      return NextResponse.json(
        {
          error:
            "That time slot was just booked. Please pick another time or nailtech.",
        },
        { status: 409 },
      );
    }

    const basePrice = Math.max(
      technician.startingPrice,
      service.startingPrice ?? technician.startingPrice,
    );
    const estimatedPrice = basePrice + (removal?.price ?? 0);
    const referenceCode = createReferenceCode();

    const { conflict } = await appendBookingToSheet({
      referenceCode,
      createdAt: new Date().toISOString(),
      status: "pending",
      date,
      time,
      technicianId: technician.id,
      technicianName: technician.name,
      serviceId: service.id,
      serviceName: service.name,
      removalId: removal?.id ?? "none",
      removalLabel: removal?.label ?? "None",
      estimatedPrice,
      customerName,
      instagramHandle,
      email,
      phone,
      notes,
    });

    if (conflict) {
      return NextResponse.json(
        {
          error:
            "That time slot was just booked by another client. Please pick another time or nailtech.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        referenceCode,
        status: "pending",
        date,
        time,
        technicianName: technician.name,
        serviceName: service.name,
        removalLabel: removal?.label ?? "None",
        estimatedPrice,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Booking submission error:", err);
    return NextResponse.json(
      { error: "Unable to save your booking right now. Please try again." },
      { status: 500 },
    );
  }
}
