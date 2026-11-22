import Link from "next/link";
import LegalPageShell from "~/app/_components/LegalPageShell";
import type { Metadata } from "next";
import { COMPANY } from "~/lib/company";

export const metadata: Metadata = {
  title: "Sīkdatņu politika",
  description: "Kādas sīkdatnes izmanto kvelpo un kāpēc.",
  alternates: { canonical: "/lv/cookies", languages: { lv: "/lv/cookies", en: "/cookies" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";
const th = "px-3 py-2 text-left font-semibold text-fg";
const td = "px-3 py-2 align-top";

// Nosaukums, veids, nolūks, ilgums, kas iestata.
const items: Array<[string, string, string, string, string]> = [
  ["__session, __client_uat (nosaukumiem var būt piedēklis)", "Sīkdatne", "Uztur jūs pierakstītu un norāda vietnei, vai esat pierakstījies (Clerk pierakstīšanās)", "Sesijas sīkdatne, ko atjauno, kamēr esat pierakstījies; __client_uat līdz 1 gadam", "Clerk, pirmās puses sīkdatne vietnei kvelpo.com"],
  ["__client (un citas Clerk sīkdatnes Clerk pierakstīšanās adresē)", "Sīkdatne", "Clerk pierakstīšanās drošība un sesijas pārvaldība. Reģistrācijas laikā robotu aizsardzība var iestatīt arī īslaicīgu sīkdatni (apmēram 30 minūtes)", "Līdz 1 gadam", "Clerk"],
  ["kvelpo-lang", "Sīkdatne", "Atceras jūsu izvēlēto valodu (angļu vai latviešu). Tiek iestatīta tikai tad, ja noklikšķināt uz valodas pārslēgšanas", "1 gads", "kvelpo, pirmās puses"],
  ["app-consent-status", "Sīkdatne (veca)", "Atcerējās agrāku sīkdatņu joslas izvēli. Mēs to vairs neiestatām un nelasām", "Beidzas pati, ne vēlāk kā 1 gadu pēc iestatīšanas", "kvelpo, pirmās puses"],
  ["kvelpo-theme", "Vietējā krātuve", "Atceras jūsu gaišo, tumšo vai sistēmas motīvu. Paliek jūsu ierīcē un netiek sūtīta mums", "Līdz notīrāt pārlūka datus", "kvelpo, pirmās puses"],
  ["kvelpo-hide-how-it-works", "Vietējā krātuve", "Atceras, ka paslēpāt padomus “kā tas darbojas”. Paliek jūsu ierīcē un netiek sūtīta mums", "Līdz notīrāt pārlūka datus", "kvelpo, pirmās puses"],
  ["Stripe maksājumu sīkdatnes", "Sīkdatne", "Maksājumu drošība un krāpšanas novēršana. Tās iestata Stripe savās apmaksas lapās (checkout.stripe.com), nevis kvelpo.com, un tikai tad, kad dodaties maksāt", "Nosaka Stripe", "Stripe, trešā puse"],
];

export default function CookiesPageLv() {
  return (
    <LegalPageShell title="Sīkdatņu politika" lang="lv" alternateHref="/cookies">
          <section>
            <h2 className={h2}>Pēdējo reizi atjaunināts: 2026. gada 22. novembrī</h2>
            <p className="text-sm">
              Šī Sīkdatņu politika izskaidro, kā kvelpo izmanto sīkdatnes un līdzīgas tehnoloģijas. Tā atbilst Vispārīgajai datu aizsardzības regulai (VDAR) un e-privātuma noteikumiem.
            </p>
            <p className="mt-3 text-xs text-dark-muted">Šis ir latviešu valodas teksts. Tas atbilst angļu valodas versijai, kas pieejama saitē “English”.</p>
          </section>

          <section>
            <h2 className={h2}>1. Mēs izmantojam tikai nepieciešamo un funkcionālo krātuvi</h2>
            <div className="space-y-3 text-sm">
              <p>
                kvelpo izmanto tikai tādas sīkdatnes un pārlūka krātuvi, kas nepieciešamas vietnes darbībai (pierakstīšanās uzturēšana, drošība) vai ko jūs esat lūguši (jūsu motīvs un valoda). Tāpēc mums nav vajadzīga jūsu piekrišana, un mēs <strong>nerādām</strong> sīkdatņu joslu.
              </p>
              <p>
                Mēs neizmantojam analītikas, reklāmas vai mārketinga sīkdatnes, kā arī ierīces pirkstu nospiedumu noteikšanu vai starpvietņu izsekošanu. Lapu skatījumus skaitām anonīmi savos serveros, bez sīkdatnēm vai pārlūka krātuves un neglabājot neko, kas jūs identificē (skatiet mūsu <Link href="/lv/privacy" className="text-accent-blue hover:underline">Privātuma politiku</Link>). Ja kādreiz pievienosim neobligātās sīkdatnes, mēs atjaunināsim šo politiku, vispirms lūgsim jūsu piekrišanu, “Noraidīt” rādīsim tikpat skaidri kā “Pieņemt”, pirms jūsu izvēles neko neobligātu neielādēsim un ļausim atsaukt piekrišanu ar vienu klikšķi <Link href="/consent" className="text-accent-blue hover:underline">Privātuma izvēļu lapā</Link>.
              </p>
            </div>
          </section>

          <section>
            <h2 className={h2}>2. Katra sīkdatne un krātuves atslēga</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-dark-subtle">
                    <th className={th}>Nosaukums</th>
                    <th className={th}>Veids</th>
                    <th className={th}>Nolūks</th>
                    <th className={th}>Ilgums</th>
                    <th className={th}>Kas iestata</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(([name, kind, purpose, duration, by]) => (
                    <tr key={name} className="border-b border-dark-subtle">
                      <td className={`${td} font-mono text-xs`}>{name}</td>
                      <td className={td}>{kind}</td>
                      <td className={td}>{purpose}</td>
                      <td className={td}>{duration}</td>
                      <td className={td}>{by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm">
              Clerk un Stripe ir savas privātuma un sīkdatņu politikas. Mēs neielādējam nekādu Vercel analītikas vai izsekošanas produktu. Mūsu hostinga pakalpojumu sniedzējs Vercel var apstrādāt tehniskos pieprasījumu datus infrastruktūras darbināšanai.
            </p>
          </section>

          <section>
            <h2 className={h2}>3. Sīkdatņu pārvaldība</h2>
            <div className="space-y-3 text-sm">
              <p>Sīkdatnes varat bloķēt vai dzēst pārlūka iestatījumos, bet vietējo krātuvi notīrīt pārlūka vietņu datu iestatījumos. Ja bloķējat pierakstīšanās sīkdatnes, pierakstīties nevarēsiet. Valodu varat mainīt ar pārslēgu lapas kājenē, bet motīvu iestatījumos.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>4. Jūsu tiesības</h2>
            <div className="space-y-3 text-sm">
              <p>Saskaņā ar VDAR varat pieprasīt piekļuvi saviem datiem, to labošanu vai dzēšanu un iebilst pret apstrādi. Ja balstāmies uz piekrišanu, varat to atsaukt jebkurā laikā. Izmantojiet <Link href="/consent" className="text-accent-blue hover:underline">Privātuma izvēļu lapu</Link> vai rakstiet uz {COMPANY.privacyEmail}.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>5. Šīs politikas izmaiņas</h2>
            <p className="text-sm">
              Mēs varam atjaunināt šo Sīkdatņu politiku, lai atspoguļotu izmaiņas mūsu praksē, tehnoloģijās vai juridiskajās prasībās, un, to darot, mainīsim datumu “Pēdējo reizi atjaunināts”.
            </p>
          </section>

          <section>
            <h2 className={h2}>6. Kontaktinformācija</h2>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Uzņēmums:</strong> {COMPANY.name}</p>
              <p className="text-sm"><strong>E-pasts:</strong> {COMPANY.privacyEmail}</p>
              <p className="text-sm"><strong>Adrese:</strong> {COMPANY.address}</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>7. Papildu resursi</h2>
            <div className="flex flex-wrap gap-4">
              <Link href="/lv/privacy" className="btn-secondary !px-4 !py-2 text-sm">
                Privātuma politika
              </Link>
              <Link href="/lv/terms" className="btn-secondary !px-4 !py-2 text-sm">
                Lietošanas noteikumi
              </Link>
              <Link href="/consent" className="btn-secondary !px-4 !py-2 text-sm">
                Privātuma izvēles
              </Link>
            </div>
          </section>
    </LegalPageShell>
  );
}
