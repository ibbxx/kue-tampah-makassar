import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Truck,
  Package,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { supabase, type Product, type Category, type HomepageHero } from "@/lib/supabase";
import { ProductCard } from "@/components/site/ProductCard";
import { useState, useEffect, useCallback } from "react";
import { SITE_CONFIG, SOCIAL_LINKS } from "@/lib/constants";
import { LazyImage } from "@/components/ui/lazy-image";
import { seoMeta, localBusinessJsonLd, webSiteJsonLd, faqJsonLd } from "@/lib/seo";

export const Route = createFileRoute("/_site/")({
  head: () => {
    const { meta, links } = seoMeta({
      title: "Toko Kue Tradisional & Kue Tampah Makassar",
      description: `Toko kue tradisional terbaik di Makassar. Pesan aneka kue tampah makassar, jajanan pasar, dan suguhan acara di ${SITE_CONFIG.addressShort}. Halal, fresh, custom isi.`,
      path: "/",
    });
    return { meta, links };
  },
  component: HomePage,
});

const features = [
  { icon: ShieldCheck, title: "Bahan Berkualitas", desc: "Dipilih dengan teliti" },
  { icon: Sparkles, title: "100% Halal", desc: "Aman dan terpercaya" },
  { icon: Truck, title: "Pengiriman Cepat", desc: "Sampai tepat waktu" },
  { icon: Package, title: "Packing Aman", desc: "Rapi & higienis" },
];

const testimonials = [
  {
    name: "Siti Nurhaliza",
    text: "Kuenya enak, segar, dan cantik. Pelayanan ramah dan pengiriman tepat waktu. Pasti langganan lagi!",
  },
  {
    name: "Andi Pratama",
    text: "Cocok untuk acara keluarga. Semua tamu suka rasanya. Tampahnya juga cantik dan rapi.",
  },
  {
    name: "Dewi Kartika",
    text: "Variasinya banyak dan rasanya nampol. Harga sesuai kualitas. Recommended!",
  },
];

const faqs = [
  {
    q: "Berapa minimal pemesanan paket kue tampah?",
    a: "Minimal pemesanan 1 paket Tampah Mini. Untuk acara besar (>50 orang) sebaiknya pesan H-2 hari.",
  },
  {
    q: "Apakah isi tampah bisa dicustom?",
    a: "Bisa. Anda bisa request kombinasi kue tradisional, snack gurih, atau kue manis sesuai budget dan jumlah tamu.",
  },
  {
    q: "Area pengiriman?",
    a: `Seluruh kota ${SITE_CONFIG.city} dan sekitarnya. Ongkir disesuaikan jarak dari outlet ${SITE_CONFIG.addressShort}.`,
  },
  {
    q: "Apakah produk halal?",
    a: "Iya, seluruh kue dan bahan baku 100% halal.",
  },
];

const defaultHero: HomepageHero = {
  id: "home",
  eyebrow: "Kue Tradisional, Rasa Istimewa",
  title: `${SITE_CONFIG.shortName} Khas`,
  highlight_text: SITE_CONFIG.city,
  description:
    "Aneka kue tradisional dibuat dengan bahan berkualitas dan cinta — siap memeriahkan momen spesial keluarga Anda.",
  primary_button_label: "Belanja Sekarang",
  primary_button_url: "/produk",
  secondary_button_label: "Lihat Produk",
  secondary_button_url: "/produk",
  image_url: null,
  image_alt: "Aneka kue tampah khas Makassar",
  is_active: true,
  updated_at: "",
};

