export default function ElegantLoader({ subtitle = "Curating Timeless Indian Tradition" }) {
  return (
    <div
      suppressHydrationWarning
      className="flex min-h-[75vh] w-full flex-col items-center justify-center bg-gradient-to-b from-maroon-950 via-maroon-900 to-maroon-950 px-6 text-center text-ivory-50"
    >
      {/* Ornate Rotating Zari Ring + LSS Crest */}
      <div
        suppressHydrationWarning
        className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32"
      >
        <div
          suppressHydrationWarning
          className="animate-lss-spin absolute inset-0 rounded-full border-2 border-dashed border-gold-400/60"
        />
        <div
          suppressHydrationWarning
          className="absolute inset-2 rounded-full border border-gold-400/25"
        />
        <img
          suppressHydrationWarning
          src="/images/logo.jpeg"
          alt="Lakshmi Saree Sansar Logo"
          className="h-20 w-20 rounded-full border border-gold-400/60 object-cover object-center shadow-royal sm:h-24 sm:w-24"
        />
      </div>

      {/* Brand Title */}
      <p
        suppressHydrationWarning
        className="mt-6 font-serif text-2xl font-medium tracking-[0.14em] text-ivory-50 sm:text-3xl"
      >
        LAKSHMI SAREE SANSAR
      </p>
      <p
        suppressHydrationWarning
        className="mt-1.5 text-xs uppercase tracking-[0.26em] text-gold-300"
      >
        {subtitle}
      </p>

      {/* Golden Silk Progress Bar */}
      <div
        suppressHydrationWarning
        className="mt-6 h-0.5 w-48 overflow-hidden rounded-full bg-gold-400/20 sm:w-56"
      >
        <div
          suppressHydrationWarning
          className="animate-lss-bar h-full w-2/5 rounded-full bg-gradient-to-r from-transparent via-gold-300 to-transparent"
        />
      </div>
    </div>
  );
}
