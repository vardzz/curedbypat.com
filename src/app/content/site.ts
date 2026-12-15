import type { SiteConfig } from "@/app/lib/types";

export const siteConfig: SiteConfig = {
  name: "Cured by Pat",
  tagline: "Thoughtfully detailed. Beautifully done.",
  location:
    "17 Cooperation St., B37 L3, Jubilation Enclave - North, Biñan, Laguna",
  description:
    "Thoughtfully detailed. Beautifully done. Nail services, starting rates, removal, and inspiration gallery by Cured by Pat.",
  intro:
    "Every set at Cured by Pat is finished with careful preparation, attention to detail, and our signature clean manicure approach. Explore our nailtechs, their specializations, and starting rates below.",
  nav: [
    { label: "Nailtechs", href: "/#technicians" },
    { label: "Pricing", href: "/#pricing" },
    { label: "Removal", href: "/#removal" },
    { label: "Gallery", href: "/#gallery" },
    { label: "FAQ", href: "/#faq" },
  ],
  socials: [
    {
      label: "@curedbypat.x",
      href: "https://www.instagram.com/curedbypat.x/",
    },
  ],
  catalogueSocial: {
    label: "@curedbypat_catalogue",
    href: "https://www.instagram.com/curedbypat_catalogue/",
  },
  bookingChannel: {
    type: "internal-link",
    url: "/book",
    label: "Book now",
  },
  customDesigns: {
    heading: "Have a specific nail inspiration in mind?",
    body: "We welcome customized designs, detailed nail art, and unique sets tailored to your preferences. Since pricing varies depending on the design, length, materials, and complexity, please send us your inspiration photo for an exact quotation before booking.",
    note: "Custom designs are individually quoted.",
    ctaLabel: "Request a quote",
  },
  finalCta: {
    heading: "Ready for your next nail appointment?",
    body: "Visit our booking page to check available schedules and reserve your preferred nailtech.",
  },
};
