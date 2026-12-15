import crypto from "node:crypto";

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
};

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const SHEET_RANGE = "Bookings!A:Q";
const BLOCKED_CLIENTS_RANGE = "BlockedClients!A:F";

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
  const rows = data.values ?? [];

  // Skip header row (index 0) and match active bookings on date + technician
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

export async function appendBookingToSheet(
  booking: SheetBookingRow,
): Promise<void> {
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

  const targetRange = `Bookings!A${targetRow}:Q${targetRow}`;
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
      booking.customerName,
      booking.instagramHandle,
      booking.email,
      booking.phone,
      booking.notes,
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
}
