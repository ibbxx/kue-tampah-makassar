import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ImageOff } from "lucide-react";
import { supabase, type Article } from "@/lib/supabase";
import { SITE_CONFIG } from "@/lib/constants";
import { LazyImage } from "@/components/ui/lazy-image";
import { seoMeta } from "@/lib/seo";

export const Route = createFileRoute("/_site/artikel/")({
  head: () => {
    const { meta, links } = seoMeta({
      title: "Artikel & Cerita Kue Tradisional",
      description: `Tips, cerita, dan informasi seputar kue tradisional ${SITE_CONFIG.city}. Inspirasi suguhan acara terbaik.`,
      path: "/artikel",
    });
    return { meta, links };
  },
  component: ArticlesPage,
});

function ArticlesPage() {
  const { data: articles } = useQuery({
    queryKey: ["articles"],
    queryFn: async () => {
      const { data } = await supabase
        .from("articles")
        .select("*")
        .eq("published", true)
        .order("created_at", { ascending: false });
      return (data ?? []) as Article[];
    },
  });

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-12 md:px-8 md:pt-32">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-primary md:text-5xl">
          Artikel & Cerita
        </h1>
        <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-muted-foreground md:text-base">
          Inspirasi kue tradisional dan tips suguhan acara.
        </p>
      </div>

      {articles && articles.length > 0 ? (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {articles.map((a) => (
            <Link
              key={a.id}
              to="/artikel/$slug"
              params={{ slug: a.slug }}
              aria-label={`Buka artikel ${a.title}`}
              className="press-card group flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-border bg-card hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md"
            >
              <div className="aspect-video overflow-hidden bg-muted">
                {a.cover_url ? (
                  <LazyImage
                    src={a.cover_url}
                    alt={a.title}
                    draggable={false}
                    className="pointer-events-none h-full w-full origin-center select-none object-cover transition-transform duration-500 ease-out-smooth group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-muted-foreground">
                    <ImageOff className="h-10 w-10" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {new Date(a.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
                <h2 className="mt-2.5 font-display text-xl font-bold leading-snug text-foreground transition-colors duration-200 group-hover:text-primary">
                  {a.title}
                </h2>
                {a.excerpt && (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                    {a.excerpt}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-12 rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
          Belum ada artikel. Pantau terus halaman ini untuk update terbaru.
        </div>
      )}
    </div>
  );
}
