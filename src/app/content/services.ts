import type { Service } from "@/app/lib/types";

export const services: Service[] = [
  {
    id: "russian-manicure",
    name: "Russian Manicure (Plain Set)",
    category: "set",
    startingPrice: 699,
    note: "Base price varies by nailtech tier",
  },
  {
    id: "biab-overlay",
    name: "BIAB Overlay (Plain Set)",
    category: "set",
    startingPrice: 699,
    note: "Base price varies by nailtech tier",
  },
  {
    id: "soft-gel-extensions",
    name: "Soft Gel Extensions (Plain Set)",
    category: "set",
    startingPrice: 900,
    note: "Base price varies by nailtech tier",
  },
  {
    id: "smart-dry-pedicure",
    name: "Smart Dry Pedicure",
    category: "pedicure",
    startingPrice: 800,
    note: "By our Pedicure Specialist, Miss Aira",
  },
  {
    id: "custom-nail-art",
    name: "Custom Designs / Intricate & Extreme Art",
    category: "addon",
    note: "Quoted individually from an inspiration photo",
  },
];
