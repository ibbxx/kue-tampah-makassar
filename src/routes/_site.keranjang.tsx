import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  MessageCircle,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { useCart } from "@/lib/cart";
import { formatRupiah } from "@/lib/format";
import { toast } from "sonner";
import { SITE_CONFIG } from "@/lib/constants";
import { buildWhatsAppOrderUrl } from "@/lib/whatsapp";
import { LazyImage } from "@/components/ui/lazy-image";

export const Route = createFileRoute("/_site/keranjang")({
  head: () => ({
    meta: [
      { title: `Keranjang Belanja — ${SITE_CONFIG.name}` },
      {
        name: "description",
        content: "Lihat keranjang belanja dan teruskan pesanan Anda ke WhatsApp.",
      },
    ],
  }),
  component: CartPage,
});

const formSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter"),
  phone: z.string().trim().min(8, "Nomor HP / WhatsApp minimal 8 karakter"),
  notes: z.string().trim().max(500).optional(),
});

type Step = 1 | 2;

const STEP_LABELS = ["Keranjang", "Data & WhatsApp"];

function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);
  const total = useCart((s) => s.total());

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [waUrl, setWaUrl] = useState<string | null>(null);

  const goNext = () => {
    if (items.length === 0) return;
    setStep(2);
  };

  const goBack = () => {
    setWaUrl(null);
    setStep(1);
  };

  const handleSendWhatsApp = () => {
    if (items.length === 0) return;
    const parsed = formSchema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Periksa kembali isian form");
      return;
    }

    const url = buildWhatsAppOrderUrl(items, parsed.data, total);
    setWaUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
    toast.success("Membuka WhatsApp dengan rincian pesanan Anda...");
  };

  const handleClearAfterOrder = () => {
    clear();
    setWaUrl(null);
    setStep(1);
    toast.success("Keranjang telah dikosongkan");
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-32 pb-20 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-muted/50">
          <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold">Keranjang Kosong</h1>
        <p className="mt-2 text-muted-foreground">Yuk pilih kue tampah favorit Anda.</p>
        <Link
          to="/produk"
          className="press-btn mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:opacity-90"
        >
          Lihat Produk
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-12 md:px-8 md:pt-32">
      {/* Stepper */}
      <div className="mb-10">
        <div className="flex items-center justify-center gap-0">
          {STEP_LABELS.map((label, i) => {
            const stepNum = (i + 1) as Step;
            const isCurrent = step === stepNum;
            const isDone = step > stepNum;
            return (
              <div key={label} className="flex items-center">
                {i > 0 && (
                  <div
                    className={`h-0.5 w-12 origin-left transition-colors duration-300 ease-out-expo sm:w-20 ${
                      isDone ? "bg-primary" : "bg-border"
                    }`}
                  />
                )}
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`flex h-10 w-10 origin-center items-center justify-center rounded-full text-sm font-bold transition-all duration-300 ease-spring-press ${
                      isCurrent
                        ? "scale-110 bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                        : isDone
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="h-5 w-5" /> : stepNum}
                  </div>
                  <span
                    className={`text-xs font-medium transition-colors ${
                      isCurrent
                        ? "text-primary"
                        : isDone
                          ? "text-foreground"
                          : "text-muted-foreground"
                    }`}
                  >
                    {label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        {/* Main Content */}
        <div
          key={step}
          className="animate-in fade-in slide-in-from-bottom-3 duration-300 ease-out-expo"
        >
          {step === 1 ? (
            <CartStep items={items} setQty={setQty} remove={remove} />
          ) : (
            <CustomerStep form={form} setForm={setForm} />
          )}
        </div>

        {/* Summary Sidebar */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-display text-xl font-bold">Ringkasan Pesanan</h2>

            <div className="mt-4 max-h-[220px] space-y-2 overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={i.productId} className="flex justify-between text-sm">
                  <span className="mr-2 truncate text-muted-foreground">
                    {i.name} <span className="text-xs">x{i.qty}</span>
                  </span>
                  <span className="whitespace-nowrap font-medium tabular-nums">
                    {formatRupiah(i.price * i.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-lg font-bold">
                <span>Estimasi Total</span>
                <span className="tabular-nums text-primary">{formatRupiah(total)}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Detail pengiriman dan pembayaran akan dibahas langsung dengan admin melalui
                WhatsApp.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={goBack}
                className="press-btn flex flex-1 items-center justify-center gap-2 rounded-full border border-border py-3 font-semibold text-foreground hover:bg-muted"
              >
                <ChevronLeft className="h-4 w-4" />
                Kembali
              </button>
            )}
            {step === 1 ? (
              <button
                type="button"
                onClick={goNext}
                className="press-btn flex flex-1 items-center justify-center gap-2 rounded-full bg-primary py-3 font-semibold text-primary-foreground shadow-lg shadow-primary/25 hover:opacity-90"
              >
                Lanjutkan
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="press-btn flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 font-semibold text-white shadow-lg shadow-[#25D366]/25 hover:bg-[#20b858]"
              >
                <MessageCircle className="h-4 w-4" />
                Pesan via WhatsApp
              </button>
            )}
          </div>

          {step === 2 && waUrl && (
            <div className="animate-in fade-in slide-in-from-bottom-2 space-y-3 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 p-4 text-sm duration-250 ease-out-expo">
              <p className="font-medium text-foreground">Pesanan sudah diteruskan ke WhatsApp.</p>
              <p className="text-xs text-muted-foreground">
                Jika jendela WhatsApp tidak terbuka otomatis, klik tautan di bawah. Setelah pesan
                terkirim, Anda bisa mengosongkan keranjang.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press-btn inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white hover:bg-[#20b858]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Buka WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleClearAfterOrder}
                  className="press-btn inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
                >
                  Kosongkan Keranjang
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Step 1: Cart Items ─────────────── */
function CartStep({
  items,
  setQty,
  remove,
}: {
  items: ReturnType<typeof useCart.getState>["items"];
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
}) {
  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-foreground">
        Keranjang Belanja ({items.length} item)
      </h1>
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="hidden grid-cols-[1fr_120px_140px_120px_40px] items-center gap-4 border-b border-border px-5 py-3 text-xs font-semibold text-muted-foreground md:grid">
          <span>Produk</span>
          <span>Harga</span>
          <span>Jumlah</span>
          <span>Subtotal</span>
          <span></span>
        </div>
        {items.map((i) => (
          <div
            key={i.productId}
            className="grid grid-cols-2 items-center gap-4 border-b border-border px-5 py-4 transition-colors last:border-0 hover:bg-muted/30 md:grid-cols-[1fr_120px_140px_120px_40px]"
          >
            <div className="col-span-2 flex items-center gap-3 md:col-span-1">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {i.image && (
                  <LazyImage src={i.image} alt={i.name} className="h-full w-full object-cover" />
                )}
              </div>
              <div>
                <div className="font-sans text-sm font-semibold leading-snug md:text-base">
                  {i.name}
                </div>
                <div className="text-xs tabular-nums text-muted-foreground md:hidden">
                  {formatRupiah(i.price)}
                </div>
              </div>
            </div>
            <div className="hidden text-sm tabular-nums md:block">{formatRupiah(i.price)}</div>
            <div className="flex w-fit items-center gap-1 rounded-full border border-border px-1 py-1">
              <button
                type="button"
                onClick={() => setQty(i.productId, i.qty - 1)}
                className="press-icon flex h-7 w-7 items-center justify-center rounded-full hover:bg-muted"
                aria-label="Kurangi jumlah"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[2ch] text-center text-sm font-semibold tabular-nums">
                {i.qty}
              </span>
              <button
                type="button"
                onClick={() => setQty(i.productId, i.qty + 1)}
                className="press-icon flex h-7 w-7 items-center justify-center rounded-full hover:bg-muted"
                aria-label="Tambah jumlah"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
            <div className="text-sm font-semibold tabular-nums text-primary">
              {formatRupiah(i.price * i.qty)}
            </div>
            <button
              type="button"
              onClick={() => remove(i.productId)}
              className="press-icon flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              aria-label="Hapus produk"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── Step 2: Customer Info ─────────────── */
function CustomerStep({
  form,
  setForm,
}: {
  form: { name: string; phone: string; notes: string };
  setForm: (f: typeof form) => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Data Pemesan</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Isi data singkat di bawah, lalu lanjutkan ke WhatsApp untuk konfirmasi pesanan.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
        <Field
          label="Nama Lengkap *"
          value={form.name}
          onChange={(v) => setForm({ ...form, name: v })}
          placeholder="Masukkan nama lengkap"
        />
        <Field
          label="Nomor HP / WhatsApp *"
          value={form.phone}
          onChange={(v) => setForm({ ...form, phone: v })}
          placeholder="08xx"
          type="tel"
        />
        <Field
          label="Catatan Pesanan (opsional)"
          value={form.notes}
          onChange={(v) => setForm({ ...form, notes: v })}
          placeholder="Contoh: untuk acara hari Sabtu jam 09.00, minta isi kue manis lebih banyak"
          textarea
        />
      </div>
    </div>
  );
}

/* ─────────────── Shared Field Component ─────────────── */
function Field({
  label,
  value,
  onChange,
  placeholder,
  textarea,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  textarea?: boolean;
  type?: string;
}) {
  const cls =
    "mt-1 w-full rounded-xl border border-border bg-background px-4 py-3 text-sm shadow-sm outline-none transition-all focus:border-primary focus:ring-1 focus:ring-primary/30";
  return (
    <label className="block">
      <span className="text-xs font-semibold text-muted-foreground">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cls}
          rows={3}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cls}
        />
      )}
    </label>
  );
}
