import Link from "next/link";
const services = [
  ["Facebook et Instagram", "Vidéos, Reels, Stories, pages et campagnes vers WhatsApp."],
  ["TikTok et YouTube", "Clips, Shorts et chaînes présentés à de vraies personnes."],
  ["Google", "Sites Internet, prospects et clients."],
  ["SMS marketing", "Messages avec liens, envoyés aux seuls contacts consentants."],
  ["Multi Boost", "Un contenu, plusieurs canaux, un budget réparti."],
];
const faq = [
  ["Garantissez-vous des vues ou des abonnés ?", "Non. Aucun robot ni faux compte. Les résultats dépendent de l’audience et du budget."],
  ["Les vues publicitaires comptent-elles pour la monétisation ?", "Pas nécessairement."],
  ["Quels sont les tarifs ?", "Ils seront publiés avant l’ouverture. Le budget publicitaire et les frais de gestion seront affichés séparément."],
];
export default function Home() {
  return (
    <main>
      <header className="bg-royal px-6 py-20 text-white">
        <div className="mx-auto max-w-4xl">
          <p className="text-xl font-semibold">WORK ADS RDC</p>
          <h1 className="mt-8 text-4xl font-bold sm:text-6xl">Votre visibilité, notre priorité.</h1>
          <p className="mt-4 max-w-xl">De vraies personnes, une audience réelle, sans robots et sans faux abonnés.</p>
          <Link href="/connexion" className="mr-3 mt-8 inline-block rounded-lg bg-white px-5 py-3 font-semibold text-royal">Créer un compte</Link>
          <Link href="/sms" className="mt-8 inline-block rounded-lg bg-white px-5 py-3 font-semibold text-royal">Préparer un SMS</Link>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h2 className="text-2xl font-bold">Services prévus</h2>
        <dl className="mt-4 divide-y divide-royal/20">
          {services.map(([t, d]) => <div key={t} className="grid gap-1 py-4 sm:grid-cols-3"><dt className="font-semibold">{t}</dt><dd className="sm:col-span-2">{d}</dd></div>)}
        </dl>
        <h2 className="mt-12 text-2xl font-bold">Questions fréquentes</h2>
        {faq.map(([q, a]) => <details key={q} className="border-b border-royal/20 py-3"><summary className="cursor-pointer font-medium">{q}</summary><p className="mt-2">{a}</p></details>)}
      </div>
    </main>
  );
}
