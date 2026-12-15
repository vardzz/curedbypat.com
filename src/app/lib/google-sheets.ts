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

export function isGoogleSheetsConfigured(): boolean {
  return getSheetsConfig() !== null;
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
    const status = (row[2] ?? "").toLowerCase();
    const rowDate = row[3] ?? "";
    const rowTime = row[4] ?? "";
    const rowTechId = row[5] ?? "";

    if (
      rowDate === date &&
      rowTechId === technicianId &&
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
