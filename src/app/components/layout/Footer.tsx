import { ArrowUp } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface py-10">
      <Container className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="font-serif text-lg font-semibold text-ink">
            {siteConfig.name}
          </p>
          <p className="text-sm text-ink-muted">{siteConfig.tagline}</p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-ink-muted">
          {siteConfig.socials.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-ink"
            >
              {social.label}
            </a>
          ))}

          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink transition-colors hover:text-accent"
          >
            <span>Back to top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Container>

      <Container className="mt-6 border-t border-border pt-6">
        <p className="text-xs text-ink-muted">
          &copy; {new Date().getFullYear()} {siteConfig.name}. All rights
          reserved.
        </p>
      </Container>
    </footer>
  );
}
