import type { SiteConfig } from "@/app/lib/types";

export const siteConfig: SiteConfig = {
  name: "Cured by Pat",
  tagline: "Thoughtfully detailed. Beautifully done.",
  location: "Jubilation Enclave- North, Biñan City 4024",
  description:
    "Thoughtfully detailed. Beautifully done. Nail services, starting rates, removal, and inspiration gallery by Cured by Pat.",
  intro:
    "Thoughtfully detailed nail care, from structured overlays and soft gel extensions to dry pedicures and custom nail art.",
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
    body: "Send us your inspiration photo so we can check nail length, complexity, and add-ons before your appointment.",
    note: "Custom designs are individually quoted.",
    ctaLabel: "Request a quote",
  },
  finalCta: {
    heading: "Ready for your next nail appointment?",
    body: "Booking link coming soon. Check our starting rates and nailtech specializations above so you know what to request.",
  },
};