function HomePage() {
  const { data: heroContent } = useQuery({
    queryKey: ["homepage-hero"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("homepage_hero")
        .select("*")
        .eq("id", "home")
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      return data as HomepageHero | null;
    },
  });

  const { data: featured } = useQuery({
    queryKey: ["products", "featured"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .eq("is_featured", true)
        .limit(8);
      return (data ?? []) as Product[];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("*");
      return (data ?? []) as Category[];
    },
  });

  const hero = heroContent ?? defaultHero;
  const heroImages = hero.image_url ? hero.image_url.split(",").filter(Boolean) : [];
  const [currentHeroImage, setCurrentHeroImage] = useState(0);

  const nextSlide = useCallback(
    () => setCurrentHeroImage((prev) => (prev + 1) % heroImages.length),
    [heroImages.length],
  );
  const prevSlide = () =>
    setCurrentHeroImage((prev) => (prev - 1 + heroImages.length) % heroImages.length);

  useEffect(() => {
    if (heroImages.length > 1) {
      const interval = setInterval(nextSlide, 5000);
      return () => clearInterval(interval);
    }
  }, [heroImages.length, nextSlide]);

  return (
    <div>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: localBusinessJsonLd() }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: webSiteJsonLd() }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: faqJsonLd(faqs) }}
      />

      {/* HERO */}
      <section className="relative flex min-h-[90vh] items-center overflow-hidden md:min-h-screen">
        {/* Fullscreen Image Background */}
        <div className="absolute inset-0 z-0 bg-zinc-950">
          {heroImages.length > 0 ? (
            heroImages.map((img, i) => (
              <img
                key={i}
                src={img}
                alt={`${hero.image_alt} ${i + 1}`}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out-soft ${i === currentHeroImage ? "opacity-100" : "opacity-0"}`}
              />
            ))
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/20 via-zinc-900 to-zinc-950">
              <div className="font-display text-8xl font-bold text-white/5">
                {SITE_CONFIG.shortName}
              </div>
            </div>
          )}
          {/* Overlay to ensure text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/30" />
        </div>

        {/* Manual Controls */}
        {heroImages.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              className="press-icon absolute left-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/20 text-white/70 backdrop-blur-md hover:bg-black/40 hover:text-white md:h-14 md:w-14"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="h-6 w-6 md:h-8 md:w-8" />
            </button>
            <button
              onClick={nextSlide}
              className="press-icon absolute right-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/20 text-white/70 backdrop-blur-md hover:bg-black/40 hover:text-white md:h-14 md:w-14"
              aria-label="Next Slide"
            >
              <ChevronRight className="h-6 w-6 md:h-8 md:w-8" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-8 left-0 right-0 z-20 flex justify-center gap-2">
              {heroImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentHeroImage(i)}
                  className={`h-2 origin-center rounded-full transition-all duration-300 ease-out-expo ${i === currentHeroImage ? "w-8 bg-primary" : "w-2 bg-white/50 hover:bg-white/80"}`}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {/* Hero Content */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-24 pb-12 md:px-8">
          <div className="max-w-2xl text-white">
            <p
              style={{ animationDelay: "0ms" }}
              className="animate-hero-enter font-sans text-xs font-semibold tracking-wider text-white/85 drop-shadow-sm md:text-sm"
            >
              {hero.eyebrow}
            </p>
            <h1
              style={{ animationDelay: "80ms" }}
              className="animate-hero-enter mt-2.5 font-display text-4xl font-bold leading-[1.06] drop-shadow-lg sm:text-5xl md:text-6xl lg:text-7xl"
            >
              {hero.title} <br /> <span className="text-primary">{hero.highlight_text}</span>
            </h1>
            <p
              style={{ animationDelay: "160ms" }}
              className="animate-hero-enter mt-5 max-w-[54ch] text-base leading-relaxed text-zinc-200 drop-shadow-md md:text-lg"
            >
              {hero.description}
            </p>
            <div
              style={{ animationDelay: "240ms" }}
              className="animate-hero-enter mt-8 flex flex-wrap gap-3.5"
            >
              <HeroAction href={hero.primary_button_url} variant="primary">
                {hero.primary_button_label} <ArrowRight className="h-4 w-4" />
              </HeroAction>
              <HeroAction href={hero.secondary_button_url} variant="secondary">
                {hero.secondary_button_label}
              </HeroAction>
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <div className="border-b border-border bg-background/50 backdrop-blur-sm">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-7 sm:grid-cols-2 md:grid-cols-4 md:px-8">
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent shadow-sm">
                <f.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-sans text-sm font-semibold text-foreground">{f.title}</div>
                <div className="text-xs leading-snug text-muted-foreground">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-primary md:text-4xl">
              Kategori Populer
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground md:text-base">
              Pilih kategori suguhan sesuai kebutuhan acara Anda.
            </p>
          </div>
          <Link
            to="/produk"
            className="hidden items-center gap-1.5 text-sm font-semibold text-primary hover:underline md:inline-flex"
          >
            Semua kategori
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {(categories ?? []).slice(0, 4).map((c) => (
            <Link
              key={c.id}
              to="/produk"
              search={{ kategori: c.slug }}
              className="press-card group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-secondary to-muted">
                {c.image_url ? (
                  <LazyImage
                    src={c.image_url}
                    alt={c.name}
                    className="h-full w-full origin-center object-cover transition-transform duration-500 ease-out-smooth group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-4xl text-primary/30">
                    {c.name.charAt(0)}
                  </div>
                )}
              </div>
              <div className="p-3.5 md:p-4">
                <h3 className="font-sans text-[15px] font-semibold leading-snug text-foreground md:text-base">
                  {c.name}
                </h3>
                {c.description && (
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{c.description}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="bg-secondary/40 py-14 md:py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-primary md:text-4xl">
                Produk Unggulan
              </h2>
              <p className="mt-1.5 text-sm text-muted-foreground md:text-base">
                Pilihan terbaik untuk momen spesial Anda.
              </p>
            </div>
            <Link
              to="/produk"
              className="hidden items-center gap-1.5 text-sm font-semibold text-primary hover:underline md:inline-flex"
            >
              Lihat semua
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {featured && featured.length > 0 ? (
            <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-4 md:gap-5">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-background p-10 text-center text-muted-foreground">
              Belum ada produk unggulan. Admin sedang menyiapkan menu terbaik untuk Anda.
            </div>
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-16">
        <div className="text-center">
          <h2 className="font-display text-3xl font-bold text-primary md:text-4xl">
            Apa Kata Pelanggan Kami
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground md:text-base">
            Kepuasan Anda adalah kebahagiaan kami.
          </p>
        </div>
        <div className="mt-9 grid gap-5 md:grid-cols-3 md:gap-6">
          {testimonials.map((t) => (
            <div
              key={t.name}
              className="flex h-full flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-shadow duration-200 hover:shadow-sm"
            >
              <p className="text-sm leading-relaxed text-foreground/85">“{t.text}”</p>
              <div className="mt-5 flex items-center gap-3 border-t border-border/60 pt-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 font-sans text-sm font-bold text-primary">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <div className="font-sans text-sm font-semibold text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground">Pelanggan</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-secondary/40 py-14 md:py-16">
        <div className="mx-auto max-w-2xl px-4 md:px-8">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-primary md:text-4xl">
              Pertanyaan yang Sering Ditanya
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground md:text-base">
              Informasi seputar pemesanan, isi tampah, dan pengantaran.
            </p>
          </div>
          <div className="mt-8 space-y-3">
            {faqs.map((f, i) => (
              <FaqItem key={i} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary/70 p-10 text-primary-foreground md:p-16">
          <div className="md:max-w-xl">
            <h2 className="font-display text-3xl font-bold md:text-4xl">
              Siap memesan untuk acara Anda?
            </h2>
            <p className="mt-3 opacity-90">
              Hubungi kami sekarang dan dapatkan paket suguhan terbaik untuk tamu istimewa.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/produk"
                className="press-btn inline-flex rounded-full bg-background px-6 py-3 text-sm font-semibold text-primary hover:opacity-90"
              >
                Lihat Katalog
              </Link>
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener"
                className="press-btn inline-flex rounded-full border-2 border-background px-6 py-3 text-sm font-semibold text-background hover:bg-background hover:text-primary"
              >
                Chat WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function HeroAction({
  href,
  variant,
  children,
}: {
  href: string;
  variant: "primary" | "secondary";
  children: React.ReactNode;
}) {
  const className =
    variant === "primary"
      ? "press-btn inline-flex items-center gap-2 rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-foreground shadow-sm hover:opacity-90"
      : "press-btn inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-black/10 backdrop-blur-sm px-8 py-3 text-sm font-semibold text-white shadow-sm hover:border-white hover:bg-white hover:text-black";

  if (href.startsWith("/")) {
    return (
      <Link to={href as never} className={className}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background transition-colors duration-200 hover:border-primary/30">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="press-btn flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-sans text-sm font-semibold text-foreground md:text-base"
      >
        {q}
        <ChevronDown
          className={`h-5 w-5 shrink-0 origin-center text-primary transition-transform duration-250 ease-out-smooth ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`grid origin-top transition-[grid-template-rows,opacity] duration-250 ease-out-smooth ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-4 text-sm leading-relaxed text-muted-foreground">{a}</div>
        </div>
      </div>
    </div>
  );
}
