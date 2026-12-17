import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  Boxes,
  Newspaper,
  Mail,
  AlertTriangle,
  ArrowRight,
  Image as ImageIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: async () => {
      const [products, lowStock, articles, messages] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }).lte("stock", 5),
        supabase.from("articles").select("id", { count: "exact", head: true }),
        supabase
          .from("contact_messages")
          .select("id", { count: "exact", head: true })
          .eq("is_read", false),
      ]);

      return {
        products: products.count ?? 0,
        lowStock: lowStock.count ?? 0,
        articles: articles.count ?? 0,
        unreadMessages: messages.count ?? 0,
      };
    },
  });

  const cards = [
    {
      label: "Total Produk",
      value: stats?.products ?? 0,
      icon: Package,
      color: "bg-primary/10 text-primary",
      borderColor: "border-primary/20",
      to: "/admin/produk",
    },
    {
      label: "Stok Rendah (≤ 5)",
      value: stats?.lowStock ?? 0,
      icon: AlertTriangle,
      color: "bg-destructive/10 text-destructive",
      borderColor: "border-destructive/20",
      to: "/admin/stok",
    },
    {
      label: "Total Artikel",
      value: stats?.articles ?? 0,
      icon: Newspaper,
      color: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      borderColor: "border-blue-500/20",
      to: "/admin/artikel",
    },
    {
      label: "Pesan Belum Dibaca",
      value: stats?.unreadMessages ?? 0,
      icon: Mail,
      color: "bg-purple-500/10 text-purple-600 dark:text-purple-400",
      borderColor: "border-purple-500/20",
      to: "/admin/pesan",
    },
  ] as const;

  const quickActions = [
    {
      title: "Kelola Produk",
      desc: "Tambah, edit harga, kategori, atau nonaktifkan menu.",
      icon: Package,
      to: "/admin/produk",
    },
    {
      title: "Perbarui Stok",
      desc: "Ubah stok harian produk dengan cepat.",
      icon: Boxes,
      to: "/admin/stok",
    },
    {
      title: "Atur Hero Beranda",
      desc: "Sesuaikan banner utama dan tombol CTA di beranda.",
      icon: ImageIcon,
      to: "/admin/hero",
    },
    {
      title: "Cek Pesan Kontak",
      desc: "Baca dan kelola pesan yang masuk dari pengunjung.",
      icon: Mail,
      to: "/admin/pesan",
    },
  ] as const;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="font-display text-3xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Ringkasan katalog dan konten toko Anda</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className={cn(
              "rounded-2xl border bg-card p-5 transition-all hover:shadow-md",
              c.borderColor,
            )}
          >
            <div
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`}
            >
              <c.icon className="h-5 w-5" />
            </div>
            <div className="mt-3 text-3xl font-bold">{c.value}</div>
            <div className="text-xs text-muted-foreground">{c.label}</div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="font-display text-xl font-bold">Akses Cepat</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="group flex items-center justify-between rounded-xl border border-border p-4 transition-all hover:border-primary/40 hover:bg-muted/40"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
                  <action.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold text-foreground">{action.title}</div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{action.desc}</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
