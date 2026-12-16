"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Menu, X } from "lucide-react";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { siteConfig } from "@/app/content/site";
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

  const menuItems: NavLink[] = [{ label: "Home", href: "/" }, ...nav];

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="mobile-nav-dialog"
        className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border backdrop-blur-sm transition-colors ${
          isLightBg
            ? "bg-surface/85 border-[#2b1b12]/15 text-[#2b1b12] hover:bg-[#efe5d8]"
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
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-[340px] border-l border-[#2b1b12]/12 bg-[#faf6f0] p-0 text-[#2b1b12] shadow-[0_24px_60px_rgba(30,27,18,0.28)] backdrop:bg-[#1e1b18]/50 backdrop:backdrop-blur-xs"
      >
        <div className="flex h-full flex-col justify-between p-6">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2b1b12]/12 pb-5">
              <div className="flex items-center gap-3">
                <Image
                  src="/official-logo.png"
                  alt=""
                  width={512}
                  height={512}
                  className="h-9 w-9 shrink-0 object-contain"
                />
                <div>
                  <p className="font-script text-2xl leading-none text-[#2b1b12]">
                    {brandName}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold tracking-[0.2em] text-[#7a4e36] uppercase">
                    Private Nail Studio
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close navigation menu"
                className="bg-surface inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#2b1b12]/15 text-[#2b1b12] transition-colors hover:bg-[#efe5d8]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Editorial Navigation Links */}
            <nav aria-label="Mobile navigation" className="mt-5">
              <ul className="divide-y divide-[#2b1b12]/10">
                {menuItems.map((item, idx) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="group flex min-h-[54px] items-center justify-between px-1 py-2.5 transition-colors hover:text-[#7a4e36]"
                    >
                      <span className="flex items-baseline gap-3.5">
                        <span className="font-serif text-xs font-medium tracking-widest text-[#7a4e36]/80">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-serif text-xl font-medium tracking-[-0.01em] text-[#2b1b12] transition-colors group-hover:text-[#7a4e36]">
                          {item.label}
                        </span>
                      </span>
                      <ChevronRight
                        className="h-4 w-4 text-[#7a4e36]/60 transition-transform group-hover:translate-x-0.5 group-hover:text-[#7a4e36]"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Footer CTA */}
          <div className="space-y-3 border-t border-[#2b1b12]/12 pt-5">
            <div onClick={() => setIsOpen(false)}>
              <BookingButton
                variant="dark"
                label="Book Now"
                showArrow
                location="mobile-menu"
                className="w-full"
              />
            </div>
            <p className="text-center text-[11px] leading-relaxed text-[#6b5747]">
              {siteConfig.location}
              {siteConfig.socials[0] ? ` · ${siteConfig.socials[0].label}` : ""}
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
}
