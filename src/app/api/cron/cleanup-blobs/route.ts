import { NextResponse } from "next/server";
import {
  deleteBlobs,
  isVercelBlobConfigured,
  listBlobs,
} from "@/app/lib/vercel-blob";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  if (!isVercelBlobConfigured()) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: "BLOB_READ_WRITE_TOKEN is not configured.",
    });
  }

  try {
    const blobs = await listBlobs("bookings/");
    const cutoff = Date.now() - THIRTY_DAYS_MS;

    const expiredUrls = blobs
      .filter((blob) => {
        const uploadedMs = Date.parse(blob.uploadedAt);
        return !Number.isNaN(uploadedMs) && uploadedMs < cutoff;
      })
      .map((blob) => blob.url);

    if (expiredUrls.length > 0) {
      await deleteBlobs(expiredUrls);
    }

    return NextResponse.json({
      ok: true,
      scanned: blobs.length,
      deleted: expiredUrls.length,
    });
  } catch (err) {
    console.error("Blob cleanup cron failed:", err);
    return NextResponse.json(
      { error: "Failed to clean up expired blobs." },
      { status: 500 },
    );
  }
}
