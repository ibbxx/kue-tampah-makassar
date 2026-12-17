import { Link } from "@tanstack/react-router";
import { ShoppingCart, ImageOff, ArrowUpRight } from "lucide-react";
import { type Product } from "@/lib/supabase";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { LazyImage } from "@/components/ui/lazy-image";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter,
} from "@/components/ui/dialog";

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const [open, setOpen] = useState(false);

  const images = product.image_url ? product.image_url.split(",").filter(Boolean) : [];
  const firstImage = images[0] ?? null;
  const outOfStock = product.stock <= 0;

  const handleAdd = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (outOfStock) {
      toast.error("Stok habis");
      return;
    }
    add({
      productId: product.id,
      name: product.name,
      price: Number(product.price),
      image: firstImage,
    });
    toast.success(`${product.name} ditambahkan ke keranjang`);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="press-card group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-left hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md">
        <DialogTrigger asChild>
          <button
            type="button"
            className="flex flex-1 flex-col text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-muted">
              {firstImage ? (
                <LazyImage
                  src={firstImage}
                  alt={product.name}
                  className="h-full w-full origin-center object-cover transition-transform duration-500 ease-out-smooth group-hover:scale-[1.04]"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <ImageOff className="h-10 w-10" />
                </div>
              )}
              {product.badge && (
                <span
                  className={cn(
                    "absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-normal text-primary-foreground shadow-sm md:left-3 md:top-3",
                    product.badge.toLowerCase().includes("baru") ? "bg-accent" : "bg-primary",
                  )}
                >
                  {product.badge}
                </span>
              )}
              {outOfStock && (
                <span className="absolute right-2.5 top-2.5 rounded-full bg-background/90 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground backdrop-blur-sm md:right-3 md:top-3">
                  Stok habis
                </span>
              )}
            </div>

            <div className="flex w-full flex-1 flex-col px-3.5 pt-3.5 pb-1 md:px-4 md:pt-4">
              <h3 className="font-sans text-[15px] font-semibold leading-snug tracking-normal text-foreground line-clamp-2 md:text-base">
                {product.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {product.description ?? "Kue tradisional pilihan"}
              </p>
            </div>
          </button>
        </DialogTrigger>

        <div className="mt-auto flex items-center justify-between gap-2 px-3.5 pt-2 pb-3.5 md:px-4 md:pb-4">
          <span className="font-sans text-base font-bold tracking-tight tabular-nums text-primary md:text-lg">
            {formatRupiah(Number(product.price))}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={outOfStock}
            className="press-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            aria-label={`Tambah ${product.name} ke keranjang`}
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>

      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="font-display text-2xl font-bold leading-tight tracking-tight md:text-[28px]">
            {product.name}
          </DialogTitle>
          <DialogDescription asChild>
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="font-sans text-lg font-bold tabular-nums text-primary md:text-xl">
                {formatRupiah(Number(product.price))}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {outOfStock ? "Stok habis" : `Stok: ${product.stock} porsi`}
              </span>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
            {firstImage ? (
              <>
                <LazyImage
                  src={firstImage}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
                {images.length > 1 && (
                  <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/65 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-sm">
                    +{images.length - 1} foto lain
                  </span>
                )}
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                <ImageOff className="h-10 w-10" />
              </div>
            )}
          </div>
          <p className="max-w-[52ch] text-sm leading-relaxed text-foreground/80">
            {product.description ??
              "Berisi aneka kue tradisional terbaik dengan bahan berkualitas dan cita rasa autentik."}
          </p>
        </div>

        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/produk/$slug"
            params={{ slug: product.slug }}
            onClick={() => setOpen(false)}
            className="press-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground/80 hover:bg-muted hover:text-foreground"
          >
            Detail Penuh
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => handleAdd()}
            className="press-btn flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-accent-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock ? "Stok Habis" : "Tambah ke Keranjang"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
