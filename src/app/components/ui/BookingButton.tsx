"use client";

import { siteConfig } from "@/app/content/site";
import { trackBookClick } from "@/app/lib/analytics";

type BookingButtonProps = {
  variant?: "primary" | "secondary";
  size?: "default" | "compact";
  label?: string;
  location: string;
  className?: string;
};

export function BookingButton({
  variant = "primary",
  size = "default",
  label,
  location,
  className = "",
}: BookingButtonProps) {
  const { bookingChannel } = siteConfig;
  const isExternal = bookingChannel.type !== "anchor";
  const text = label ?? bookingChannel.label;

  const variantClasses =
    variant === "primary"
      ? "bg-accent text-on-accent hover:bg-accent-hover"
      : "border border-border bg-surface text-ink hover:bg-surface-muted";

  const sizeClasses =
    size === "compact"
      ? "min-h-[44px] px-4 py-2 text-sm"
      : "min-h-[44px] px-6 py-2.5 text-sm";

  return (
    <a
      href={bookingChannel.url}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onClick={() => trackBookClick(location)}
      className={`inline-flex items-center justify-center rounded-full font-semibold transition-colors ${variantClasses} ${sizeClasses} ${className}`}
    >
      {text}
    </a>
  );
}
