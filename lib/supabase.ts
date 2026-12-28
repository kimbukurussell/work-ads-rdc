import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const configured = Boolean(url && key);
export const db = createClient(url || "http://localhost", key || "absent");
export const money = (cents: number, cur: string) => `${(cents / 100).toFixed(2)} ${cur}`;
export const field = "mt-1 block w-full rounded-lg border border-royal/40 bg-transparent p-3";
export const button = "rounded-lg bg-royal px-4 py-3 font-semibold text-white";
