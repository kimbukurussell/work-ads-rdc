"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { db, money, field, button } from "../../lib/supabase";

export default function Espace() {
  const [uid, setUid] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [tx, setTx] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  async function load() {
    const { data } = await db.auth.getUser();
    if (!data.user) { location.href = "/connexion"; return; }
    const id = data.user.id;
    setUid(id);
    const c = await db.from("campaigns").select("*").eq("user_id", id).order("created_at", { ascending: false });
    const w = await db.from("wallet_transactions").select("*").eq("user_id", id);
    setRows(c.data ?? []); setTx(w.data ?? []);
    if (c.error || w.error) setMsg((c.error || w.error)!.message);
  }
  useEffect(() => { load(); }, []);
  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const { error } = await db.from("campaigns").insert({
      user_id: uid, status: "review", service: f.service, name: f.name, link: f.link,
      message: f.message, currency: f.currency, budget_cents: Math.round(Number(f.budget) * 100),
    });
    setMsg(error ? error.message : "Campagne envoyée pour validation.");
    if (!error) { form.reset(); load(); }
  }
  const balance = (cur: string) => money(tx.filter(t => t.currency === cur).reduce((a, t) => a + t.amount_cents, 0), cur);
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Mon espace</h1>
      <p className="mt-2">Portefeuille : {balance("USD")} et {balance("CDF")}</p>
      <p className="text-sm">Pour recharger, payez WORK ADS RDC puis envoyez la référence à l’administrateur.</p>
      <h2 className="mt-8 text-xl font-semibold">Nouvelle campagne</h2>
      <form onSubmit={create} className="mt-2 space-y-3">
        <label className="block">Service<select name="service" className={field}>
          {["facebook","instagram","tiktok","youtube","google","whatsapp","sms"].map(s => <option key={s}>{s}</option>)}</select></label>
        <label className="block">Nom<input name="name" required className={field} /></label>
        <label className="block">Lien<input name="link" type="url" className={field} /></label>
        <label className="block">Message ou consignes<textarea name="message" className={field} /></label>
        <label className="block">Budget<input name="budget" type="number" min="1" step="0.01" required className={field} /></label>
        <label className="block">Devise<select name="currency" className={field}><option>USD</option><option>CDF</option></select></label>
        <button className={button}>Envoyer la campagne</button>
      </form>
      <p role="status" className="mt-3">{msg}</p>
      <h2 className="mt-8 text-xl font-semibold">Mes campagnes</h2>
      {rows.length === 0 && <p>Aucune campagne pour le moment.</p>}
      {rows.map(r => <p key={r.id} className="border-b border-royal/20 py-2">{r.name}, {r.service}, {money(r.budget_cents, r.currency)} : {({review:"en attente",approved:"approuvée",rejected:"refusée"} as any)[r.status] ?? r.status}</p>)}
      <Link href="/admin" className="mt-6 inline-block underline">Administration</Link>
      <button className="ml-4 underline" onClick={async () => { await db.auth.signOut(); location.href = "/"; }}>Se déconnecter</button>
    </main>
  );
}
