"use client";

import { useEffect, useState } from "react";
import { MobileMenu } from "@/app/components/layout/MobileMenu";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        isScrolled
          ? "border-b border-[#faf7f4]/10 bg-[#1e1b18]/90 shadow-sm backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <Container className="flex h-20 items-center justify-between gap-4">
        <a
          href="#top"
          className="font-script text-3xl tracking-wide text-[#faf7f4] transition-opacity hover:opacity-85 sm:text-4xl"
        >
          {siteConfig.name}
        </a>

        <div className="flex items-center gap-6">
          <nav aria-label="Primary navigation" className="hidden md:block">
            <ul className="flex items-center gap-7">
              <li>
                <a
                  href="#top"
                  className="border-b border-[#faf7f4]/80 pb-0.5 text-sm font-medium text-[#faf7f4]"
                >
                  Home
                </a>
              </li>
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-sm font-medium text-[#faf7f4]/80 transition-colors hover:text-[#faf7f4]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <BookingButton
                variant="dark"
                size="compact"
                label="Book Now"
                showArrow
                location="navbar"
              />
            </div>
            <MobileMenu nav={siteConfig.nav} brandName={siteConfig.name} />
          </div>
        </div>
      </Container>
    </header>
  );
}
