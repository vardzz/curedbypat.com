export type BookingChannel = {
  type:
    "instagram-dm" | "messenger" | "external-link" | "internal-link" | "anchor";
  url: string;
  label: string;
};

export type NavLink = {
  label: string;
  href: string;
};

export type SocialLink = {
  label: string;
  href: string;
};

export type SiteConfig = {
  name: string;
  tagline: string;
  location?: string;
  description: string;
  intro: string;
  nav: NavLink[];
  socials: SocialLink[];
  catalogueSocial?: SocialLink;
  bookingChannel: BookingChannel;
  customDesigns: {
    heading: string;
    body: string;
    note: string;
    ctaLabel: string;
  };
  finalCta: {
    heading: string;
    body: string;
  };
};

export type Technician = {
  id: string;
  name: string;
  title: string;
  photo?: string;
  specialties: string[];
  startingPrice: number;
  priceLabel?: string;
};

export type Service = {
  id: string;
  name: string;
  subtitle?: string;
  category: "set" | "pedicure" | "addon";
  startingPrice?: number;
  note?: string;
  priceNote?: string;
  image?: string;
  imageAlt?: string;
};

export type RemovalItem = {
  id: string;
  label: string;
  price: number;
  note?: string;
  image?: string;
  imageAlt?: string;
};

export type GalleryItem = {
  id: string;
  src: string;
  thumb: string;
  alt: string;
  caption?: string;
  tags: string[];
  source: "manual" | "instagram";
  sourceId?: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};
