import { removalItems } from "@/app/content/removal";
import { services } from "@/app/content/services";
import { siteConfig } from "@/app/content/site";
import { getSiteUrl } from "@/app/lib/site-url";

const BASE_URL = getSiteUrl();

export function buildJsonLd() {
  const offers = [
    ...services.map((service) => ({
      "@type": "Offer",
      name: service.name,
      ...(service.startingPrice !== undefined
        ? {
            priceSpecification: {
              "@type": "PriceSpecification",
              minPrice: service.startingPrice,
              priceCurrency: "PHP",
            },
          }
        : {}),
    })),
    ...removalItems.map((item) => ({
      "@type": "Offer",
      name: `Removal — ${item.label}`,
      price: item.price,
      priceCurrency: "PHP",
    })),
  ];

  return {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: siteConfig.name,
    description: siteConfig.description,
    url: BASE_URL,
    image: `${BASE_URL}/opengraph-image.png`,
    ...(siteConfig.location
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: siteConfig.location,
            addressLocality: "Biñan City",
            addressRegion: "Laguna",
            postalCode: "4024",
            addressCountry: "PH",
          },
        }
      : {}),
    ...(siteConfig.socials.length > 0
      ? { sameAs: siteConfig.socials.map((s) => s.href) }
      : {}),
    makesOffer: offers,
  };
}
