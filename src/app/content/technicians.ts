import type { Technician } from "@/app/lib/types";

export const technicians: Technician[] = [
  {
    id: "pat",
    name: "Miss Pat",
    title: "MASTER Nail Tech",
    photo: "/gallery/b7946652.webp",
    specialties: [
      "Russian Manicure",
      "BIAB Overlay",
      "Soft Gel Extensions",
      "Intricate / Extreme Designs",
    ],
    startingPrice: 1000,
  },
  {
    id: "aly",
    name: "Miss Aly",
    title: "MASTER Nail Tech",
    photo: "/gallery/0b1e3e02.webp",
    specialties: [
      "Russian Manicure",
      "BIAB Overlay",
      "Soft Gel Extensions",
      "Intricate / Extreme Designs",
    ],
    startingPrice: 900,
  },
  {
    id: "aira",
    name: "Miss Aira",
    title: "PEDICURE SPECIALIST",
    photo: "/gallery/78e13012.webp",
    specialties: ["Smart Dry Pedicure", "Minimalist Sets"],
    startingPrice: 800,
  },
  {
    id: "anna",
    name: "Miss Anna",
    title: "INTRODUCTORY RATE",
    photo: "/gallery/d19024f4.webp",
    specialties: ["Russian Manicure", "BIAB Overlay", "Minimalist Sets"],
    startingPrice: 699,
    priceLabel: "Introductory rate",
  },
];
