import { ArrowUpRight } from "lucide-react";
import { Container } from "@/app/components/ui/Container";
import { GalleryGrid } from "@/app/components/ui/GalleryGrid";
import { Reveal } from "@/app/components/ui/Reveal";
import { galleryItems } from "@/app/content/gallery";
import { siteConfig } from "@/app/content/site";

export function Gallery() {
  const instagramCatalogue = siteConfig.catalogueSocial;

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="bg-[#faf6f0] py-16 md:py-24"
    >
      <Container className="mb-10">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-[#6b5747] uppercase">
            Selected Work
          </p>
          <h2
            id="gallery-heading"
            className="mt-2 font-serif text-3xl font-medium tracking-[-0.015em] text-[#2b1b12] sm:text-4xl"
          >
            Design{" "}
            <em className="font-normal text-[#7a4e36] italic">inspirations</em>
          </h2>
        </div>
      </Container>

      <Reveal variant="curtain" delayMs={120}>
        <GalleryGrid items={galleryItems} />
      </Reveal>

      {instagramCatalogue ? (
        <Container className="mt-10 flex justify-center">
          <a
            href={instagramCatalogue.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-[#2b1b12]/15 bg-[#faf6f0] px-4 py-3 text-xs leading-snug font-medium text-[#2b1b12] shadow-xs transition-colors hover:bg-[#efe5d8] sm:w-auto sm:max-w-none sm:justify-center sm:rounded-full sm:px-6 sm:py-3 sm:text-sm"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[#7a4e36]"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <span className="flex-1 text-center sm:flex-initial">
              Visit{" "}
              <strong className="font-semibold text-[#7a4e36]">
                {instagramCatalogue.label}
              </strong>{" "}
              on Instagram to look for more designs
            </span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#6b5747]"
              aria-hidden="true"
            />
          </a>
        </Container>
      ) : null}
    </section>
  );
}
