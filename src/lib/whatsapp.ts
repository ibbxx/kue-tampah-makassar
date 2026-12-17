import type { CartItem } from "@/lib/cart";
import { SITE_CONFIG } from "@/lib/constants";
import { formatRupiah } from "@/lib/supabase";

export type WhatsAppOrderCustomer = {
  name: string;
  phone: string;
  notes?: string;
};

/** Build a formatted WhatsApp message summarizing the cart items and customer info. */
export function buildWhatsAppOrderMessage(
  items: CartItem[],
  customer: WhatsAppOrderCustomer,
  total: number,
): string {
  const itemLines = items.map(
    (item, idx) => `${idx + 1}. ${item.name} x${item.qty} — ${formatRupiah(item.price * item.qty)}`,
  );

  const lines: string[] = [
    `Halo ${SITE_CONFIG.name}, saya ingin memesan:`,
    "",
    "*Daftar Pesanan:*",
    ...itemLines,
    "",
    `*Estimasi Total Produk:* ${formatRupiah(total)}`,
    "",
    "*Data Pemesan:*",
    `- Nama: ${customer.name}`,
    `- No. HP/WA: ${customer.phone}`,
  ];

  const trimmedNotes = customer.notes?.trim();
  if (trimmedNotes) {
    lines.push(`- Catatan: ${trimmedNotes}`);
  }

  lines.push("", "Mohon informasi ketersediaan, pengiriman, dan pembayarannya. Terima kasih!");

  return lines.join("\n");
}

/** Generate a `wa.me` deep link containing the URL-encoded cart order message. */
export function buildWhatsAppOrderUrl(
  items: CartItem[],
  customer: WhatsAppOrderCustomer,
  total: number,
): string {
  const message = buildWhatsAppOrderMessage(items, customer, total);
  return `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
}
