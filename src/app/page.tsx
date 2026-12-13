import { CustomDesigns } from "@/app/components/sections/CustomDesigns";
import { Faq } from "@/app/components/sections/Faq";
import { FinalCta } from "@/app/components/sections/FinalCta";
import { Gallery } from "@/app/components/sections/Gallery";
import { Hero } from "@/app/components/sections/Hero";
import { Notes } from "@/app/components/sections/Notes";
import { Pricing } from "@/app/components/sections/Pricing";
import { Removal } from "@/app/components/sections/Removal";
import { Technicians } from "@/app/components/sections/Technicians";

export default function Home() {
  return (
    <main>
      <Hero />
      <Technicians />
      <Pricing />
      <Removal />
      <Gallery />
      <CustomDesigns />
      <Notes />
      <Faq />
      <FinalCta />
    </main>
  );
}
