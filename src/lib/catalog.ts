import design from "@/assets/design.asset.json";
import code from "@/assets/code.asset.json";
import marketing from "@/assets/marketing.asset.json";
import business from "@/assets/business.asset.json";
import learning from "@/assets/learning.asset.json";
import type { Database } from "@/integrations/supabase/types";

export type Course = Database["public"]["Tables"]["courses"]["Row"];
export const heroImage = learning.url;
const images: Record<string, string> = { design: design.url, code: code.url, marketing: marketing.url, business: business.url };
export const courseImage = (key: string) => images[key] ?? design.url;
export const formatPrice = (cents: number, currency = "TZS") => cents === 0 ? "Bure" : new Intl.NumberFormat("en-TZ", { style: "currency", currency, maximumFractionDigits: 0 }).format(cents / 100);
export const duration = (minutes: number) => `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ""}`;
export function pageHead(title: string, description: string, privatePage = false, pathname?: string, kind = "website") {
  return { meta: [{ title: `${title} | Kileleni` }, { name: "description", content: description }, { property: "og:title", content: `${title} | Kileleni` }, { property: "og:description", content: description }, { property: "og:type", content: kind }, ...(pathname ? [{ property: "og:url", content: `https://kileleni.net${pathname}` }] : []), { name: "twitter:card", content: "summary_large_image" }, ...(privatePage ? [{ name: "robots", content: "noindex, nofollow" }] : [])], ...(pathname ? { links: [{ rel: "canonical", href: `https://kileleni.net${pathname}` }] } : {}) };
}