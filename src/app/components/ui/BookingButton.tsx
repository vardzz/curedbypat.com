"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/app/content/site";
import { trackBookClick } from "@/app/lib/analytics";

type BookingButtonProps = {
  variant?: "primary" | "secondary" | "dark";
  size?: "default" | "compact";
  label?: string;
  showArrow?: boolean;
  query?: string;
  location: string;
  className?: string;
};

export function BookingButton({
  variant = "primary",
  size = "default",
  label,
  showArrow = false,
  query,
  location,
  className = "",
}: BookingButtonProps) {
  const { bookingChannel } = siteConfig;
  const isInternal = bookingChannel.type === "internal-link";
  const isExternal =
    bookingChannel.type !== "anchor" && bookingChannel.type !== "internal-link";
  const text = label ?? bookingChannel.label;

  const href = query
    ? `${bookingChannel.url}${bookingChannel.url.includes("?") ? "&" : "?"}${query}`
    : bookingChannel.url;

  const variantClasses =
    variant === "primary"
      ? "bg-accent text-on-accent hover:bg-accent-hover"
      : variant === "dark"
        ? "border border-[#faf7f4]/25 bg-[#3a271c] text-[#faf7f4] hover:bg-[#4b3426]"
        : "border border-border bg-surface text-ink hover:bg-surface-muted";

  const sizeClasses =
    size === "compact"
      ? "min-h-[44px] px-4 py-2 text-sm"
      : "min-h-[44px] px-6 py-2.5 text-sm";

  const classes = `inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors ${variantClasses} ${sizeClasses} ${className}`;

  if (isInternal) {
    return (
      <Link
        href={href}
        prefetch
        onClick={() => trackBookClick(location)}
        className={classes}
      >
        <span>{text}</span>
        {showArrow ? (
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        ) : null}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onClick={() => trackBookClick(location)}
      className={classes}
    >
      <span>{text}</span>
      {showArrow ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
    </a>
  );
}
