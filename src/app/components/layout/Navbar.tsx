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

  useEffect(() => {
    const updateContrast = () => {
      const hero = document.getElementById("hero");
      if (!hero) {
        setIsLightBg(false);
        return;
      }
      const rect = hero.getBoundingClientRect();
      setIsLightBg(rect.bottom <= 64);
    };

    updateContrast();
    window.addEventListener("scroll", updateContrast, { passive: true });
    window.addEventListener("resize", updateContrast, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateContrast);
      window.removeEventListener("resize", updateContrast);
    };
  }, [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent backdrop-blur-md transition-colors duration-300">
      <Container className="flex h-20 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 transition-opacity hover:opacity-85"
        >
          <Image
            src="/official-logo.png"
            alt="Cured by Pat logo"
            width={96}
            height={96}
            quality={100}
            priority
            className="h-16 w-16 shrink-0 object-contain drop-shadow-[0_1px_2px_rgba(0,0,0,0.22)] sm:h-[72px] sm:w-[72px]"
          />
          <span
            className={`font-script text-3xl tracking-wide transition-colors duration-300 sm:text-4xl ${
              isLightBg ? "text-ink" : "text-[#faf7f4]"
            }`}
          >
            {siteConfig.name}
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <nav aria-label="Primary navigation" className="hidden md:block">
            <ul className="flex items-center gap-7">
              <li>
                <Link
                  href="/"
                  className={`pb-0.5 text-sm font-medium transition-colors duration-300 ${
                    pathname === "/"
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
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`text-sm font-medium transition-colors duration-300 ${
                      isLightBg
                        ? "text-ink-muted hover:text-ink"
                        : "text-[#faf7f4]/80 hover:text-[#faf7f4]"
                    }`}
                  >
                    {item.label}
                  </Link>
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
