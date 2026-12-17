import type { RemovalItem } from "@/app/lib/types";

export const removalItems: RemovalItem[] = [
  {
    id: "own-work",
    label: "Removal of Cured by Pat’s work",
    price: 250,
    note: "Safe and gentle removal of gel, BIAB, or soft gel extensions done by our studio.",
    image: "/brand/removal-pat-3d.webp",
    imageAlt: "3D sculpted cream camellia flower emblem",
  },
  {
    id: "foreign-work",
    label: "Removal of foreign work (other salons)",
    price: 350,
    note: "Includes extra care and allotted time for enhancements done at other salons.",
    image: "/brand/removal-foreign-3d.webp",
    imageAlt: "3D brushed champagne-gold atelier clip and blossom emblem",
  },
];
