import { Container } from "@/app/components/ui/Container";
import { GalleryGrid } from "@/app/components/ui/GalleryGrid";
import { galleryItems } from "@/app/content/gallery";

export function Gallery() {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-t border-[#2b1b12]/10 bg-[#faf6f0] py-16 md:py-24"
    >
      <Container className="space-y-10">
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

        <GalleryGrid items={galleryItems} />
      </Container>
    </section>
  );
}
