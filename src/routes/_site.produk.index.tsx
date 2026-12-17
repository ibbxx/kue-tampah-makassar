import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowLeft } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { z } from "zod";
import { supabase, type Product, type Category } from "@/lib/supabase";
import { ProductCard } from "@/components/site/ProductCard";
import { SITE_CONFIG } from "@/lib/constants";
import { seoMeta } from "@/lib/seo";

const search = z.object({
  q: z.string().optional(),
  kategori: z.string().optional(),
});

export const Route = createFileRoute("/_site/produk/")({
  validateSearch: search,
  head: () => {
    const { meta, links } = seoMeta({
      title: "Produk Kue Tampah & Jajanan Pasar",
      description: `Katalog lengkap kue tampah, jajanan pasar, dan suguhan acara khas ${SITE_CONFIG.city}. Pilih favorit Anda dan pesan sekarang!`,
      path: "/produk",
    });
    return { meta, links };
  },
  component: ProductsPage,
});

function ProductsPage() {
  const { q, kategori } = Route.useSearch();
  const navigate = useNavigate();
  const [query, setQuery] = useState(q ?? "");
  const resultsRef = useRef<HTMLDivElement>(null);

  const selectCategory = (slug?: string) => {
    navigate({
      to: "/produk",
      search: {
        q: query || undefined,
        kategori: slug,
      },
      replace: true,
    });

    if (typeof window !== "undefined" && resultsRef.current) {
      const top = resultsRef.current.getBoundingClientRect().top + window.scrollY - 128;
      if (window.scrollY > top) {
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    }
  };

  const { data: products } = useQuery({
    queryKey: ["products", "all"],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });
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

  const filtered = useMemo(() => {
    let list = products ?? [];
    if (kategori) {
      const cat = (categories ?? []).find((c) => c.slug === kategori);
      if (cat) list = list.filter((p) => p.category_id === cat.id);
    }
    if (query) {
      const t = query.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(t) || (p.description ?? "").toLowerCase().includes(t),
      );
    }
    return list;
  }, [products, categories, query, kategori]);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-12 md:px-8 md:pt-32">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-primary md:text-5xl">Produk Kami</h1>
        <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground md:text-base">
          Temukan aneka kue tampah terbaik untuk setiap momen spesial Anda.
        </p>
      </div>

      <div className="mt-6 grid gap-3 md:mt-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate({
              to: "/produk",
              search: {
                q: query || undefined,
                kategori: kategori || undefined,
              },
              replace: true,
            });
          }}
          className="group relative w-full md:max-w-md"
        >
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-all duration-300 group-focus-within:scale-110 group-focus-within:text-primary" />
          <input
            value={query}
            onChange={(e) => {
              const val = e.target.value;
              setQuery(val);
              navigate({
                to: "/produk",
                search: {
                  q: val || undefined,
                  kategori: kategori || undefined,
                },
                replace: true,
              });
            }}
            placeholder="Cari kue tampah..."
            className="peer h-10 w-full rounded-full border border-border bg-background pl-10 pr-4 text-sm outline-none transition-all duration-300 focus:border-primary focus:shadow-[0_0_15px_rgba(var(--primary),0.2)] focus:ring-2 focus:ring-primary/20 md:h-11"
          />
        </form>

        <div className="sticky top-16 z-30 -mx-4 border-b border-border/40 bg-background/95 px-4 py-2 backdrop-blur-md md:static md:z-auto md:mx-0 md:border-b-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
          <div className="flex flex-nowrap items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:py-0">
            <FilterPill active={!kategori} onClick={() => selectCategory(undefined)}>
              Semua
            </FilterPill>
            {(categories ?? []).map((c) => (
              <FilterPill
                key={c.id}
                active={kategori === c.slug}
                onClick={() => selectCategory(c.slug)}
              >
                {c.name}
              </FilterPill>
            ))}
          </div>
        </div>

        <div ref={resultsRef} className="md:col-span-2">
          {products && (
            <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>Menampilkan {filtered.length} menu</span>
              {kategori && (
                <button
                  type="button"
                  onClick={() => selectCategory(undefined)}
                  className="font-medium text-primary hover:underline"
                >
                  Reset kategori
                </button>
              )}
            </div>
          )}
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-4 md:gap-5">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground md:mt-8 md:p-12">
              {products && products.length > 0
                ? "Tidak ada produk yang cocok dengan pencarian Anda."
                : "Belum ada produk. Admin sedang menyiapkan menu terbaik."}
              <div className="mt-4">
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Kembali ke beranda
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterPill({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`press-btn relative shrink-0 overflow-hidden whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-medium md:px-5 md:py-2 md:text-sm md:hover:-translate-y-0.5 md:hover:shadow-md ${
        active
          ? "border-primary bg-primary text-primary-foreground shadow-sm"
          : "border-border bg-background text-foreground/75 hover:border-primary/50 hover:text-foreground"
      }`}
    >
      <span className="relative z-10 pointer-events-none">{children}</span>
      {active && (
        <span className="absolute inset-0 -z-10 animate-[pulse_2s_ease-in-out_infinite] bg-white/10 blur-sm pointer-events-none" />
      )}
    </button>
  );
}
