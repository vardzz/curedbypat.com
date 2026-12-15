"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { BookingButton } from "@/app/components/ui/BookingButton";
import type { NavLink } from "@/app/lib/types";

type MobileMenuProps = {
  nav: NavLink[];
  brandName: string;
  isLightBg?: boolean;
};

export function MobileMenu({
  nav,
  brandName,
  isLightBg = false,
}: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-nav-dialog"
        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition-colors ${
          isLightBg
            ? "border-border bg-surface/85 text-ink hover:bg-surface-muted"
            : "border-[#faf7f4]/30 bg-[#1e1b18]/40 text-[#faf7f4] hover:bg-[#1e1b18]/70"
        }`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <dialog
        id="mobile-nav-dialog"
        ref={dialogRef}
        onClose={() => setIsOpen(false)}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setIsOpen(false);
          }
        }}
        aria-label={`${brandName} navigation`}
        className="border-border bg-bg text-ink backdrop:bg-ink/40 m-0 ml-auto h-dvh max-h-none w-full max-w-xs border-l p-0 shadow-xl"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="border-border flex items-center justify-between border-b pb-4">
              <span className="text-ink font-serif text-xl font-semibold tracking-tight">
                {brandName}
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
                className="border-border bg-surface text-ink hover:bg-surface-muted inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border transition-colors"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-6">
              <ul className="space-y-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="text-ink hover:bg-surface-muted flex min-h-[44px] items-center rounded-md px-3 text-base font-medium transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div
            className="border-border border-t pt-4"
            onClick={() => setIsOpen(false)}
          >
            <BookingButton location="mobile-menu" className="w-full" />
          </div>
        </div>
      </dialog>
    </div>
  );
}
