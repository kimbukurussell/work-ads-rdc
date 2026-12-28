"use client";
import { useState } from "react";
import { db, configured, field, button } from "../../lib/supabase";

export default function Connexion() {
  const [signup, setSignup] = useState(true);
  const [msg, setMsg] = useState("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!configured) return setMsg("La base de données n’est pas encore configurée.");
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const creds = { email: f.email, password: f.password };
    const { data, error } = signup
      ? await db.auth.signUp({ ...creds, options: { data: { full_name: f.name, phone: f.phone } } })
      : await db.auth.signInWithPassword(creds);
    if (error) return setMsg(error.message);
    if (!data.session) return setMsg("Confirmez votre adresse e-mail, puis connectez-vous.");
    location.href = "/espace";
  }
  return (
    <main className="mx-auto max-w-sm p-6">
      <h1 className="text-2xl font-bold">{signup ? "Créer un compte" : "Se connecter"}</h1>
      <form onSubmit={send} className="mt-4 space-y-3">
        {signup && <><label className="block">Nom complet<input name="name" required className={field} /></label>
          <label className="block">Téléphone<input name="phone" required className={field} /></label></>}
        <label className="block">E-mail<input name="email" type="email" required className={field} /></label>
        <label className="block">Mot de passe<input name="password" type="password" minLength={8} required className={field} /></label>
        <button className={button}>{signup ? "Créer mon compte" : "Se connecter"}</button>
      </form>
      <p role="alert" className="mt-3">{msg}</p>
      <button className="mt-3 underline" onClick={() => setSignup(!signup)}>{signup ? "J’ai déjà un compte" : "Créer un compte"}</button>
    </main>
  );
}
