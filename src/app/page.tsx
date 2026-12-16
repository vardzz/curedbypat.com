import { CustomDesigns } from "@/app/components/sections/CustomDesigns";
import { Faq } from "@/app/components/sections/Faq";
import { FinalCta } from "@/app/components/sections/FinalCta";
import { Gallery } from "@/app/components/sections/Gallery";
import { Hero } from "@/app/components/sections/Hero";
import { Notes } from "@/app/components/sections/Notes";
import { Pricing } from "@/app/components/sections/Pricing";
import { Removal } from "@/app/components/sections/Removal";
import { Technicians } from "@/app/components/sections/Technicians";
import { Reveal } from "@/app/components/ui/Reveal";
import { WelcomeOverlay } from "@/app/components/ui/WelcomeOverlay";
import { buildJsonLd } from "@/app/lib/jsonld";

export default function Home() {
  const jsonLd = buildJsonLd();

  return (
    <main>
      <WelcomeOverlay />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero />
      <Reveal>
        <Technicians />
      </Reveal>
      <Reveal>
        <Pricing />
      </Reveal>
      <Reveal>
        <Removal />
      </Reveal>
      <Reveal>
        <Gallery />
      </Reveal>
      <Reveal>
        <CustomDesigns />
      </Reveal>
      <Reveal>
        <Notes />
      </Reveal>
      <Reveal>
        <Faq />
      </Reveal>
      <Reveal>
        <FinalCta />
      </Reveal>
    </main>
  );
}
