"use client";

import { useId } from "react";
import { COMPANY } from "~/lib/company";
import type { Lang } from "~/lib/i18n";

/** The EU model withdrawal form (Directive 2011/83/EU, Annex I(B)), filled in for kvelpo. */
export default function ModelWithdrawalForm({ lang = "en" }: { lang?: Lang }) {
  const id = useId();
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
          print: "Drukāt veidlapu",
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
          print: "Print this form",
        };

  // Nothing typed here is sent or stored: the form is for printing or copying into an email.
  return (
    <div className="panel print-form">
      <h2 className="h4">{text.title}</h2>
      <p className="mt-2.5 text-fg-secondary">{text.note}</p>
      <p className="mt-4"><strong>{text.to}</strong> {COMPANY.name}, {COMPANY.address}, {COMPANY.legalEmail}</p>
      <p className="mt-4">{text.body}</p>
      <div className="mt-4 grid gap-4">
        <input aria-label={text.body} className="field" />
        {[text.ordered, text.name, text.address, text.signature, text.date].map((label, index) => (
          <div key={label}>
            <label htmlFor={`${id}-${index}`} className="field-label">{label}</label>
            <input id={`${id}-${index}`} className="field" autoComplete="off" />
          </div>
        ))}
      </div>
      <button type="button" onClick={() => window.print()} className="btn btn-blue mt-5 print:hidden">{text.print}</button>
    </div>
  );
}
