import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { ShoppingCart, Menu, X, Search } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/constants";

const links = [
  { to: "/", label: "Beranda" },
  { to: "/produk", label: "Produk" },
  { to: "/tentang", label: "Tentang Kami" },
  { to: "/artikel", label: "Blog" },
  { to: "/kontak", label: "Kontak" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const count = useCart((s) => s.count());
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isSolid = path !== "/" || scrolled || hovered || open || searchOpen;

  return (
    <header
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "fixed top-0 z-40 w-full transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300 ease-in-out-soft",
        isSolid
          ? "border-b border-border/40 bg-background/95 backdrop-blur shadow-sm supports-[backdrop-filter]:bg-background/60"
          : "border-b-transparent bg-transparent",
      )}
    >
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        <Link to="/" className="flex items-center">
          <img
            src={SITE_CONFIG.logo}
            alt={SITE_CONFIG.name}
            className="h-16 object-contain md:h-24"
            onError={(e) => {
              e.currentTarget.style.display = "none";
              e.currentTarget.parentElement
                ?.querySelector(".logo-fallback")
                ?.classList.remove("hidden");
            }}
          />
          <div className="logo-fallback hidden flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-display text-lg font-bold">
            {SITE_CONFIG.shortName.charAt(0)}
          </div>
        </Link>

        <nav className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-8 md:flex">
          {links.map((l) => {
            const active = l.to === "/" ? path === "/" : path.startsWith(l.to);
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  "text-[15px] transition-colors",
                  isSolid ? "hover:text-primary" : "hover:text-white",
                  active
                    ? isSolid
                      ? "text-primary font-bold"
                      : "text-white font-bold"
                    : isSolid
                      ? "text-foreground font-medium"
                      : "text-white/80 font-medium",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className={cn(
              "hidden origin-right md:flex items-center overflow-hidden rounded-full transition-[width,background-color,box-shadow] duration-300 ease-out-expo",
              searchOpen
                ? isSolid
                  ? "w-48 bg-muted shadow-inner ring-1 ring-border"
                  : "w-48 bg-white/10 backdrop-blur shadow-inner ring-1 ring-white/20"
                : "w-9",
            )}
          >
            <button
              onClick={() => {
                if (searchOpen) {
                  if (searchQuery.trim()) {
                    navigate({ to: "/produk", search: { q: searchQuery } });
                    setSearchOpen(false);
                    setSearchQuery("");
                  } else {
                    setSearchOpen(false);
                  }
                } else {
                  setSearchOpen(true);
                }
              }}
              className={cn(
                "press-icon group z-10 flex h-9 min-w-9 items-center justify-center rounded-full hover:shadow-sm",
                isSolid
                  ? "text-foreground/70 hover:bg-primary/10 hover:text-primary"
                  : "text-white/80 hover:bg-white/20 hover:text-white",
              )}
              aria-label="Cari produk"
            >
              <Search className="h-4 w-4 transition-transform duration-200 ease-out-smooth group-hover:scale-110" />
            </button>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  navigate({ to: "/produk", search: { q: searchQuery } });
                  setSearchOpen(false);
                  setSearchQuery("");
                }
              }}
              placeholder="Cari..."
              className={cn(
                "h-9 bg-transparent text-sm outline-none transition-all duration-300",
                isSolid
                  ? "text-foreground placeholder-muted-foreground"
                  : "text-white placeholder-white/50",
                searchOpen ? "w-full px-2 opacity-100" : "w-0 px-0 opacity-0",
              )}
            />
          </div>
          <Link
            to="/keranjang"
            className={cn(
              "press-icon relative inline-flex h-9 w-9 items-center justify-center rounded-full",
              isSolid
                ? "bg-muted text-foreground/80 hover:bg-primary hover:text-primary-foreground"
                : "bg-white/10 text-white hover:bg-white hover:text-black",
            )}
            aria-label="Keranjang"
          >
            <ShoppingCart className="h-4 w-4" />
            {count > 0 && (
              <span
                key={count}
                className="animate-badge-pop origin-center absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
              >
                {count}
              </span>
            )}
          </Link>
          <button
            onClick={() => setOpen((v) => !v)}
            className={cn(
              "press-icon inline-flex h-9 w-9 items-center justify-center rounded-full md:hidden",
              isSolid
                ? "text-foreground/70 hover:bg-muted"
                : "text-white/80 hover:bg-white/10 hover:text-white",
            )}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <nav
        aria-hidden={!open}
        className={cn(
          "grid origin-top border-border bg-background transition-[grid-template-rows,opacity] duration-300 ease-out-expo md:hidden",
          open
            ? "grid-rows-[1fr] border-t opacity-100"
            : "pointer-events-none grid-rows-[0fr] border-t-0 opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-0.5 px-4 py-3">
            {links.map((l) => {
              const active = l.to === "/" ? path === "/" : path.startsWith(l.to);
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  tabIndex={open ? 0 : -1}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "press-btn rounded-md px-2.5 py-2 text-sm font-medium",
                    active ? "bg-primary/10 text-primary" : "text-foreground/80 hover:bg-muted",
                  )}
                >
                  {l.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
