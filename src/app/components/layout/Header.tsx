import { MobileMenu } from "@/app/components/layout/MobileMenu";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-ink sm:text-2xl"
        >
          {siteConfig.name}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-sm font-medium text-ink-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <BookingButton size="compact" location="header" />
          </div>
          <MobileMenu nav={siteConfig.nav} brandName={siteConfig.name} />
        </div>
      </Container>
    </header>
  );
}
