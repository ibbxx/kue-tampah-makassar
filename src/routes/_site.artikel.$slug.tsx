import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, ChevronRight, ArrowLeft } from "lucide-react";
import { supabase, type Article } from "@/lib/supabase";
import { LazyImage } from "@/components/ui/lazy-image";
import { seoMeta, articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { SITE_CONFIG } from "@/lib/constants";

export const Route = createFileRoute("/_site/artikel/$slug")({
  loader: async ({ params }) => {
    const { data } = await supabase
      .from("articles")
      .select("*")
      .eq("slug", params.slug)
      .maybeSingle();
    return { article: (data as Article | null) ?? null };
  },
  head: ({ loaderData }) => {
    const article = loaderData?.article;
    if (!article) {
      return {
        meta: [{ title: `Artikel Tidak Ditemukan — ${SITE_CONFIG.name}` }],
      };
    }
    const { meta, links } = seoMeta({
      title: article.title,
      description:
        article.excerpt ??
        `Baca artikel "${article.title}" di ${SITE_CONFIG.name}.`,
      path: `/artikel/${article.slug}`,
      ogImage: article.cover_url ?? undefined,
      ogType: "article",
    });
    return { meta, links };
  },
  component: ArticleDetail,
});

function ArticleDetail() {
  const { slug } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const { data: article, isLoading } = useQuery({
    queryKey: ["article", slug],
    queryFn: async () => {
      const { data } = await supabase.from("articles").select("*").eq("slug", slug).maybeSingle();
      return data as Article | null;
    },
    initialData: loaderData?.article ?? undefined,
  });

  if (isLoading)
    return <div className="pt-32 pb-20 text-center text-muted-foreground">Memuat...</div>;
  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-32 pb-20 text-center">
        <h1 className="font-display text-3xl">Artikel tidak ditemukan</h1>
        <Link
          to="/artikel"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke artikel
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-[68ch] px-4 pt-28 pb-14 md:px-8 md:pt-32">
      {/* Article JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: articleJsonLd(article) }}
      />
      {/* Breadcrumb JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: breadcrumbJsonLd([
            { name: "Beranda", path: "/" },
            { name: "Artikel", path: "/artikel" },
            { name: article.title, path: `/artikel/${article.slug}` },
          ]),
        }}
      />

      <nav className="flex items-center gap-1 text-xs text-muted-foreground">
        <Link to="/" className="hover:text-primary">
          Beranda
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/artikel" className="hover:text-primary">
          Artikel
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="line-clamp-1 text-foreground">{article.title}</span>
      </nav>

      <h1 className="mt-6 font-display text-3xl font-bold leading-[1.12] text-foreground md:text-5xl">
        {article.title}
      </h1>
      <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4" />
        {new Date(article.created_at).toLocaleDateString("id-ID", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
      </div>

      {article.cover_url && (
        <div className="mt-7 overflow-hidden rounded-2xl border border-border">
          <LazyImage src={article.cover_url} alt={article.title} className="w-full object-cover" />
        </div>
      )}

      {article.excerpt && (
        <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
          {article.excerpt}
        </p>
      )}
      <div
        className="prose prose-neutral mt-6 max-w-none text-foreground/85 prose-headings:font-display prose-p:leading-[1.75] prose-li:leading-[1.7]"
        dangerouslySetInnerHTML={{ __html: article.content ?? "" }}
      />
    </article>
  );
}
