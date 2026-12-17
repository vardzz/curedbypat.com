const BLOB_API_BASE = "https://blob.vercel-storage.com";
const MAX_UPLOAD_BYTES = 3 * 1024 * 1024; // 3 MB per compressed screenshot

export type BlobListItem = {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
};

function getBlobToken(): string | null {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  return token ? token.replace(/^["']|["']$/g, "") : null;
}

export function isVercelBlobConfigured(): boolean {
  return getBlobToken() !== null;
}

function detectImageTypeFromBytes(bytes: Uint8Array): {
  contentType: string;
  ext: string;
} | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { contentType: "image/jpeg", ext: "jpg" };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { contentType: "image/png", ext: "png" };
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { contentType: "image/webp", ext: "webp" };
  }

  return null;
}

export async function validateUploadedImage(
  file: File,
  label: string,
): Promise<
  { bytes: Uint8Array; contentType: string; ext: string } | { error: string }
> {
  if (file.size === 0) {
    return { error: `${label} file is empty.` };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: `${label} must be 3 MB or smaller.` };
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const detected = detectImageTypeFromBytes(bytes);

  if (!detected) {
    return {
      error: `${label} must be a valid JPG, PNG, or WebP image.`,
    };
  }

  return {
    bytes,
    contentType: detected.contentType,
    ext: detected.ext,
  };
}

export async function uploadImageToBlob(params: {
  pathname: string;
  bytes: Uint8Array;
  contentType: string;
}): Promise<string> {
  const token = getBlobToken();
  if (!token) {
    throw new Error(
      "Vercel Blob is not configured. Set BLOB_READ_WRITE_TOKEN.",
    );
  }

  const url = `${BLOB_API_BASE}/${params.pathname.replace(/^\/+/, "")}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "x-api-version": "7",
      "x-content-type": params.contentType,
      "x-add-random-suffix": "1",
      "x-cache-control-max-age": "2592000",
    },
    body: Buffer.from(params.bytes),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Vercel Blob upload failed (${res.status}): ${text}`);
  }

  const data = (await res.json()) as { url: string };
  return data.url;
}

export async function listBlobs(prefix: string): Promise<BlobListItem[]> {
  const token = getBlobToken();
  if (!token) {
    return [];
  }

  const all: BlobListItem[] = [];
  let cursor: string | undefined;

  do {
    const search = new URLSearchParams({ prefix, limit: "1000" });
    if (cursor) {
      search.set("cursor", cursor);
    }

    const res = await fetch(`${BLOB_API_BASE}?${search.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "x-api-version": "7",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Vercel Blob list failed (${res.status}): ${text}`);
    }

    const data = (await res.json()) as {
      blobs?: BlobListItem[];
      cursor?: string;
      hasMore?: boolean;
    };

    if (Array.isArray(data.blobs)) {
      all.push(...data.blobs);
    }
    cursor = data.hasMore ? data.cursor : undefined;
  } while (cursor);

  return all;
}

export async function deleteBlobs(urls: string[]): Promise<void> {
  if (urls.length === 0) return;
  const token = getBlobToken();
  if (!token) return;

  // Delete in chunks of 100
  for (let i = 0; i < urls.length; i += 100) {
    const chunk = urls.slice(i, i + 100);
    const res = await fetch(`${BLOB_API_BASE}/delete`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "x-api-version": "7",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ urls: chunk }),
      cache: "no-store",
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Vercel Blob delete failed (${res.status}): ${text}`);
    }
  }
}
