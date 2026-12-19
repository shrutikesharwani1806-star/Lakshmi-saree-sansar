export default function LocalBusinessSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "Lakshmi Saree Sansar",
    url: "https://www.lakshmisareesansar.com/",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Shraja Mall, Near NDC College",
      addressLocality: "Burhar",
      addressRegion: "Madhya Pradesh",
      postalCode: "484110",
      addressCountry: "IN",
    },
  };

  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
      }}
    />
  );
}
