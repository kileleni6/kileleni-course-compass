import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { publicDb } from "./public-db.server";

export const portfolioKinds = ["shares", "utt", "bonds", "crypto", "project", "app", "extension"] as const;

export const getPortfolio = createServerFn({ method: "GET" }).handler(async () => {
  const { data } = await publicDb().from("portfolio_items").select("*").eq("published", true).order("sort_order");
  return data ?? [];
});
export const portfolioOptions = () => queryOptions({ queryKey: ["portfolio"], queryFn: () => getPortfolio() });

export const getAdminPortfolio = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: ok } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!ok) throw new Error("Administrator access required.");
  const { data } = await context.supabase.from("portfolio_items").select("*").order("sort_order");
  return data ?? [];
});
export const adminPortfolioOptions = () => queryOptions({ queryKey: ["admin-portfolio"], queryFn: () => getAdminPortfolio() });

const item = z.object({
  id: z.guid().optional(), kind: z.enum(portfolioKinds), title: z.string().min(2).max(140), description: z.string().max(2000),
  link_url: z.union([z.url(), z.literal("")]), image_url: z.union([z.url(), z.literal("")]), sort_order: z.number().int(), published: z.boolean(),
});
export const savePortfolioItem = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(item).handler(async ({ data, context }) => {
  const { id, ...rest } = data; const row = { ...rest, link_url: rest.link_url || null, image_url: rest.image_url || null };
  const { error } = id ? await context.supabase.from("portfolio_items").update(row).eq("id", id) : await context.supabase.from("portfolio_items").insert(row);
  if (error) throw new Error("Couldn't save. Administrator access required.");
  return { ok: true };
});
export const deletePortfolioItem = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(z.object({ id: z.guid() })).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("portfolio_items").delete().eq("id", data.id);
  if (error) throw new Error("Couldn't delete.");
  return { ok: true };
});
