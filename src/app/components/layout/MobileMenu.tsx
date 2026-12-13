"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { BookingButton } from "@/app/components/ui/BookingButton";
import type { NavLink } from "@/app/lib/types";

type MobileMenuProps = {
  nav: NavLink[];
  brandName: string;
};

export function MobileMenu({ nav, brandName }: MobileMenuProps) {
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
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border bg-surface text-ink transition-colors hover:bg-surface-muted"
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
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-xs border-l border-border bg-bg p-0 text-ink shadow-xl backdrop:bg-ink/40"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between border-b border-border pb-4">
              <span className="font-serif text-xl font-semibold tracking-tight text-ink">
                {brandName}
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border bg-surface text-ink transition-colors hover:bg-surface-muted"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="Mobile navigation" className="mt-6">
              <ul className="space-y-1">
                {nav.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-[44px] items-center rounded-md px-3 text-base font-medium text-ink transition-colors hover:bg-surface-muted"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div
            className="border-t border-border pt-4"
            onClick={() => setIsOpen(false)}
          >
            <BookingButton location="mobile-menu" className="w-full" />
          </div>
        </div>
      </dialog>
    </div>
  );
}
