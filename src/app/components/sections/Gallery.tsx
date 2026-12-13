import { Container } from "@/app/components/ui/Container";
import { GalleryGrid } from "@/app/components/ui/GalleryGrid";
import { SectionHeading } from "@/app/components/ui/SectionHeading";
import { galleryItems } from "@/app/content/gallery";

export function Gallery() {
  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="border-border bg-surface-muted/50 border-t py-14 md:py-20"
    >
      <Container className="space-y-8">
        <SectionHeading
          id="gallery-heading"
          eyebrow="Portfolio"
          title="Design inspirations"
          subtitle="Browse our recent sets and nail art styles. Tap any photo to view it larger."
        />
        <GalleryGrid items={galleryItems} />
      </Container>
    </section>
  );
}
