import type { Metadata } from "next";
import LegalPageShell from "~/app/_components/LegalPageShell";
import FourteenDays from "~/app/_components/FourteenDays";
import ModelWithdrawalForm from "~/app/_components/ModelWithdrawalForm";
import WithdrawContract from "~/app/_components/WithdrawContract";
import { LangProvider } from "~/app/_components/LangProvider";
import { COMPANY } from "~/lib/company";

export const metadata: Metadata = {
  title: "Atteikuma tiesības",
  description: "Kā 14 dienu laikā atteikties no kvelpo Pro abonementa vai Boost.",
  alternates: { canonical: "/lv/withdrawal", languages: { lv: "/lv/withdrawal", en: "/withdrawal" } },
};

const h2 = "h4 mb-3";

export default function WithdrawalPageLv() {
  return (
    <LegalPageShell title="Jums ir 14 dienas." intro={<FourteenDays label="Četrpadsmit dienas" />} lang="lv" alternateHref="/withdrawal">
      <section className="space-y-3 text-sm">
        <h2 className={h2}>Atteikuma tiesības</h2>
        <p>Ja esat patērētājs, 14 dienu laikā varat atteikties no kvelpo pirkuma, nenorādot iemeslu.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Pro abonements:</strong> izmantojiet pogu zemāk (vai to pašu pogu sadaļā Dalība). Pro beidzas nekavējoties, un mēs atmaksājam maksājuma daļu par laiku, ko neizmantojāt. Tas atšķiras no atcelšanas norēķinu portālā, kas tikai aptur nākamo atjaunošanu.</li>
          <li><strong>Boost:</strong> Boost sākas, tiklīdz samaksājat, jo jūs to lūdzat. Tiesības atteikties tiek zaudētas, kad Boost ir pilnībā sniegts. Līdz tam rakstiet mums, un jūs maksāsiet tikai par jau sniegto laiku.</li>
          <li><strong>E-pastā vai papīra formā:</strong> varat izmantot arī zemāk redzamo veidlapas paraugu vai jebkuru citu skaidru paziņojumu, nosūtot uz {COMPANY.legalEmail} vai {COMPANY.address}.</li>
        </ul>
        <p>Mēs atmaksājam 14 dienu laikā pēc atteikuma saņemšanas, izmantojot to pašu maksāšanas līdzekli.</p>
      </section>

      <section>
        <LangProvider lang="lv">
          <WithdrawContract />
        </LangProvider>
      </section>

      <section id="model-withdrawal-form">
        <ModelWithdrawalForm lang="lv" />
      </section>
    </LegalPageShell>
  );
}
