import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { removalItems } from "@/app/content/removal";
import { services } from "@/app/content/services";
import { technicians } from "@/app/content/technicians";
import {
  getTimeSlotsForTechnician,
  isDateOutsideBookingWindow,
  isSlotInPastForToday,
} from "@/app/lib/booking-slots";
import { validateBookingDetails } from "@/app/lib/booking-validation";
import {
  appendBookingToSheet,
  checkBookingGuards,
  getClosedSlotsForDate,
  isClientBlocked,
  isGoogleSheetsConfigured,
} from "@/app/lib/google-sheets";
import { checkRateLimit, getClientIp } from "@/app/lib/rate-limit";
import {
  deleteBlobs,
  isVercelBlobConfigured,
  uploadImageToBlob,
  validateUploadedImage,
} from "@/app/lib/vercel-blob";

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
  dateOfBirth?: string;
  clientAddress?: string;
  claimPiercingPromo?: boolean;
  cancellationAgreed?: boolean;
  liabilityAgreed?: boolean;
  notes?: string;
  website?: string;
  formStartedAt?: number;
};

const MAX_JSON_PAYLOAD_BYTES = 8192;
const MAX_MULTIPART_PAYLOAD_BYTES = 4_718_592; // ~4.5 MB Vercel serverless limit
const MIN_FORM_FILL_MS = 1500;
const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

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
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Forbidden request origin." },
      { status: 403 },
    );
  }

  const contentType = request.headers.get("content-type") ?? "";
  const isMultipart = contentType.includes("multipart/form-data");
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  const maxBytes = isMultipart
    ? MAX_MULTIPART_PAYLOAD_BYTES
    : MAX_JSON_PAYLOAD_BYTES;

  if (contentLength > maxBytes) {
    return NextResponse.json(
      { error: "Request payload too large. Please upload smaller screenshots." },
      { status: 413 },
    );
  }

  const clientIp = getClientIp(request);
  const burstLimit = checkRateLimit(`book-burst:${clientIp}`, 2, 30_000);
  if (!burstLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "You are submitting too quickly. Please wait a moment before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(burstLimit.retryAfterSeconds) },
      },
    );
  }

  const windowLimit = checkRateLimit(
    `book-window:${clientIp}`,
    5,
    10 * 60_000,
  );
  if (!windowLimit.allowed) {
    return NextResponse.json(
      {
        error:
          "Too many booking attempts from your connection. Please try again in a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(windowLimit.retryAfterSeconds) },
      },
    );
  }

  let body: BookingRequestBody;
  let nailInspoFiles: File[] = [];
  let downpaymentFile: File | null = null;

  try {
    if (isMultipart) {
      const formData = await request.formData();
      const getString = (key: string) => {
        const val = formData.get(key);
        return typeof val === "string" ? val : undefined;
      };
      body = {
        date: getString("date"),
        time: getString("time"),
        technicianId: getString("technicianId"),
        serviceId: getString("serviceId"),
        removalId: getString("removalId"),
        customerName: getString("customerName"),
        instagramHandle: getString("instagramHandle"),
        email: getString("email"),
        phone: getString("phone"),
        dateOfBirth: getString("dateOfBirth"),
        clientAddress: getString("clientAddress"),
        claimPiercingPromo: getString("claimPiercingPromo") === "true",
        cancellationAgreed: getString("cancellationAgreed") === "true",
        liabilityAgreed: getString("liabilityAgreed") === "true",
        notes: getString("notes"),
        website: getString("website"),
        formStartedAt: Number(getString("formStartedAt") ?? "0"),
      };
      const inspoEntries = formData
        .getAll("nailInspo")
        .filter((entry): entry is File => entry instanceof File);
      const dpEntry = formData.get("downpayment");
      nailInspoFiles = inspoEntries;
      downpaymentFile = dpEntry instanceof File ? dpEntry : null;
    } else {
      body = (await request.json()) as BookingRequestBody;
    }
  } catch {
    return NextResponse.json(
      { error: "Invalid booking payload." },
      { status: 400 },
    );
  }

  // Honeypot field: real users never see or fill this input.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json(
      { error: "Unable to process booking request." },
      { status: 400 },
    );
  }

  // Timing check: reject instant automated submissions.
  const startedAt =
    typeof body.formStartedAt === "number" ? body.formStartedAt : 0;
  const elapsed = Date.now() - startedAt;
  if (startedAt <= 0 || elapsed < MIN_FORM_FILL_MS || elapsed > MAX_FORM_AGE_MS) {
    return NextResponse.json(
      { error: "Please complete the booking form and try again." },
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
  const dateOfBirth = body.dateOfBirth?.trim() ?? "";
  const clientAddress = body.clientAddress?.trim() ?? "";
  const claimPiercingPromo = Boolean(body.claimPiercingPromo);
  const cancellationAgreed = body.cancellationAgreed === true;
  const liabilityAgreed = body.liabilityAgreed === true;
  const notes = body.notes?.trim() ?? "";

  if (!DATE_PATTERN.test(date) || isDateOutsideBookingWindow(date)) {
    return NextResponse.json(
      { error: "Please select a valid appointment date within the next 90 days." },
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
    dateOfBirth,
    clientAddress,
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

  if (!cancellationAgreed) {
    return NextResponse.json(
      {
        error:
          "Please agree to the cancellation and no-show policy before confirming.",
      },
      { status: 400 },
    );
  }

  if (!liabilityAgreed) {
    return NextResponse.json(
      {
        error:
          "Please agree to the treatment permission and aftercare responsibility notice before confirming.",
      },
      { status: 400 },
    );
  }

  if (nailInspoFiles.length === 0) {
    return NextResponse.json(
      { error: "Please upload at least 1 nail inspiration photo (up to 3)." },
      { status: 400 },
    );
  }

  if (nailInspoFiles.length > 3) {
    return NextResponse.json(
      { error: "You can upload a maximum of 3 nail inspiration photos." },
      { status: 400 },
    );
  }

  if (!downpaymentFile) {
    return NextResponse.json(
      { error: "Please upload your downpayment screenshot." },
      { status: 400 },
    );
  }

  const validatedInspos: Array<{
    bytes: Uint8Array;
    contentType: string;
    ext: string;
  }> = [];

  for (let i = 0; i < nailInspoFiles.length; i++) {
    const result = await validateUploadedImage(
      nailInspoFiles[i],
      `Nail inspo image ${i + 1}`,
    );
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    validatedInspos.push(result);
  }

  const validatedDownpayment = await validateUploadedImage(
    downpaymentFile,
    "Downpayment screenshot",
  );
  if ("error" in validatedDownpayment) {
    return NextResponse.json(
      { error: validatedDownpayment.error },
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

  if (!isVercelBlobConfigured()) {
    return NextResponse.json(
      {
        error:
          "Screenshot storage is not configured yet. Please add BLOB_READ_WRITE_TOKEN.",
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

    const guards = await checkBookingGuards({
      date,
      time,
      technicianId: technician.id,
      phone,
      instagramHandle,
      email,
    });

    if (guards.globalFloodDetected) {
      return NextResponse.json(
        {
          error:
            "Our booking system is experiencing high traffic right now. Please try again in a few minutes or message @curedbypat.x on Instagram.",
        },
        { status: 429, headers: { "Retry-After": "300" } },
      );
    }

    if (guards.clientLimitReached) {
      return NextResponse.json(
        {
          error:
            guards.clientLimitReason ??
            "Booking limit reached for your contact details.",
        },
        { status: 429 },
      );
    }

    if (guards.slotTaken) {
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

    const [nailInspoUrls, downpaymentUrl] = await Promise.all([
      Promise.all(
        validatedInspos.map((inspo, idx) =>
          uploadImageToBlob({
            pathname: `bookings/${date}/${referenceCode}-inspo-${idx + 1}.${inspo.ext}`,
            bytes: inspo.bytes,
            contentType: inspo.contentType,
          }),
        ),
      ),
      uploadImageToBlob({
        pathname: `bookings/${date}/${referenceCode}-downpayment.${validatedDownpayment.ext}`,
        bytes: validatedDownpayment.bytes,
        contentType: validatedDownpayment.contentType,
      }),
    ]);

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
      dateOfBirth,
      clientAddress,
      claimPiercingPromo,
      cancellationAgreed,
      liabilityAgreed,
      nailInspoUrls,
      downpaymentUrl,
    });

    if (conflict) {
      await deleteBlobs([...nailInspoUrls, downpaymentUrl]).catch(
        () => undefined,
      );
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
