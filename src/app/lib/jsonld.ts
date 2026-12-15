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
            streetAddress:
              "17 Cooperation St., B37 L3, Jubilation Enclave - North",
            addressLocality: "Biñan",
            addressRegion: "Laguna",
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
