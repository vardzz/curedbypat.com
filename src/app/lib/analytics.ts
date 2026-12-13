"use client";

import { track } from "@vercel/analytics";

export function trackBookClick(location: string): void {
  try {
    track("book_click", { location });
  } catch {
    // No-op if analytics is unavailable or blocked.
  }
}
