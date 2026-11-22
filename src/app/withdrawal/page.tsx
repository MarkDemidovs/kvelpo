import type { Metadata } from "next";
import LegalPageShell from "~/app/_components/LegalPageShell";
import ModelWithdrawalForm from "~/app/_components/ModelWithdrawalForm";
import WithdrawContract from "~/app/_components/WithdrawContract";
import { LangProvider } from "~/app/_components/LangProvider";
import { COMPANY } from "~/lib/company";

export const metadata: Metadata = {
  title: "Right of withdrawal",
  description: "How to withdraw from a kvelpo Pro subscription or Boost within 14 days.",
  alternates: { canonical: "/withdrawal", languages: { lv: "/lv/withdrawal", en: "/withdrawal" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";

export default function WithdrawalPage() {
  return (
    <LegalPageShell title="Right of withdrawal" lang="en" alternateHref="/lv/withdrawal">
      <section className="space-y-3 text-sm">
        <h2 className={h2}>Your 14 days</h2>
        <p>If you are a consumer, you can withdraw from a kvelpo purchase within 14 days without giving a reason.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Pro subscription:</strong> use the button below (or the same button on the Membership page). Pro ends immediately and we refund the part of your payment for the time you did not use. This is different from cancelling in the billing portal, which only stops the next renewal.</li>
          <li><strong>Boost:</strong> a Boost starts as soon as you pay, because you ask us to. You lose the right of withdrawal once it has been fully delivered. Until then, write to us and you pay only for the time already provided.</li>
          <li><strong>By email or on paper:</strong> you can also use the model form below, or any other clear statement, sent to {COMPANY.legalEmail} or {COMPANY.address}.</li>
        </ul>
        <p>We refund within 14 days of receiving your withdrawal, to the payment method you used.</p>
      </section>

      <section>
        <LangProvider lang="en">
          <WithdrawContract />
        </LangProvider>
      </section>

      <section id="model-withdrawal-form">
        <ModelWithdrawalForm lang="en" />
      </section>
    </LegalPageShell>
  );
}
