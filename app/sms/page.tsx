"use client";
import { useState } from "react";
import { analyseSms } from "../../lib/sms";

export default function Sms() {
  const [sender, setSender] = useState("WORKADS");
  const [text, setText] = useState("");
  const info = analyseSms(text);
  const field = "mt-1 w-full rounded-lg border border-royal/40 bg-transparent p-3";
  return (
    <main className="mx-auto grid max-w-4xl gap-10 p-6 md:grid-cols-2">
      <section>
        <h1 className="text-2xl font-bold">Préparer un SMS</h1>
        <label className="mt-6 block">Nom de l’expéditeur (11 caractères)
          <input className={field} maxLength={11} value={sender} onChange={e => setSender(e.target.value)} />
        </label>
        <label className="mt-4 block">Message
          <textarea className={field} rows={6} value={text} onChange={e => setText(e.target.value)} />
        </label>
        <p className="mt-2" aria-live="polite">{info.encoding}, {info.units} unités, {info.segments} segment(s) par destinataire</p>
        <p className="mt-4 text-sm">Aperçu seulement : aucun fournisseur SMS n’est configuré, rien n’est envoyé.</p>
      </section>
      <div aria-label="Aperçu sur téléphone" className="mx-auto h-[520px] w-64 overflow-y-auto rounded-[2.5rem] border-8 border-nuit bg-slate-100 p-4 text-nuit dark:border-slate-700">
        <p className="text-center font-semibold">{sender || "Expéditeur"}</p>
        <p className="mt-6 whitespace-pre-wrap break-words rounded-2xl bg-white p-3 text-sm">{text || "Votre message apparaîtra ici."}</p>
      </div>
    </main>
  );
}
