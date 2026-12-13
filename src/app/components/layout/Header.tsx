import { MobileMenu } from "@/app/components/layout/MobileMenu";
import { BookingButton } from "@/app/components/ui/BookingButton";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Header() {
  return (
    <header className="border-border bg-bg/95 sticky top-0 z-40 border-b backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <a
          href="#top"
          className="text-ink font-serif text-xl font-semibold tracking-tight sm:text-2xl"
        >
          {siteConfig.name}
        </a>

        <nav aria-label="Primary navigation" className="hidden md:block">
          <ul className="flex items-center gap-6">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="text-ink-muted hover:text-ink text-sm font-medium transition-colors"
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
