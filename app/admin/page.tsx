"use client";
import { useEffect, useState } from "react";
import { db, money, field, button } from "../../lib/supabase";

export default function Admin() {
  const [ok, setOk] = useState<boolean>();
  const [users, setUsers] = useState<any[]>([]);
  const [rows, setRows] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  async function load() {
    const { data } = await db.rpc("is_admin");
    setOk(data === true);
    if (data !== true) return;
    setUsers((await db.from("profiles").select("*")).data ?? []);
    setRows((await db.from("campaigns").select("*").eq("status", "review")).data ?? []);
  }
  useEffect(() => { load(); }, []);
  const who = (id: string) => users.find(u => u.id === id)?.full_name ?? id;
  async function decide(id: string, yes: boolean) {
    const { error } = await db.rpc("admin_decide", { p_campaign: id, p_approve: yes });
    setMsg(error ? error.message : "Décision enregistrée."); load();
  }
  async function credit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const { error } = await db.rpc("admin_credit", { p_user: f.user, p_amount: Math.round(Number(f.amount) * 100), p_currency: f.currency, p_ref: f.ref });
    setMsg(error ? error.message : "Portefeuille crédité.");
    if (!error) form.reset();
  }
  if (!ok) return <main className="p-6">{ok === false ? "Accès réservé à l’administrateur." : "Chargement…"}</main>;
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-2xl font-bold">Administration</h1>
      <p role="status">{msg}</p>
      <h2 className="mt-6 text-xl font-semibold">Créditer un paiement vérifié</h2>
      <form onSubmit={credit} className="mt-2 space-y-3">
        <label className="block">Client<select name="user" className={field}>{users.map(u => <option key={u.id} value={u.id}>{u.full_name} ({u.phone})</option>)}</select></label>
        <label className="block">Montant<input name="amount" type="number" min="0.01" step="0.01" required className={field} /></label>
        <label className="block">Devise<select name="currency" className={field}><option>USD</option><option>CDF</option></select></label>
        <label className="block">Référence de la transaction<input name="ref" required minLength={4} className={field} /></label>
        <button className={button}>Créditer</button>
      </form>
      <h2 className="mt-8 text-xl font-semibold">Campagnes à valider</h2>
      {rows.length === 0 && <p>Aucune campagne en attente.</p>}
      {rows.map(r => <div key={r.id} className="border-b border-royal/20 py-3">
        <p>{who(r.user_id)} : {r.name}, {r.service}, {money(r.budget_cents, r.currency)}</p>
        <p className="break-words text-sm">{r.link} {r.message}</p>
        <button className={button} onClick={() => decide(r.id, true)}>Approuver et débiter</button>
        <button className="ml-4 underline" onClick={() => decide(r.id, false)}>Refuser</button>
      </div>)}
    </main>
  );
}
