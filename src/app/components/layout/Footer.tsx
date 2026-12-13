import { ArrowUp } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Footer() {
  return (
    <footer className="border-border bg-surface border-t py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-ink font-serif text-lg font-semibold">
            {siteConfig.name}
          </p>
          <p className="text-ink-muted text-sm">{siteConfig.tagline}</p>
        </div>

        <div className="text-ink-muted flex flex-wrap items-center gap-6 text-sm">
          {siteConfig.socials.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink inline-flex min-h-[44px] items-center transition-colors"
            >
              {social.label}
            </a>
          ))}

          <a
            href="#top"
            className="text-ink hover:text-accent inline-flex min-h-[44px] items-center gap-1.5 font-medium transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Container>

      <Container className="border-border mt-6 border-t pt-6">
        <p className="text-ink-muted text-xs">
          &copy; 2026 {siteConfig.name}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
