import crypto from "node:crypto";
import { technicians } from "@/app/content/technicians";
import {
  getManilaTodayString,
  getTimeSlotsForTechnician,
} from "@/app/lib/booking-slots";

export type SheetBookingRow = {
  referenceCode: string;
  createdAt: string;
  status: string;
  date: string; // YYYY-MM-DD (Asia/Manila)
  time: string; // e.g. "10:00"
  technicianId: string;
  technicianName: string;
  serviceId: string;
  serviceName: string;
  removalId: string;
  removalLabel: string;
  estimatedPrice: number;
  customerName: string;
  instagramHandle: string;
  email: string;
  phone: string;
  notes: string;
  dateOfBirth: string;
  clientAddress: string;
  claimPiercingPromo: boolean;
  cancellationAgreed: boolean;
  liabilityAgreed: boolean;
  nailInspoUrls: string[];
  downpaymentUrl: string;
};

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEET_RANGE = "Bookings!A:Q";
const BLOCKED_CLIENTS_RANGE = "BlockedClients!A:F";
const CLOSED_DATES_RANGE = "ClosedDates!A:F";
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function extractSheetId(raw: string): string {
  const match = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match?.[1]) {
    return match[1];
  }
  return raw.replace(/^["']|["']$/g, "").trim();
}

function getSheetsConfig() {
  const rawSheetId = process.env.GOOGLE_SHEET_ID?.trim();
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const rawKey = process.env.GOOGLE_PRIVATE_KEY?.trim();

  if (!rawSheetId || !clientEmail || !rawKey) {
    return null;
  }

  return {
    sheetId: extractSheetId(rawSheetId),
    clientEmail: clientEmail.replace(/^["']|["']$/g, ""),
    privateKey: rawKey.replace(/^["']|["']$/g, "").replace(/\\n/g, "\n"),
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getAccessToken(
  clientEmail: string,
  privateKey: string,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: clientEmail,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
  );

  const unsigned = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = base64UrlEncode(signer.sign(privateKey));
  const assertion = `${unsigned}.${signature}`;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google OAuth failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

function normalizeSheetDate(raw: string): string {
  const trimmed = raw.trim();
  // YYYY-MM-DD or YYYY/MM/DD
  const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  }
  // MM/DD/YYYY or MM-DD-YYYY
  const usMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (usMatch) {
    return `${usMatch[3]}-${usMatch[1].padStart(2, "0")}-${usMatch[2].padStart(2, "0")}`;
  }
  return trimmed;
}

function normalizeSheetTime(raw: string): string {
  const trimmed = raw.trim();
  // 12-hour format e.g. "5:30 PM" or "10:00 AM"
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (ampmMatch) {
    let hour = Number(ampmMatch[1]);
    const minute = ampmMatch[2];
    const period = ampmMatch[3].toUpperCase();
    if (period === "PM" && hour < 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${minute}`;
  }
  // 24-hour format e.g. "17:30" or "17:30:00"
  const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (h24Match) {
    return `${h24Match[1].padStart(2, "0")}:${h24Match[2]}`;
  }
  return trimmed;
}

export function isGoogleSheetsConfigured(): boolean {
  return getSheetsConfig() !== null;
}

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("09") && digits.length === 11) {
    return `63${digits.slice(1)}`;
  }
  if (digits.startsWith("9") && digits.length === 10) {
    return `63${digits}`;
  }
  return digits;
}

function normalizeInstagram(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

function isRowActive(raw: string | undefined): boolean {
  const value = (raw ?? "").trim().toLowerCase();
  return value === "true" || value === "yes" || value === "1";
}

export async function isClientBlocked(client: {
  phone: string;
  instagramHandle: string;
  email: string;
}): Promise<boolean> {
  const config = getSheetsConfig();
  if (!config) {
    return false;
  }

  const targetPhone = normalizePhone(client.phone);
  const targetIg = normalizeInstagram(client.instagramHandle);
  const targetEmail = normalizeEmail(client.email);

  if (!targetPhone && !targetIg && !targetEmail) {
    return false;
  }

  const token = await getAccessToken(config.clientEmail, config.privateKey);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(BLOCKED_CLIENTS_RANGE)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    // If the BlockedClients tab has not been created yet, allow bookings gracefully.
    if (res.status === 400 && text.includes("Unable to parse range")) {
      return false;
    }
    throw new Error(`Google Sheets blocked-clients read failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { values?: string[][] };
  const rows = data.values ?? [];

  for (const row of rows.slice(1)) {
    if (!isRowActive(row[5])) continue;

    const rowPhone = normalizePhone(row[0] ?? "");
    const rowIg = normalizeInstagram(row[1] ?? "");
    const rowEmail = normalizeEmail(row[2] ?? "");

    if (targetPhone && rowPhone && targetPhone === rowPhone) return true;
    if (targetIg && rowIg && targetIg === rowIg) return true;
    if (targetEmail && rowEmail && targetEmail === rowEmail) return true;
  }

  return false;
}

function sanitizeSheetCell(value: string): string {
  if (!value) return "";
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

function extractBookedTimesFromRows(
  rows: string[][],
  date: string,
  technicianId: string,
): string[] {
  const booked: string[] = [];
  for (const row of rows.slice(1)) {
    const status = (row[2] ?? "").trim().toLowerCase();
    const rowDate = normalizeSheetDate(row[3] ?? "");
    const rowTime = normalizeSheetTime(row[4] ?? "");
    const rowTechId = (row[5] ?? "").trim().toLowerCase();

    if (
      rowDate === date &&
      rowTechId === technicianId.toLowerCase() &&
      status !== "cancelled" &&
      status !== "declined" &&
      rowTime
    ) {
      booked.push(rowTime);
    }
  }
  return booked;
}

export async function getBookedSlotsForDate(
  date: string,
  technicianId: string,
): Promise<string[]> {
  const config = getSheetsConfig();
  if (!config) {
    return [];
  }

  const token = await getAccessToken(config.clientEmail, config.privateKey);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(SHEET_RANGE)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Sheets read failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { values?: string[][] };
  return extractBookedTimesFromRows(data.values ?? [], date, technicianId);
}

const MAX_ACTIVE_UPCOMING_BOOKINGS_PER_CLIENT = 2;
const GLOBAL_FLOOD_WINDOW_MS = 10 * 60 * 1000;
const GLOBAL_FLOOD_MAX_BOOKINGS = 15;

export async function checkBookingGuards(params: {
  date: string;
  time: string;
  technicianId: string;
  phone: string;
  instagramHandle: string;
  email: string;
}): Promise<{
  slotTaken: boolean;
  clientLimitReached: boolean;
  clientLimitReason: string | null;
  globalFloodDetected: boolean;
}> {
  const config = getSheetsConfig();
  if (!config) {
    return {
      slotTaken: false,
      clientLimitReached: false,
      clientLimitReason: null,
      globalFloodDetected: false,
    };
  }

  const token = await getAccessToken(config.clientEmail, config.privateKey);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(SHEET_RANGE)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Sheets read failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { values?: string[][] };
  const rows = data.values ?? [];
  const today = getManilaTodayString();
  const nowMs = Date.now();

  const targetPhone = normalizePhone(params.phone);
  const targetIg = normalizeInstagram(params.instagramHandle);
  const targetEmail = normalizeEmail(params.email);

  let slotTaken = false;
  let sameDayClientBooking = false;
  let activeUpcomingClientBookings = 0;
  let recentGlobalBookings = 0;

  for (const row of rows.slice(1)) {
    const createdAtRaw = (row[1] ?? "").trim();
    const status = (row[2] ?? "").trim().toLowerCase();
    const rowDate = normalizeSheetDate(row[3] ?? "");
    const rowTime = normalizeSheetTime(row[4] ?? "");
    const rowTechId = (row[5] ?? "").trim().toLowerCase();

    if (createdAtRaw) {
      const createdMs = Date.parse(createdAtRaw);
      if (!Number.isNaN(createdMs) && nowMs - createdMs <= GLOBAL_FLOOD_WINDOW_MS) {
        recentGlobalBookings += 1;
      }
    }

    if (status === "cancelled" || status === "declined") {
      continue;
    }

    if (
      rowDate === params.date &&
      rowTime === params.time &&
      rowTechId === params.technicianId.toLowerCase()
    ) {
      slotTaken = true;
    }

    if (rowDate >= today) {
      const rowIg = normalizeInstagram(row[13] ?? "");
      const rowEmail = normalizeEmail(row[14] ?? "");
      const rowPhone = normalizePhone(row[15] ?? "");

      const matchesClient =
        (targetPhone && rowPhone && targetPhone === rowPhone) ||
        (targetIg && rowIg && targetIg === rowIg) ||
        (targetEmail && rowEmail && targetEmail === rowEmail);

      if (matchesClient) {
        activeUpcomingClientBookings += 1;
        if (rowDate === params.date) {
          sameDayClientBooking = true;
        }
      }
    }
  }

  let clientLimitReason: string | null = null;
  if (sameDayClientBooking) {
    clientLimitReason =
      "You already have an active booking on this date. Message @curedbypat.x on Instagram if you need to modify it.";
  } else if (
    activeUpcomingClientBookings >= MAX_ACTIVE_UPCOMING_BOOKINGS_PER_CLIENT
  ) {
    clientLimitReason =
      "You already have 2 active upcoming bookings. Please message @curedbypat.x on Instagram for additional appointments.";
  }

  return {
    slotTaken,
    clientLimitReached: clientLimitReason !== null,
    clientLimitReason,
    globalFloodDetected: recentGlobalBookings >= GLOBAL_FLOOD_MAX_BOOKINGS,
  };
}

type ClosedDateRule = {
  startDate: string;
  endDate: string;
  timeSlot: string;
  technician: string;
};

function normalizeClosedTimeSlot(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.toUpperCase() === "ALL") {
    return "ALL";
  }
  return normalizeSheetTime(trimmed);
}

function doesRuleMatchTech(ruleTech: string, technicianId: string): boolean {
  const norm = ruleTech.trim().toLowerCase();
  if (!norm || norm === "all") return true;
  if (norm === technicianId.toLowerCase()) return true;

  const tech = technicians.find(
    (t) => t.id.toLowerCase() === technicianId.toLowerCase(),
  );
  return tech ? tech.name.toLowerCase() === norm : false;
}

function parseClosedDateRules(rows: string[][]): ClosedDateRule[] {
  const rules: ClosedDateRule[] = [];
  for (const row of rows.slice(1)) {
    if (!isRowActive(row[5])) continue;

    const startDate = normalizeSheetDate(row[0] ?? "");
    if (!ISO_DATE_RE.test(startDate)) continue;

    const parsedEnd = normalizeSheetDate(row[1] ?? "");
    const endDate = ISO_DATE_RE.test(parsedEnd) ? parsedEnd : startDate;

    rules.push({
      startDate,
      endDate: endDate < startDate ? startDate : endDate,
      timeSlot: normalizeClosedTimeSlot(row[2] ?? ""),
      technician: (row[3] ?? "").trim() || "ALL",
    });
  }
  return rules;
}

function evaluateClosedDate(
  rules: ClosedDateRule[],
  date: string,
  technicianId: string,
): { allClosed: boolean; closedTimes: string[] } {
  let allClosed = false;
  const closedTimes = new Set<string>();

  for (const rule of rules) {
    if (date < rule.startDate || date > rule.endDate) continue;
    if (!doesRuleMatchTech(rule.technician, technicianId)) continue;

    if (rule.timeSlot === "ALL") {
      allClosed = true;
      break;
    }
    closedTimes.add(rule.timeSlot);
  }

  return {
    allClosed,
    closedTimes: Array.from(closedTimes),
  };
}

function computeClosedDatesForMonth(
  rules: ClosedDateRule[],
  month: string,
  technicianId: string,
): string[] {
  const [yearStr, monthStr] = month.split("-");
  const year = Number(yearStr);
  const monthNum = Number(monthStr);
  if (!year || !monthNum) return [];

  const daysInMonth = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
  const closedDates: string[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${yearStr}-${monthStr}-${String(day).padStart(2, "0")}`;
    const { allClosed, closedTimes } = evaluateClosedDate(
      rules,
      dateStr,
      technicianId,
    );
    if (
      allClosed ||
      getTimeSlotsForTechnician(technicianId).every((slot) =>
        closedTimes.includes(slot.value),
      )
    ) {
      closedDates.push(dateStr);
    }
  }

  return closedDates;
}

export async function getClosedSlotsForDate(
  date: string,
  technicianId: string,
): Promise<{ allClosed: boolean; closedTimes: string[] }> {
  const config = getSheetsConfig();
  if (!config) {
    return { allClosed: false, closedTimes: [] };
  }

  const token = await getAccessToken(config.clientEmail, config.privateKey);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(CLOSED_DATES_RANGE)}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    if (res.status === 400 && text.includes("Unable to parse range")) {
      return { allClosed: false, closedTimes: [] };
    }
    throw new Error(`Google Sheets closed-dates read failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { values?: string[][] };
  const rules = parseClosedDateRules(data.values ?? []);
  return evaluateClosedDate(rules, date, technicianId);
}

export async function getAvailabilityData(
  date: string,
  technicianId: string,
  month?: string,
): Promise<{
  bookedTimes: string[];
  allClosed: boolean;
  closedTimes: string[];
  closedDates: string[];
}> {
  const config = getSheetsConfig();
  if (!config) {
    return {
      bookedTimes: [],
      allClosed: false,
      closedTimes: [],
      closedDates: [],
    };
  }

  const token = await getAccessToken(config.clientEmail, config.privateKey);
  const batchUrl = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values:batchGet?ranges=${encodeURIComponent(SHEET_RANGE)}&ranges=${encodeURIComponent(CLOSED_DATES_RANGE)}`;

  const res = await fetch(batchUrl, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  let bookingRows: string[][] = [];
  let closedRows: string[][] = [];

  if (res.ok) {
    const data = (await res.json()) as {
      valueRanges?: Array<{ values?: string[][] }>;
    };
    bookingRows = data.valueRanges?.[0]?.values ?? [];
    closedRows = data.valueRanges?.[1]?.values ?? [];
  } else {
    const text = await res.text();
    if (res.status === 400 && text.includes("Unable to parse range")) {
      // ClosedDates tab does not exist yet — fall back to reading Bookings only.
      const bookedTimes = await getBookedSlotsForDate(date, technicianId);
      return {
        bookedTimes,
        allClosed: false,
        closedTimes: [],
        closedDates: [],
      };
    }
    throw new Error(`Google Sheets batch availability read failed (${res.status}): ${text}`);
  }

  const bookedTimes = extractBookedTimesFromRows(
    bookingRows,
    date,
    technicianId,
  );
  const rules = parseClosedDateRules(closedRows);
  const { allClosed, closedTimes } = evaluateClosedDate(
    rules,
    date,
    technicianId,
  );
  const closedDates = month
    ? computeClosedDatesForMonth(rules, month, technicianId)
    : [];

  return {
    bookedTimes,
    allClosed,
    closedTimes,
    closedDates,
  };
}

export async function appendBookingToSheet(
  booking: SheetBookingRow,
): Promise<{ conflict: boolean }> {
  const config = getSheetsConfig();
  if (!config) {
    throw new Error(
      "Google Sheets is not configured. Set GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, and GOOGLE_PRIVATE_KEY.",
    );
  }

  const token = await getAccessToken(config.clientEmail, config.privateKey);

  // Find the first empty row in Bookings!A:A (starting at row 2) so pre-formatted
  // Google Sheets Table dropdown rows are filled from the top instead of row 101+.
  const colARes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent("Bookings!A:A")}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );

  if (!colARes.ok) {
    const text = await colARes.text();
    throw new Error(`Google Sheets row lookup failed (${colARes.status}): ${text}`);
  }

  const colAData = (await colARes.json()) as { values?: string[][] };
  const colARows = colAData.values ?? [];

  let targetRow = colARows.length + 1;
  for (let i = 1; i < colARows.length; i++) {
    if (!colARows[i]?.[0]?.trim()) {
      targetRow = i + 1;
      break;
    }
  }
  if (targetRow < 2) {
    targetRow = 2;
  }

  const targetRange = `Bookings!A${targetRow}:X${targetRow}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(targetRange)}?valueInputOption=USER_ENTERED`;

  const values = [
    [
      booking.referenceCode,
      booking.createdAt,
      booking.status,
      booking.date,
      booking.time,
      booking.technicianId,
      booking.technicianName,
      booking.serviceId,
      booking.serviceName,
      booking.removalId,
      booking.removalLabel,
      String(booking.estimatedPrice),
      booking.customerName ? sanitizeSheetCell(booking.customerName) : "",
      booking.instagramHandle
        ? sanitizeSheetCell(booking.instagramHandle)
        : "",
      booking.email ? sanitizeSheetCell(booking.email) : "",
      booking.phone ? sanitizeSheetCell(booking.phone) : "",
      booking.notes ? sanitizeSheetCell(booking.notes) : "",
      booking.dateOfBirth ? sanitizeSheetCell(booking.dateOfBirth) : "",
      booking.clientAddress ? sanitizeSheetCell(booking.clientAddress) : "",
      booking.claimPiercingPromo ? "Yes" : "No",
      booking.cancellationAgreed ? "Yes, I agree." : "No",
      booking.liabilityAgreed ? "Yes, I agree." : "No",
      booking.nailInspoUrls.length === 1
        ? `=HYPERLINK("${booking.nailInspoUrls[0].replace(/"/g, "%22")}", "View Nail Inspo")`
        : booking.nailInspoUrls.join("\n"),
      booking.downpaymentUrl
        ? `=HYPERLINK("${booking.downpaymentUrl.replace(/"/g, "%22")}", "View Receipt")`
        : "",
    ],
  ];

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ range: targetRange, values }),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Sheets append failed (${res.status}): ${text}`);
  }

  // Wait briefly so any overlapping concurrent PUT to the same row settles
  // before re-reading Bookings!A:Q to confirm which booking survived.
  await new Promise((resolve) => setTimeout(resolve, 400));

  // Post-write verification to guard against simultaneous booking races:
  // re-read Bookings!A:Q and confirm our referenceCode is the first active row for this slot.
  const verifyRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(SHEET_RANGE)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );

  if (!verifyRes.ok) {
    return { conflict: false };
  }

  const verifyData = (await verifyRes.json()) as { values?: string[][] };
  const allRows = verifyData.values ?? [];

  let ourRowNumber: number | null = null;
  let firstWinnerRef: string | null = null;

  for (let i = 1; i < allRows.length; i++) {
    const row = allRows[i];
    const ref = (row[0] ?? "").trim();
    const status = (row[2] ?? "").trim().toLowerCase();
    const rowDate = normalizeSheetDate(row[3] ?? "");
    const rowTime = normalizeSheetTime(row[4] ?? "");
    const rowTechId = (row[5] ?? "").trim().toLowerCase();

    if (ref === booking.referenceCode) {
      ourRowNumber = i + 1;
    }

    if (
      rowDate === booking.date &&
      rowTime === booking.time &&
      rowTechId === booking.technicianId.toLowerCase() &&
      status !== "cancelled" &&
      status !== "declined"
    ) {
      if (!firstWinnerRef) {
        firstWinnerRef = ref;
      }
    }
  }

  // Overwritten on the same row by a concurrent request
  if (!ourRowNumber) {
    return { conflict: true };
  }

  // Another booking landed earlier for the same slot — clear our duplicate row
  if (firstWinnerRef && firstWinnerRef !== booking.referenceCode) {
    const clearRange = `Bookings!A${ourRowNumber}:X${ourRowNumber}`;
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${encodeURIComponent(clearRange)}:clear`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    ).catch(() => undefined);
    return { conflict: true };
  }

  return { conflict: false };
}
