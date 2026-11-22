import { COMPANY } from "~/lib/company";
import type { Lang } from "~/lib/i18n";

/** The EU model withdrawal form (Directive 2011/83/EU, Annex I(B)), filled in for kvelpo. */
export default function ModelWithdrawalForm({ lang = "en" }: { lang?: Lang }) {
  const text =
    lang === "lv"
      ? {
          title: "Atteikuma tiesību īstenošanas veidlapas paraugs",
          note: "(Aizpildiet un nosūtiet šo veidlapu tikai tad, ja vēlaties atteikties no līguma. Varat arī izmantot pogu “Atteikties no līguma” sadaļā Dalība.)",
          to: "Kam:",
          body: "Es ar šo paziņoju, ka atsakos no sava pakalpojuma sniegšanas līguma (kvelpo Pro abonements vai Boost, izvēlieties vajadzīgo):",
          ordered: "Pasūtīts:",
          name: "Patērētāja vārds, uzvārds:",
          address: "Patērētāja adrese:",
          signature: "Patērētāja paraksts (tikai tad, ja veidlapa tiek iesniegta papīra formā):",
          date: "Datums:",
        }
      : {
          title: "Model withdrawal form",
          note: "(Complete and return this form only if you wish to withdraw from the contract. You can also use the “Withdraw from contract” button on the Membership page.)",
          to: "To:",
          body: "I hereby give notice that I withdraw from my contract for the provision of the following service (kvelpo Pro subscription or Boost, delete as appropriate):",
          ordered: "Ordered on:",
          name: "Name of consumer:",
          address: "Address of consumer:",
          signature: "Signature of consumer (only if this form is notified on paper):",
          date: "Date:",
        };

  const line = "mt-3 border-b border-dark-subtle pb-1";

  return (
    <div className="rounded-xl border border-dark-subtle bg-dark-tertiary p-5 text-sm text-fg-secondary">
      <p className="font-semibold text-fg">{text.title}</p>
      <p className="mt-1 text-xs text-dark-muted">{text.note}</p>
      <p className="mt-4">
        <strong className="text-fg">{text.to}</strong> {COMPANY.name}, {COMPANY.address}, {COMPANY.legalEmail}
      </p>
      <p className="mt-3">{text.body}</p>
      <p className={line}>{text.ordered}</p>
      <p className={line}>{text.name}</p>
      <p className={line}>{text.address}</p>
      <p className={line}>{text.signature}</p>
      <p className={line}>{text.date}</p>
    </div>
  );
}
