"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MobileMenu } from "@/app/components/layout/MobileMenu";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Navbar() {
  const pathname = usePathname();
  const [isLightBg, setIsLightBg] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(() =>
    pathname === "/" ? "hero" : null,
  );

  useEffect(() => {
    const sectionIds = [
      "hero",
      ...siteConfig.nav.map((item) => item.href.replace(/^\/?#/, "")),
    ];

    const updateNavState = () => {
      const hero = document.getElementById("hero");
      if (!hero) {
        setIsLightBg(true);
        setActiveSection(null);
        return;
      }
      const rect = hero.getBoundingClientRect();
      setIsLightBg(rect.bottom <= 64);

      if (pathname !== "/") {
        setActiveSection(null);
        return;
      }

      const triggerY = 140;
      let current = "hero";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    updateNavState();
    window.addEventListener("scroll", updateNavState, { passive: true });
    window.addEventListener("resize", updateNavState, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateNavState);
      window.removeEventListener("resize", updateNavState);
    };
  }, [pathname]);

  if (pathname.startsWith("/book")) {
    return null;
  }

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent backdrop-blur-md transition-colors duration-300">
      <Container className="flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center transition-opacity hover:opacity-85"
        >
          <Image
            src="/official-logo.png"
            alt={siteConfig.name}
            width={512}
            height={512}
            quality={100}
            priority
            className="h-10 w-auto object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)] sm:h-12"
          />
        </Link>

        <div className="flex items-center gap-6">
          <nav aria-label="Primary navigation" className="hidden md:block">
            <ul className="flex items-center gap-7">
              <li>
                <Link
                  href="/"
                  className={`pb-0.5 text-sm font-medium transition-colors duration-300 ${
                    activeSection === "hero"
                      ? isLightBg
                        ? "border-ink/80 text-ink border-b"
                        : "border-b border-[#faf7f4]/80 text-[#faf7f4]"
                      : isLightBg
                        ? "text-ink-muted hover:text-ink"
                        : "text-[#faf7f4]/80 hover:text-[#faf7f4]"
                  }`}
                >
                  Home
                </Link>
              </li>
              {siteConfig.nav.map((item) => {
                const sectionId = item.href.replace(/^\/?#/, "");
                const isActive = activeSection === sectionId;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`pb-0.5 text-sm font-medium transition-colors duration-300 ${
                        isActive
                          ? isLightBg
                            ? "border-ink/80 text-ink border-b"
                            : "border-b border-[#faf7f4]/80 text-[#faf7f4]"
                          : isLightBg
                            ? "text-ink-muted hover:text-ink"
                            : "text-[#faf7f4]/80 hover:text-[#faf7f4]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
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
            <MobileMenu
              nav={siteConfig.nav}
              brandName={siteConfig.name}
              isLightBg={isLightBg}
            />
          </div>
        </div>
      </Container>
    </header>
  );
}
