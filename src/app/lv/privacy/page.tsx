import LegalPageShell from "~/app/_components/LegalPageShell";
import type { Metadata } from "next";
import Link from "next/link";
import { AUTHORITIES, COMPANY, companyIdentityLine } from "~/lib/company";

export const metadata: Metadata = {
  title: "Privātuma politika",
  description: "Kā kvelpo vāc, izmanto un aizsargā jūsu personas datus.",
  alternates: { canonical: "/lv/privacy", languages: { lv: "/lv/privacy", en: "/privacy" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";
const h3 = "font-semibold text-fg mb-2";
const th = "px-3 py-2 text-left font-semibold text-fg";
const td = "px-3 py-2 align-top";

const purposes: Array<[string, string, string]> = [
  ["Konta, profila, projektu, pieteikumu un ziņojumu izveide un darbība", "Līgums (VDAR 6. panta 1. punkta b) apakšpunkts)", "Konta, profila, projektu, pieteikumu un ziņojumu dati"],
  ["Maksājumu pieņemšana, Pro abonementu un Boost pārvaldība, atteikumu un atmaksu apstrāde", "Līgums (6. panta 1. punkta b) apakšpunkts)", "Plāna un norēķinu dati, Stripe identifikatori, Boost un atteikumu ieraksti"],
  ["Grāmatvedības uzskaite par maksājumiem", "Juridisks pienākums (6. panta 1. punkta c) apakšpunkts)", "Boost un atteikumu ieraksti, Stripe maksājumu ieraksti"],
  ["Platformas drošības nodrošināšana, krāpšanas un ļaunprātīgas izmantošanas novēršana", "Leģitīmās intereses (6. panta 1. punkta f) apakšpunkts): lietotāju un pakalpojuma aizsardzība", "Konta un tehniskie dati"],
  ["Ziņojumu izskatīšana un satura moderēšana, tostarp nelikumīga satura", "Juridisks pienākums (6. panta 1. punkta c) apakšpunkts, Digitālo pakalpojumu akts) un leģitīmās intereses (6. panta 1. punkta f) apakšpunkts)", "Ziņojumi, brīdinājumi, apturēšanas, moderācijas žurnāls"],
  ["Komandas tērzēšanu darbība: kas ir katrā tērzēšanā un kā pievienojās, piekļuves līmeņi (īpašnieks, administrators, dalībnieks), uzaicinājumi un pievienošanās pieprasījumi, tērzēšanas nosaukums un apraksts, kā arī jūsu skaņas izslēgšanas un paziņojumu iestatījumi", "Līgums (6. panta 1. punkta b) apakšpunkts)", "Komandas dalība, uzaicinājumi, tērzēšanas iestatījumi, jūsu tērzēšanas izvēles"],
  ["Komandas biedru informēšana, ka esat tiešsaistē sadaļā Ziņas", "Leģitīmās intereses (6. panta 1. punkta f) apakšpunkts): ļaut komandai redzēt, kurš ir klāt. Pārlūkot privāti to paslēpj", "Laiks, kad pēdējo reizi atvērāt Ziņas"],
  ["Projektu īpašnieku informēšana par to, kas skatījies viņu projektus (projektu skatījumu informācija)", "Leģitīmās intereses (6. panta 1. punkta f) apakšpunkts): īpašnieki vēlas zināt, kas interesējas. Jūs varat iebilst, un “Pārlūkot privāti” paslēpj jūsu vārdu", "Projektu skatījumi"],
  ["Projektu sakārtošana Explore, tostarp Boost un Pro prioritāte", "Līgums (6. panta 1. punkta b) apakšpunkts) maksas vietām, leģitīmās intereses (6. panta 1. punkta f) apakšpunkts) pārējam", "Projektu, plānu un Boost dati"],
  ["Lietotnes paziņojumi un iknedēļas kopsavilkums projektu īpašniekiem", "Līgums (6. panta 1. punkta b) apakšpunkts) paziņojumiem par jūsu pieteikumiem un projektiem, leģitīmās intereses (6. panta 1. punkta f) apakšpunkts) iknedēļas kopsavilkumam", "Paziņojumi, skatījumi, pieteikumi"],
  ["Pirkumu apstiprinājumu un moderācijas paziņojumu sūtīšana e-pastā", "Līgums (6. panta 1. punkta b) apakšpunkts) un juridisks pienākums (6. panta 1. punkta c) apakšpunkts)", "Jūsu e-pasta adrese, pirkuma un moderācijas informācija"],
  ["Atbildes uz jūsu atbalsta ziņojumiem", "Līgums (6. panta 1. punkta b) apakšpunkts) vai leģitīmās intereses (6. panta 1. punkta f) apakšpunkts)", "Vārds, e-pasta adrese, ziņojums"],
  ["Pārbaude, vai jūs atbilstat mūsu vecuma prasībām (16+ lietošanai, 18+ vai vecāku atļauja maksājumiem), un nepilngadīgo aizsardzība", "Juridisks pienākums un leģitīmās intereses (6. panta 1. punkta c) un f) apakšpunkts): nepilngadīgo aizsardzība", "Jūsu vecuma apliecinājums"],
  ["Ieraksts par to, ka piekritāt Noteikumiem un Privātuma politikai", "Līgums (6. panta 1. punkta b) apakšpunkts) un leģitīmās intereses (6. panta 1. punkta f) apakšpunkts): pierādīt, kam piekritāt", "Piekrišanas versijas un datums"],
  ["Lapu skatījumu skaitīšana, lai redzētu, kā pakalpojums tiek lietots", "Personas dati netiek glabāti. Tikai anonīmi skaitļi", "Dienas lapu skatījumu kopsummas"],
  ["Neobligātās sīkdatnes", "Piekrišana (6. panta 1. punkta a) apakšpunkts). Pašlaik mēs neizmantojam neobligātās sīkdatnes", "Nav"],
];

export default function PrivacyPageLv() {
  return (
    <LegalPageShell title="Privātuma politika" lang="lv" alternateHref="/privacy">
          <section>
            <h2 className={h2}>Pēdējo reizi atjaunināts: 2026. gada 6. decembrī</h2>
            <p className="text-sm">
              Šī Privātuma politika paskaidro, kā kvelpo (“mēs”) vāc, izmanto un aizsargā jūsu personas datus. Tā atbilst Vispārīgajai datu aizsardzības regulai (VDAR) un Latvijas datu aizsardzības tiesību aktiem.
            </p>
            <p className="mt-3 text-xs text-dark-muted">Šis ir latviešu valodas teksts. Tas atbilst angļu valodas versijai, kas pieejama saitē “English”.</p>
          </section>

          <section>
            <h2 className={h2}>1. Datu pārzinis</h2>
            <p className="text-sm">
              <strong>{companyIdentityLine("lv")}</strong>, reģistrēts Latvijā, adrese {COMPANY.address}, pārvalda kvelpo un ir pārzinis, kas atbild par jūsu personas datiem.
              Jautājumos par privātumu rakstiet uz {COMPANY.privacyEmail}.
            </p>
          </section>

          <section>
            <h2 className={h2}>2. Kādu informāciju mēs vācam</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className={h3}>2.1. Konta informācija</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>E-pasta adrese, vārds, profila attēls un pierakstīšanās veids, ko glabā mūsu pierakstīšanās pakalpojuma sniedzējs Clerk (skatiet 4. punktu)</li>
                  <li>Profila informācija, ko pievienojat kvelpo un ko glabājam savā datubāzē: biogrāfija, prasmes, saites un darba pieredze (amata nosaukumi, organizācijas, vietas, datumi un apraksti, ko pievienojat)</li>
                  <li>Dalības un abonementa dati: jūsu plāns, norēķinu perioda datumi un jūsu Stripe klienta un abonementa identifikatori</li>
                  <li>Ieraksts par katru jūsu iegādāto Boost (projekts, summa un datums) un par jebkuru atteikumu no Pro abonementa. Jūsu kartes datus apstrādā Stripe, un tie mūs nesasniedz</li>
                  <li>Jūsu privātuma iestatījumi, piemēram, vai pārlūkojat privāti</li>
                  <li>Jūsu vecuma apliecinājums: ka jums ir 16 gadi vai vairāk un vai norādījāt, ka jums ir 18 gadi vai vairāk. Mēs nevācam jūsu dzimšanas datumu</li>
                  <li>Ziņojumi, ko sūtāt mums ar atbalsta veidlapu (jūsu vārds, e-pasta adrese, tēma un ziņojums)</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.2. Projektu informācija</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Projektu nosaukumi, apraksti, kategorijas un birkas, tostarp melnraksti, ko redzat tikai jūs</li>
                  <li>Nepieciešamās lomas un pieteikumi</li>
                  <li>Projektu sadarbības dati</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.3. Ziņojumi un aktivitāte</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Ziņojumi, ko sūtāt projektu komandas tērzēšanā, un tiešie ziņojumi citiem dalībniekiem</li>
                  <li>Komandas tērzēšanas dati: kurās komandas tērzēšanās esat, kad un kā pievienojāties (pieteikums, uzaicinājums vai uzaicinājuma saite), jūsu piekļuves līmenis, vai aizgājāt vai tikāt noņemts, uzaicinājumi un pievienošanās pieprasījumi, kā arī katras tērzēšanas nosaukums un apraksts. Jūsu pašu tērzēšanas iestatījumi: skaņas izslēgšana, par kuriem ziņojumiem paziņot un pēdējais izlasītais ziņojums</li>
                  <li>Kad pēdējo reizi atvērāt Ziņas (viens laiks, ko katru reizi pārrakstām), lai komandas biedri redzētu, ka esat tiešsaistē</li>
                  <li>Projektu skatījumi: kad esat pierakstījies un atverat cita publisku projektu, mēs reģistrējam vienu ierakstu par projektu dienā, kas satur projektu, jūsu kontu, datumu, jūsu pirmo norādīto prasmi un to, vai pārlūkojāt privāti. Mēs nereģistrējam nepierakstījušos apmeklētāju skatījumus un nereģistrējam īpašniekus, kas skatās savus projektus. Tas pēc noklusējuma ir ieslēgts visiem</li>
                  <li>Lietotnes paziņojumi par pieteikumiem, lēmumiem par jūsu pieteikumiem un iknedēļas kopsavilkums projektu īpašniekiem</li>
                  <li>Anonīmi lapu skatījumu skaitļi: katru reizi, kad tiek atvērta lapa, mēs pieskaitām vienu dienas skaitītājam šai lapai un, ja bija, vietnei, no kuras apmeklētājs atnāca. Skaitītājs nav saistīts ar jums: mēs nenoglabājam jūsu IP adresi, kontu, sīkdatni vai pārlūka datus. Apmeklētāji, kas sūta Do Not Track vai Global Privacy Control, netiek skaitīti, tāpat kā administrēšanas lapas</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.4. Drošības un moderācijas informācija</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Ziņojumi, ko iesniedzat par projektiem vai profiliem, un ziņojumi, ko citi lietotāji iesniedz par jūsu projektiem vai profilu. Ikviens var ziņot par saturu, nepierakstoties; ja ziņojumā norādāt e-pasta adresi, mēs to izmantojam tikai, lai apstiprinātu saņemšanu un paziņotu rezultātu, un dzēšam, kad ziņojums ir izskatīts</li>
                  <li>Jums nosūtītie brīdinājumi un tas, vai jūsu konts ir apturēts, kopā ar iemeslu</li>
                  <li>Ieraksts par moderācijas darbībām ar jūsu kontu vai saturu (kas izdarīts, kad, kurš kvelpo komandas loceklis un kāpēc)</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>2.5. Tehniskā informācija</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Kad apmeklējat vietni, mūsu hostinga pakalpojumu sniedzējs apstrādā jūsu IP adresi un pārlūka datus, lai piegādātu vietni, un īslaicīgi glabā tehniskos pieprasījumu žurnālus. Mēs neglabājam jūsu IP adresi vai ierīces datus savā datubāzē. Vienīgais izņēmums: kad nepierakstījies apmeklētājs nosūta atbalsta ziņojumu vai ziņojumu par saturu, mēs kopā ar to glabājam IP adreses sāļoto vienvirziena jaucējkodu (to nevar pārvērst atpakaļ adresē), tikai lai ierobežotu, cik daudz ziņojumu viena persona var nosūtīt dienā</li>
                  <li>Sīkdatnes un līdzīgas tehnoloģijas (skatiet mūsu Sīkdatņu politiku)</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={h2}>3. Kāpēc mēs izmantojam jūsu informāciju un tiesiskais pamats</h2>
            <p className="mb-4 text-sm">Katram nolūkam ir savs tiesiskais pamats saskaņā ar VDAR 6. pantu:</p>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-dark-subtle">
                    <th className={th}>Nolūks</th>
                    <th className={th}>Tiesiskais pamats</th>
                    <th className={th}>Dati</th>
                  </tr>
                </thead>
                <tbody>
                  {purposes.map(([purpose, basis, data]) => (
                    <tr key={purpose} className="border-b border-dark-subtle">
                      <td className={td}>{purpose}</td>
                      <td className={td}>{basis}</td>
                      <td className={td}>{data}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p>
                <strong>Projektu skatījumu informācija.</strong> Mēs balstāmies uz leģitīmajām interesēm: projektu īpašnieki pamatoti vēlas zināt, kas interesējas par viņu projektu, lai varētu sazināties, un mēs reģistrējam tikai nepieciešamo (projektu, dienu un to, kas skatījies, vai, ja pārlūkojat privāti, tikai jūsu pirmo prasmi). Jums ir tiesības iebilst (8. punkts). Ja iestatījumos ieslēdzat <strong>Pārlūkot privāti</strong>, īpašnieki nekad neredz jūsu vārdu vai profila saiti. Tas pēc noklusējuma ir izslēgts, izņemot kontus personām, kas norādījušas, ka tām nav 18 gadu; šiem kontiem tas ir ieslēgts. Tas attiecas uz skatījumiem, kas reģistrēti pēc ieslēgšanas.
              </p>
              <p>
                <strong>Piekrišana.</strong> Mēs pašlaik nebalstāmies uz jūsu piekrišanu nevienai apstrādei. Ja kādreiz pievienosim neobligātās sīkdatnes vai līdzīgu, mēs vispirms pajautāsim, un jūs jebkurā laikā varat atsaukt piekrišanu <Link href="/consent" className="text-accent-blue hover:underline">Privātuma izvēļu lapā</Link> tikpat viegli, kā to devāt. Atsaukšana neietekmē apstrādes likumīgumu pirms atsaukuma.
              </p>
            </div>
          </section>

          <section>
            <h2 className={h2}>4. Ar ko mēs kopīgojam datus</h2>
            <div className="space-y-4 text-sm">
              <p>Mēs kopīgojam jūsu datus tikai ar pakalpojumu sniedzējiem, kas palīdz mums darbināt kvelpo (mūsu apstrādātājiem), un mēs tos nepārdodam:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Clerk, Inc.</strong> (ASV): pierakstīšanās un kontu pārvaldība. Clerk glabā jūsu konta un pierakstīšanās datus (e-pasta adrese, vārds, profila attēls, pierakstīšanās veids). Jūsu biogrāfija, prasmes, saites un darba pieredze tiek glabātas mūsu pašu datubāzē, nevis Clerk. Kad dzēšat savu kontu, mēs dzēšam jūs arī Clerk.</li>
                <li><strong>Stripe</strong> (Stripe Payments Europe, Ltd. Īrijā un Stripe, Inc. ASV): maksājumi par Pro abonementiem un Boost, atmaksas un kvītis. Stripe izmanto dažus datus arī saviem nolūkiem, piemēram, krāpšanas novēršanai un juridisko pienākumu pildīšanai, un šajā ziņā darbojas kā neatkarīgs pārzinis. Skatiet <a href="https://stripe.com/privacy" className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">Stripe privātuma politiku</a>.</li>
                <li><strong>Vercel, Inc.</strong> (ASV): hostings. Mūsu lietotne darbojas Frankfurtē, Vācijā (ES); statiskie faili tiek piegādāti caur Vercel globālo tīklu.</li>
                <li><strong>Neon, Inc.</strong> (ASV): datubāzes hostings. Mūsu datubāze darbojas Amazon Web Services ASV austrumu (N. Virdžīnijas) reģionā.</li>
                <li><strong>Zoho</strong>: mūsu e-pasts. Zoho uztur mūsu e-pasta adreses (piemēram, {COMPANY.privacyEmail}), tāpēc tas apstrādā e-pastus, ko sūtāt mums, un e-pastus, ko sūtām jums, piemēram, pirkumu apstiprinājumus un moderācijas paziņojumus.</li>
              </ul>
              <p>Atbalsta ziņojumi, ko sūtāt ar atbalsta veidlapu, tiek glabāti mūsu datubāzē, un mūsu komanda tos lasa administrēšanas iesūtnē. Mēs nenododam tos atsevišķam palīdzības dienesta pakalpojumu sniedzējam.</p>
              <p>Mēs varam izpaust datus arī tad, ja to prasa likums, piemēram, tiesai vai iestādei.</p>
              <div>
                <h3 className={h3}>Informācija, ko redz citi kvelpo lietotāji</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Jūsu publiskais profils un projekti, ko padarāt publiskus, ir redzami citiem dalībniekiem un apmeklētājiem.</li>
                  <li>Projekta, ko skatījāties, īpašnieki redz, ka kāds to skatījies. Ja īpašnieks ir Pro, viņš redz arī jūsu vārdu un datumu. Ja iestatījumos ieslēdzāt <strong>Pārlūkot privāti</strong>, viņi redz tikai jūsu pirmo norādīto prasmi (piemēram, “Kāds ar dizaina prasmēm”), bez vārda vai profila saites.</li>
                  <li>Tiešie ziņojumi ir redzami tikai jums un personai, ar kuru sarakstāties. Komandas tērzēšanas ziņojumi ir redzami attiecīgā projekta dalībniekiem.</li>
                  <li>Komandas tērzēšanas dalībnieki redz cits cita vārdu, lomu projektā, piekļuves līmeni, kad un kā katrs pievienojās un vai viņš ir tiešsaistē. Ja ieslēgts <strong>Pārlūkot privāti</strong>, jūs nekad netiekat rādīts tiešsaistē. Jūsu apraksts un prasmes tur redzamas tikai tad, ja jūsu profils ir publisks.</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={h2}>5. Kā tiek sakārtots Explore</h2>
            <p className="text-sm">
              Projekti Explore tiek sakārtoti, vispirms rādot apmaksātos Boost, tad Pro dalībnieku publicēto projektu pirmās 30 dienas, tad jūsu izvēlēto secību (pēc noklusējuma jaunākie vispirms). Tādēļ jūsu konta veids tiek izmantots, lai sakārtotu to, ko redzat jūs un ko citi redz no jums. Mēs nepieņemam automatizētus lēmumus par personām ar juridiskām vai līdzīgi būtiskām sekām. Sīkāk skatiet <Link href="/lv/terms#explore-ordering" className="text-accent-blue hover:underline">Noteikumos</Link>.
            </p>
          </section>

          <section>
            <h2 className={h2}>6. Starptautiskā datu nosūtīšana</h2>
            <div className="space-y-3 text-sm">
              <p>Daži no mūsu pakalpojumu sniedzējiem atrodas Amerikas Savienotajās Valstīs, tāpēc jūsu dati var tikt nosūtīti ārpus Eiropas Ekonomikas zonas (EEZ). Mēs nodrošinām nosūtīšanas aizsardzību:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Clerk, Stripe un Vercel</strong> balstās uz ES un ASV Datu privātuma ietvaru (Data Privacy Framework), kā rezerves risinājumu izmantojot Eiropas Komisijas standarta līguma klauzulas, ja tās piedāvā (Stripe un Vercel piedāvā).</li>
                <li><strong>Neon</strong> (datubāze, ASV austrumi) ir aptverts ar standarta līguma klauzulām tā datu apstrādes līgumā ar mums.</li>
                <li><strong>Vercel</strong> darbina mūsu lietotni Frankfurtē, Vācijā, tāpēc pieprasījumi tiek apstrādāti ES teritorijā.</li>
              </ul>
              <p>Varat pieprasīt aizsardzības pasākumu kopiju, rakstot uz {COMPANY.privacyEmail}.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>7. Datu glabāšana</h2>
            <div className="space-y-3 text-sm">
              <p>Mēs glabājam jūsu personas datus tikai tik ilgi, cik nepieciešams šajā politikā norādītajiem nolūkiem:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Konta un profila dati:</strong> glabājas, kamēr jūsu konts ir aktīvs</li>
                <li><strong>Projektu dati:</strong> glabājas, līdz dzēšat projektu vai kontu</li>
                <li><strong>Projektu komandas tērzēšanas ziņojumi un pieteikumi:</strong> tiek anonimizēti (atsaistīti no jūsu identitātes) nekavējoties, kad dzēšat savu kontu, nevis dzēsti pavisam, lai otras puses sarakstes vai pieteikumu vēsture paliktu neskarta</li>
                <li><strong>Komandas tērzēšanas dalība, uzaicinājumi un tērzēšanas iestatījumi:</strong> glabājas, kamēr projekts pastāv, un tiek dzēsti kopā ar to. Uzaicinājumi un pievienošanās pieprasījumi tiek dzēsti, kad uz tiem atbildēts vai tie atcelti. Kad dzēšat savu kontu, jūsu tērzēšanas iestatījumi, uzaicinājumi un tiešsaistes laiks tiek dzēsti, bet jūsu dalības ieraksts tiek atsaistīts no jūsu identitātes</li>
                <li><strong>Tiešsaistes laiks:</strong> glabājam tikai jaunāko laiku, ko pārrakstām katru reizi, kad atverat Ziņas, un dzēšam, kad dzēšat savu kontu</li>
                <li><strong>Tiešie ziņojumi:</strong> tiek dzēsti abiem, kad jebkurš no diviem dalībniekiem dzēš savu kontu. Varat arī lūgt mums dzēst sarakstes vēsturi, rakstot uz {COMPANY.privacyEmail}</li>
                <li><strong>Projektu skatījumi:</strong> glabājas, kamēr projekts pastāv. Jūsu veiktie skatījumi tiek dzēsti, kad dzēšat savu kontu, un projekta skatījumi tiek dzēsti kopā ar projektu</li>
                <li><strong>Paziņojumi:</strong> tiek dzēsti automātiski 6 mēnešus pēc izveides vai kad dzēšat savu kontu</li>
                <li><strong>Atbalsta ziņojumi:</strong> tiek dzēsti automātiski 12 mēnešus pēc nosūtīšanas vai kad dzēšat savu kontu</li>
                <li><strong>Ziņojumi par saturu:</strong> tiek dzēsti 12 mēnešus pēc izskatīšanas. Neobligātā e-pasta adrese ziņojumā tiek dzēsta, tiklīdz ziņojums ir izskatīts</li>
                <li><strong>Moderācijas žurnāls:</strong> glabājas līdz 3 gadiem, lai parādītu, kas un kāpēc izdarīts, un tiek atsaistīts no jūsu identitātes, kad dzēšat savu kontu</li>
                <li><strong>Tehniskie pieprasījumu žurnāli:</strong> tos īslaicīgi glabā mūsu hostinga pakalpojumu sniedzējs (no aptuveni stundas līdz dažām dienām atkarībā no plāna). Mēs neglabājam IP adreses vai ierīces datus savā datubāzē, izņemot 2.5. punktā aprakstīto sāļoto jaucējkodu, ko dzēšam kopā ar atbalsta ziņojumu vai ziņojumu, kuram tas pieder</li>
                <li><strong>Anonīmie lapu skatījumu skaitļi:</strong> glabājas kā dienas kopsummas. Tie nesatur personas datus</li>
                <li><strong>Boost un atteikumu ieraksti:</strong> glabājas grāmatvedības vajadzībām līdz 7 gadiem. Kad dzēšat savu kontu, tie tiek atsaistīti no jūsu identitātes</li>
                <li><strong>Piekrišanas un vecuma ieraksti:</strong> tiek dzēsti nekavējoties, kad dzēšat savu kontu</li>
                <li><strong>Maksājumu dati:</strong> tos glabā mūsu maksājumu apstrādātājs Stripe, kā to prasa finanšu regulējums (parasti 7 gadus); mēs paši neglabājam jūsu kartes datus</li>
              </ul>
              <p>Konta dzēšana neatgriezeniski un nekavējoties izdzēš jūsu profilu un projektus un izdzēš jūs no mūsu pierakstīšanās pakalpojuma sniedzēja. Atelpas perioda nav, un to nevar atsaukt. Mūsu datubāzes pakalpojuma sniedzēja veiktās rezerves kopijas tiek dzēstas pēc to ierastā grafika.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>8. Jūsu tiesības</h2>
            <div className="space-y-3 text-sm">
              <p>Saskaņā ar VDAR jums ir šādas tiesības:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Piekļuves tiesības:</strong> pieprasīt savu personas datu kopiju</li>
                <li><strong>Tiesības labot:</strong> pieprasīt neprecīzu datu labošanu</li>
                <li><strong>Tiesības uz dzēšanu:</strong> pieprasīt savu personas datu dzēšanu</li>
                <li><strong>Tiesības uz datu pārnesamību:</strong> pieprasīt savu datu nodošanu</li>
                <li><strong>Tiesības ierobežot apstrādi:</strong> ierobežot, kā mēs izmantojam jūsu datus</li>
                <li><strong>Tiesības iebilst:</strong> iebilst pret apstrādi, kas balstīta uz leģitīmajām interesēm, tostarp pret projektu skatījumu informāciju</li>
                <li><strong>Tiesības atsaukt piekrišanu:</strong> ja balstāmies uz jūsu piekrišanu, varat to atsaukt jebkurā laikā</li>
              </ul>
              <p className="mt-4">Šīs tiesības varat īstenot ar sava profila iestatījumiem vai rakstot uz {COMPANY.privacyEmail}. Mēs atbildam viena mēneša laikā. Iestatījumos jebkurā laikā varat ieslēgt <strong>Pārlūkot privāti</strong>, lai īpašnieki neredzētu jūsu vārdu, kad skatāties viņu projektus.</p>
              <p><strong>Tiesības iesniegt sūdzību.</strong> Ja uzskatāt, ka mēs apstrādājam jūsu datus nelikumīgi, varat iesniegt sūdzību Latvijas uzraudzības iestādei: <a href={AUTHORITIES.dataProtection.url} className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">Datu valsts inspekcijai</a>, {AUTHORITIES.dataProtection.url.replace("https://", "")}. Varat vērsties arī tās ES valsts uzraudzības iestādē, kurā dzīvojat vai strādājat.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>9. Sīkdatnes un izsekošana</h2>
            <div className="space-y-3 text-sm">
              <p>Mēs izmantojam sīkdatnes un līdzīgas tehnoloģijas:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>autentifikācijai un sesijas pārvaldībai;</li>
                <li>jūsu izvēļu, piemēram, motīva un valodas, atcerēšanās.</li>
              </ul>
              <p>Mēs neizmantojam analītikas, reklāmas vai izsekošanas sīkdatnes. Lapu skatījumus skaitām anonīmi savos serveros, bez sīkdatnēm vai pārlūka krātuves (skatiet 2.3. punktu). Pilnu sarakstu skatiet mūsu <Link href="/lv/cookies" className="text-accent-blue hover:underline">Sīkdatņu politikā</Link>.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>10. Datu drošība</h2>
            <p className="text-sm">
              Mēs izmantojam tehniskus un organizatoriskus pasākumus jūsu personas datu aizsardzībai, tostarp šifrētus savienojumus, drošu pierakstīšanos, ko nodrošina Clerk, un piekļuves kontroli, kas ierobežo, kuri komandas locekļi var redzēt personas datus.
              Neviena interneta pārraides metode nav 100% droša. Ja personas datu aizsardzības pārkāpums apdraud jūsu tiesības, mēs 72 stundu laikā paziņojam Datu valsts inspekcijai un bez nepamatotas kavēšanās informējam jūs.
            </p>
          </section>

          <section>
            <h2 className={h2}>11. Bērnu privātums</h2>
            <p className="text-sm">
              Mūsu pakalpojums nav paredzēts bērniem līdz 16 gadu vecumam. Pirmoreiz piesakoties, jūs apliecināt, ka jums ir 16 gadi vai vairāk. Mēs apzināti nevācam personas datus par bērniem līdz 16 gadu vecumam.
              Ja uzzinām par šādu vākšanu, mēs tos dzēsīsim. Personām, kurām nav 18 gadu, pēc noklusējuma ir ieslēgts “Pārlūkot privāti”, un, lai kaut ko pirktu, nepieciešama vecāku vai aizbildņa atļauja.
            </p>
          </section>

          <section>
            <h2 className={h2}>12. Šīs politikas izmaiņas</h2>
            <p className="text-sm">
              Mēs varam laiku pa laikam atjaunināt šo privātuma politiku. Par būtiskām izmaiņām mēs paziņosim lietotnē vai e-pastā un atjaunināsim datumu “Pēdējo reizi atjaunināts” šajā lapā.
            </p>
          </section>

          <section>
            <h2 className={h2}>13. Kontaktinformācija</h2>
            <p className="text-sm">
              Jautājumos par privātumu vai lai īstenotu savas tiesības, sazinieties ar mums:
            </p>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Uzņēmums:</strong> {COMPANY.name}</p>
              {COMPANY.registrationNumber ? <p className="text-sm"><strong>Reģistrācijas numurs:</strong> {COMPANY.registrationNumber}</p> : null}
              <p className="text-sm"><strong>E-pasts:</strong> {COMPANY.privacyEmail}</p>
              <p className="text-sm"><strong>Adrese:</strong> {COMPANY.address}</p>
            </div>
          </section>
    </LegalPageShell>
  );
}
