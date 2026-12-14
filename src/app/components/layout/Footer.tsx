import Image from "next/image";
import { ArrowUp, MapPin } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { siteConfig } from "@/app/content/site";

export function Footer() {
  return (
    <footer className="border-t border-[#faf7f4]/10 bg-[#1e1b18] py-12 text-[#faf7f4]">
      <Container className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Image
            src="/curedbypat-logo.png"
            alt="Cured by Pat logo"
            width={44}
            height={44}
            className="h-11 w-11 shrink-0 rounded-full object-cover"
          />
          <div className="space-y-1">
            <p className="font-script text-3xl tracking-wide text-[#faf7f4]">
              {siteConfig.name}
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#faf7f4]/70">
              <span>{siteConfig.tagline}</span>
              {siteConfig.location ? (
                <>
                  <span aria-hidden="true">•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {siteConfig.location}
                  </span>
                </>
              ) : null}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-[#faf7f4]/80">
          {siteConfig.socials.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center transition-colors hover:text-[#faf7f4]"
            >
              {social.label}
            </a>
          ))}

          <a
            href="#top"
            className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-[#faf7f4] transition-opacity hover:opacity-80"
          >
            <span>Back to top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Container>

      <Container className="mt-8 border-t border-[#faf7f4]/10 pt-6">
        <p className="text-xs text-[#faf7f4]/55">
          &copy; 2026 {siteConfig.name}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
