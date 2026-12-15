import type { RemovalItem } from "@/app/lib/types";

export const removalItems: RemovalItem[] = [
  {
    id: "own-work",
    label: "Removal of Cured by Pat’s work",
    price: 250,
    note: "Safe and gentle removal of gel, BIAB, or soft gel extensions done by our studio.",
    image: "/gallery/b7946652-thumb.webp",
    imageAlt: "Cleanly prepped natural nails after gentle soak-off removal",
  },
  {
    id: "foreign-work",
    label: "Removal of foreign work (other salons)",
    price: 350,
    note: "Includes extra care and allotted time for enhancements done at other salons.",
    image: "/gallery/0b1e3e02-thumb.webp",
    imageAlt: "Careful removal prep for foreign nail enhancements",
  },
];
