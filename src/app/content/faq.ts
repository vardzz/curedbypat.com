import type { FaqItem } from "@/app/lib/types";

export const faqItems: FaqItem[] = [
  {
    id: "pricing-decided",
    question: "How is pricing decided?",
    answer:
      "All listed prices are starting rates for a plain set. Your final price depends on nail length, design complexity, and any add-ons, and is confirmed before your appointment.",
  },
  {
    id: "removal-notice",
    question: "Do I need to tell you about removal?",
    answer:
      "Yes. Removal must be declared in advance so enough time is allotted for your appointment. Removal is ₱250 for Cured by Pat's work and ₱350 for foreign work.",
  },
  {
    id: "custom-design-quote",
    question: "How do I get a quote for custom designs?",
    answer:
      "Send your inspiration photo when booking. Custom designs are individually quoted based on length, complexity, and add-ons.",
  },
];
