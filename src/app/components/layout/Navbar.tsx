import Image from "next/image";
import { MobileMenu } from "@/app/components/layout/MobileMenu";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent">
      <Container className="flex h-20 items-center justify-between gap-4">
        <a
          href="#top"
          className="flex items-center gap-3 transition-opacity hover:opacity-85"
        >
          <Image
            src="/curedbypat-logo.png"
            alt="Cured by Pat logo"
            width={96}
            height={96}
            quality={100}
            priority
            className="h-10 w-10 rounded-full object-cover shadow-sm sm:h-11 sm:w-11"
          />
          <span className="font-script text-3xl tracking-wide text-[#faf7f4] sm:text-4xl">
            {siteConfig.name}
          </span>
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
