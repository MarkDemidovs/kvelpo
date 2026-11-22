import Link from "next/link";
import LegalPageShell from "~/app/_components/LegalPageShell";
import ModelWithdrawalForm from "~/app/_components/ModelWithdrawalForm";
import type { Metadata } from "next";
import { AUTHORITIES, COMPANY, companyIdentityLine } from "~/lib/company";

export const metadata: Metadata = {
  title: "Lietošanas noteikumi",
  description: "Noteikumi, kas regulē kvelpo lietošanu.",
  alternates: { canonical: "/lv/terms", languages: { lv: "/lv/terms", en: "/terms" } },
};

const h2 = "text-xl font-semibold text-fg mb-4";
const h3 = "font-semibold text-fg mb-2";

export default function TermsPageLv() {
  return (
    <LegalPageShell title="Lietošanas noteikumi" lang="lv" alternateHref="/terms">
          <section>
            <h2 className={h2}>Pēdējo reizi atjaunināts: 2026. gada 22. novembrī</h2>
            <p className="text-sm">
              Šie Lietošanas noteikumi (“Noteikumi”) regulē kvelpo platformas (“Pakalpojums”, “Platforma” vai “Lietotne”) lietošanu. Platformu pārvalda {companyIdentityLine("lv")}, Latvijā reģistrēts uzņēmums ar juridisko adresi {COMPANY.address} (“kvelpo”, “mēs”).
              Piekļūstot kvelpo vai lietojot to, jūs piekrītat šiem Noteikumiem. Ja nepiekrītat kādai Noteikumu daļai, Pakalpojumu lietot nedrīkstat.
            </p>
            <p className="mt-3 text-xs text-dark-muted">Šis ir latviešu valodas teksts. Tas atbilst angļu valodas versijai, kas pieejama saitē “English”.</p>
          </section>

          <section>
            <h2 className={h2}>1. Noteikumu pieņemšana un vecums</h2>
            <div className="space-y-3 text-sm">
              <p>Izveidojot kontu vai lietojot kvelpo, jūs apliecināt, ka esat izlasījis šos Noteikumus, sapratis tos un piekrītat tiem.</p>
              <p>Pakalpojuma lietotājam jābūt vismaz 16 gadus vecam. Pirmoreiz piesakoties, jūs apliecināt, ka jums ir 16 gadi vai vairāk, un norādāt, vai jums ir 18 gadi vai vairāk.</p>
              <p>Lai iegādātos Pro vai Boost, jums jābūt vismaz 18 gadus vecam vai jāsaņem vecāku vai aizbildņa atļauja. To jūs apstiprināt, atzīmējot lodziņu pirms katra pirkuma.</p>
              <p>Ja norādāt, ka jums nav 18 gadu, jūsu kontam pēc noklusējuma tiek ieslēgta funkcija “Pārlūkot privāti” (7.5. punkts).</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>2. Konta atbildība</h2>
            <div className="space-y-3 text-sm">
              <p>Jūs esat atbildīgs par:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>sava konta piekļuves datu konfidencialitātes saglabāšanu;</li>
                <li>visām darbībām, kas notiek jūsu kontā;</li>
                <li>nekavējošu mūs informēšanu par jebkuru neatļautu konta izmantošanu;</li>
                <li>sniegtās informācijas precizitāti un pilnīgumu.</li>
              </ul>
              <p className="mt-4">Mēs varam apturēt vai slēgt kontus, kā aprakstīts 8. punktā.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>3. Pieļaujamā lietošana</h2>
            <div className="space-y-4 text-sm">
              <p>Jūs apņematies lietot Pakalpojumu tikai likumīgiem mērķiem un saskaņā ar šiem Noteikumiem.</p>
              <div>
                <h3 className={h3}>Atļautās darbības:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>veidot un pārvaldīt projektus likumīgiem sadarbības mērķiem;</li>
                  <li>pieteikties projektu lomām, kas atbilst jūsu prasmēm un interesēm;</li>
                  <li>profesionāli sazināties ar citiem lietotājiem;</li>
                  <li>sniegt precīzu informāciju savā profilā un projektu aprakstos.</li>
                </ul>
              </div>
              <div>
                <h3 className={h3}>Aizliegtās darbības:</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>izmantot Pakalpojumu jebkuram nelikumīgam vai neatļautam mērķim;</li>
                  <li>veidot projektus vai saturu, kas ir nelikumīgs, kaitīgs, draudošs, aizskarošs vai diskriminējošs;</li>
                  <li>uzdoties par citu personu vai organizāciju vai sniegt nepatiesu informāciju par piederību;</li>
                  <li>iesaistīties krāpšanā, surogātpastā vai maldinošā darbībā;</li>
                  <li>mēģināt iegūt neatļautu piekļuvi Pakalpojumam vai citu lietotāju kontiem;</li>
                  <li>traucēt Pakalpojuma vai serveru darbību;</li>
                  <li>izplatīt ļaunprogrammatūru vai ļaunprātīgu kodu;</li>
                  <li>sūtīt surogātpastu, nevēlamas reklāmas vai aizskarošus ziņojumus, tostarp tiešos ziņojumus un komandas tērzēšanas ziņojumus;</li>
                  <li>seksuāli, ekspluatējoši vai citādi nepiemēroti sazināties ar personu, par kuru zināt vai domājat, ka tai nav 18 gadu;</li>
                  <li>mēģināt noskaidrot to personu identitāti, kuras izvēlējušās pārlūkot privāti, vai izmantot projektu skatījumu informāciju citam nolūkam, nevis lai sazinātos par projektu;</li>
                  <li>pārkāpt piemērojamos tiesību aktus.</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className={h2}>4. Lietotāju saturs un ziņojumi</h2>
            <div className="space-y-3 text-sm">
              <p>Jūs paturat īpašumtiesības uz saturu, ko ievietojat kvelpo, bet piešķirat mums šādas tiesības:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>visā pasaulē spēkā esošu, neekskluzīvu, bezatlīdzības licenci izmantot, attēlot un izplatīt jūsu saturu Pakalpojuma sniegšanai;</li>
                <li>tiesības mainīt, pielāgot un veidot atvasinātus darbus no jūsu satura, ciktāl tas nepieciešams tehniskai darbībai.</li>
              </ul>
              <p className="mt-4">Jūs apliecināt un garantējat, ka jums pieder visas tiesības uz jūsu saturu vai jums ir nepieciešamās atļaujas šo licenču piešķiršanai.</p>
              <p className="mt-4"><strong>Ziņojumi.</strong> Katram projektam ir komandas tērzēšana tā dalībniekiem, un jebkuri divi dalībnieki var sūtīt viens otram tiešos ziņojumus. Tiešie ziņojumi ir redzami tikai abām sarakstes dalībniecēm vai dalībniekiem. Mēs tos parasti nelasām, bet varam piekļūt tiem, ja tas vajadzīgs Pakalpojuma drošībai, jūsu ziņotās ļaunprātības izmeklēšanai vai likuma izpildei. Ja kāds no sarakstes dalībniekiem dzēš savu kontu, sarakste tiek dzēsta abiem. Lai aizsargātu personas līdz 18 gadu vecumam, jauns tiešais ziņojums starp personu, kurai nav 18 gadu, un personu, kurai ir 18 gadi, var sākties tikai tad, kad abi ir vienā projekta komandā.</p>
            </div>
          </section>

          <section id="moderation">
            <h2 className={h2}>5. Moderācija un ziņošana</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className={h3}>5.1. Uz ko mēs reaģējam</h3>
                <p>Uz saturu un rīcību, kas pārkāpj 3. punktu vai ir nelikumīga. kvelpo komanda var pārskatīt ziņoto saturu vai saturu, par kuru uzzinām citādi, un var labot, paslēpt vai noņemt projektus un citu saturu, brīdināt jūs vai apturēt jūsu kontu.</p>
              </div>
              <div>
                <h3 className={h3}>5.2. Kas lemj</h3>
                <p>Moderācijas lēmumus pieņem kvelpo komandas locekļi. Mēs neizmantojam automatizētas sistēmas, lai izlemtu, vai noņemt saturu vai apturēt kontu. Ziņojumus izskata cilvēks.</p>
              </div>
              <div>
                <h3 className={h3}>5.3. Ziņošana par nelikumīgu vai kaitīgu saturu</h3>
                <p>Ikviens, arī nepierakstījies cilvēks, var ziņot par projektu vai profilu ar pogu “Ziņot”, un par jebko citu, piemēram, ziņojumu, var ziņot, rakstot uz {COMPANY.legalEmail}. Lūdzu, norādiet, kas ir saturs un kāpēc uzskatāt, ka tas ir nelikumīgs vai pārkāpj šos Noteikumus. Mēs apstiprinām, ka esam saņēmuši jūsu ziņojumu (ekrānā, ar paziņojumu, ja esat pierakstījies, un e-pastā, ja norādāt adresi), un paziņojam, kad esam to izskatījuši. Ziņojumi, kas skar nepilngadīgos, tiek izskatīti pirmie.</p>
              </div>
              <div>
                <h3 className={h3}>5.4. Kā mēs paskaidrojam iemeslus</h3>
                <p>Kad mēs labojam, paslēpjam vai noņemam jūsu saturu, vai brīdinām vai apturam jūs, mēs paziņojam, ko izdarījām un kāpēc, lietotnē un e-pastā (apturēta persona nevar pierakstīties, lai to izlasītu lietotnē).</p>
              </div>
              <div>
                <h3 className={h3}>5.5. Kā iesniegt apelāciju</h3>
                <p>Ja uzskatāt, ka lēmums bija nepareizs, varat iesniegt apelāciju 6 mēnešu laikā pēc tam, kad esat par to informēts. Sazinieties ar mums, izmantojot <Link href="/support" className="text-accent-blue hover:underline">atbalsta lapu</Link> vai rakstot uz {COMPANY.legalEmail}, norādiet, par kuru lēmumu ir runa un kāpēc nepiekrītat. Apelāciju izskata komandas loceklis, ja iespējams, cilvēks, kas nebija iesaistīts pirmajā lēmumā. Mēs cenšamies atbildēt 14 dienu laikā un paziņosim rezultātu un iemeslus. Ja kļūdījāmies, lēmumu atceļam (piemēram, atjaunojam saturu vai atceļam apturēšanu).</p>
              </div>
              <div>
                <h3 className={h3}>5.6. Kontaktpunkti</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Iestādēm</strong> (tostarp saskaņā ar ES Digitālo pakalpojumu aktu): {COMPANY.legalEmail}</li>
                  <li><strong>Lietotājiem:</strong> <Link href="/support" className="text-accent-blue hover:underline">atbalsta lapa</Link> un tās saziņas veidlapa vai {COMPANY.legalEmail}</li>
                  <li><strong>Valodas:</strong> latviešu un angļu</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="explore-ordering">
            <h2 className={h2}>6. Kā tiek sakārtots Explore</h2>
            <div className="space-y-3 text-sm">
              <p>Projekti Explore un meklēšanā tiek sakārtoti šādi, sākot no augšas:</p>
              <ol className="list-decimal pl-5 space-y-1">
                <li><strong>Izceltie projekti (Boost).</strong> Projekts, par kura izcelšanu īpašnieks ir samaksājis, tiek rādīts pirmais, kamēr Boost darbojas, ar atzīmi “Sponsorēts”, jo vieta ir apmaksāta.</li>
                <li><strong>Pro prioritāte.</strong> Pēc tam tiek rādīti Pro dalībnieku publicētie projekti pirmajās 30 dienās pēc publicēšanas.</li>
                <li><strong>Visi pārējie</strong> jūsu izvēlētajā secībā: pēc noklusējuma jaunākie vispirms, vecākie vispirms vai pēc atvērto lomu skaita.</li>
              </ol>
              <p>Meklēšana un kategoriju filtrs sašaurina rādīto, bet nemaina iepriekš minēto secību. Katrā grupā secība atbilst jūsu izvēlētajai opcijai, tāpēc visiem pārējiem galvenais faktors ir jaunākie ieraksti. Mēs nepieņemam automatizētus lēmumus par personām ar juridiskām vai līdzīgi būtiskām sekām.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>7. Maksas pakalpojumi un abonementi</h2>
            <div className="space-y-4 text-sm">
              <div>
                <h3 className={h3}>7.1. Plāni un Boost</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li><strong>Free:</strong> līdz 2 aktīviem projektiem, pieteikšanās jebkuram projektam, publisks profils un skaits, cik cilvēku skatījušies jūsu projektus.</li>
                  <li><strong>Pro:</strong> 8 &euro; mēnesī vai 72 &euro; gadā. Ietver neierobežotu projektu skaitu, iespēju redzēt, kas skatījies jūsu projektus (7.5. punkts), “Pro” nozīmīti blakus jūsu vārdam, prioritāru atbalstu, filtrēšanu pēc prasmēm un lomām un jūsu projektu prioritāru vietu Explore pirmajās 30 dienās (6. punkts). Pro nozīmīte tikai rāda, ka jums ir maksas plāns. Tā nenozīmē, ka kvelpo ir pārbaudījis, kas jūs esat.</li>
                  <li><strong>Boost:</strong> vienreizējs maksājums par vienu projektu: 4 &euro; par 7 dienām vai 7 &euro; par 14 dienām. Šajā laikā projekts tiek rādīts Explore un meklēšanas augšgalā ar atzīmi “Sponsorēts”. Ja projekts jau ir izcelts, jaunās dienas tiek pievienotas pēc pašreizējā perioda beigām. Izcelt var tikai publiskus projektus.</li>
                </ul>
                <p className="mt-3">Mēs nesolām nekādu skatījumu, pieteikumu vai komandas biedru skaitu no Pro vai Boost. Funkcijas un cenas var mainīties; aktuālais ir redzams plānu lapā.</p>
              </div>

              <div>
                <h3 className={h3}>7.2. Cenas un nodokļi</h3>
                <p>Cenas ir norādītas eiro un ietver PVN, ja tas ir piemērojams. Kopsumma, ko redzat pirms maksājuma, ir summa, ko maksājat.</p>
              </div>

              <div>
                <h3 className={h3}>7.3. Norēķini, atjaunošana un atcelšana</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Pro atjaunojas automātiski katru mēnesi vai gadu par tajā brīdī spēkā esošo cenu, līdz jūs to atceļat. Pirms maksājuma mēs parādām cenu, atjaunošanas periodu un to, kā atcelt.</li>
                  <li>Atcelt var jebkurā laikā sadaļā Dalība, Pārvaldīt norēķinus. Atcelšana stājas spēkā apmaksātā perioda beigās, un Pro paliek spēkā līdz tam.</li>
                  <li>Ja pārejat starp ikmēneša un ikgadējiem maksājumiem, starpība tiek aprēķināta proporcionāli.</li>
                  <li>Ja mēs mainām plāna cenu, mēs jums par to paziņojam pirms izmaiņu stāšanās spēkā. Jaunā cena tiek piemērota no nākamās atjaunošanas, un līdz tam varat atcelt abonementu.</li>
                  <li>Konta dzēšana nekavējoties atceļ jūsu abonementu. Apmaksātā perioda neizmantotā daļa netiek atmaksāta, ja vien to neprasa likums vai nav piemērojams 7.4. vai 8. punkts.</li>
                  <li>Pēc katra pirkuma jūs saņemat apstiprinājumu par iegādāto, cenu un to, kā atteikties no līguma.</li>
                </ul>
              </div>

              <div id="withdrawal">
                <h3 className={h3}>7.4. Atteikuma tiesības un atmaksas</h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>Ja esat patērētājs ES vai EEZ, jums ir tiesības 14 dienu laikā atteikties no pirkuma, nenorādot iemeslu.</li>
                  <li><strong>Atteikuma poga.</strong> Pro gadījumā sadaļā Dalība vienmēr ir redzama poga “Atteikties no līguma”. 14 dienu laikā pēc Pro iegādes, to nospiežot, jūsu Pro abonements beidzas nekavējoties un mēs atmaksājam maksājuma daļu par laiku, ko neizmantojāt. Tas atšķiras no atcelšanas norēķinu portālā, kas tikai aptur nākamo atjaunošanu.</li>
                  <li>Iegādājoties Pro, jūs lūdzat mūs to sākt nekavējoties. Ja atsakāties 14 dienu laikā, jūs maksājat par līdz tam sniegto pakalpojumu proporcionāli, un mēs atmaksājam pārējo.</li>
                  <li><strong>Boost.</strong> Boost sākas, tiklīdz samaksājat. Pirms maksājuma jūs atzīmējat lodziņu, apstiprinot, ka lūdzat to sākt nekavējoties un ka zaudējat atteikuma tiesības, kad Boost ir pilnībā sniegts. Līdz pilnīgai sniegšanai jūs joprojām varat atteikties un maksāt tikai par jau sniegto laiku; sazinieties ar mums, izmantojot atbalsta lapu vai {COMPANY.legalEmail}.</li>
                  <li>Varat izmantot arī zemāk pievienoto atteikuma veidlapas paraugu vai rakstīt mums jebkurā citā skaidrā veidā, piemēram, e-pastā.</li>
                  <li>Citos gadījumos maksājumi netiek atmaksāti, izņemot gadījumus, kad to prasa likums vai kad mēs paši tā nolemjam, piemēram, ja Boost nestājās spēkā mūsu kļūdas dēļ.</li>
                  <li>Ja izcelts projekts tiek dzēsts, padarīts privāts vai noņemts saskaņā ar 5. punktu, kamēr Boost vēl darbojas, atlikusī Boost daļa netiek atmaksāta, ja vien mēs to nenoņēmām kļūdas dēļ.</li>
                </ul>
              </div>

              <div id="project-views">
                <h3 className={h3}>7.5. Projektu skatījumu informācija</h3>
                <p>Kad pierakstījies cilvēks atver cita publisku projektu, mēs reģistrējam šo apmeklējumu. Tas pēc noklusējuma ir ieslēgts visiem. Katrs projekta īpašnieks redz, cik cilvēku skatījušies projektu. Pro īpašnieki redz arī to, kas skatījies. Persona, kas iestatījumos ieslēgusi “Pārlūkot privāti”, īpašniekam tiek rādīta tikai kā cilvēks ar savu pirmo norādīto prasmi, piemēram, “Kāds ar dizaina prasmēm”, nevis vārdā. “Pārlūkot privāti” pēc noklusējuma ir izslēgts, izņemot kontus personām, kas norādījušas, ka tām nav 18 gadu; šiem kontiem tas ir ieslēgts. Tiesisko pamatu un tiesības iebilst skatiet mūsu Privātuma politikā.</p>
              </div>

              <p>Maksājumus apstrādā Stripe saskaņā ar tā noteikumiem. Mēs nekad neredzam un neglabājam jūsu kartes datus.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>8. Izbeigšana</h2>
            <div className="space-y-3 text-sm">
              <p>Jūs jebkurā laikā varat pārtraukt lietot kvelpo un dzēst savu kontu iestatījumos.</p>
              <p>Mēs varam apturēt vai izbeigt jūsu piekļuvi:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>ja jūs pārkāpjat šos Noteikumus (mēs varam vispirms nosūtīt brīdinājumu lietotnē; nopietnu vai atkārtotu pārkāpumu gadījumā konts var tikt apturēts bez brīdinājuma);</li>
                <li>ja mums tas jādara saskaņā ar likumu vai tiesas vai iestādes rīkojumu, vai lai novērstu drošības risku; vai</li>
                <li>jebkāda cita iemesla dēļ, iepriekš saprātīgi paziņojot, kas būs vismaz 14 dienas.</li>
              </ul>
              <p>Apturēšana (“bans”) jūs izraksta, neļauj pierakstīties un paslēpj jūsu profilu un projektus no citiem lietotājiem. Mēs varam atcelt apturēšanu pēc saviem ieskatiem. Apelāciju varat iesniegt, kā aprakstīts 5.5. punktā.</p>
              <p>Ja mēs izbeidzam vai apturam jūsu kontu un jūs neesat pārkāpis šos Noteikumus, mēs atmaksājam jebkura apmaksātā Pro abonementa vai Boost neizmantoto daļu.</p>
              <p>Kad piekļuve beidzas, beidzas arī tiesības lietot Pakalpojumu. Noteikumi, kas pēc savas būtības paliek spēkā pēc izbeigšanas, paliek spēkā, tostarp īpašumtiesību noteikumi, garantiju atruna un atbildības ierobežojumi.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>9. Intelektuālais īpašums</h2>
            <div className="space-y-3 text-sm">
              <p>Pakalpojums un tā oriģinālais saturs, funkcijas un funkcionalitāte pieder kvelpo un ir aizsargāti ar starptautiskajiem autortiesību, preču zīmju un citiem intelektuālā īpašuma tiesību aktiem.</p>
              <p>Bez mūsu iepriekšējas rakstiskas piekrišanas jūs nedrīkstat mainīt, pavairot, izplatīt, veidot atvasinātus darbus, publiski attēlot vai izpildīt nevienu Pakalpojuma daļu.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>10. Privātums un datu aizsardzība</h2>
            <p className="text-sm">
              Pakalpojuma lietošanu regulē arī mūsu Privātuma politika, kas izskaidro, kā mēs vācam, izmantojam un aizsargājam jūsu personas datus. Lūdzu, izlasiet to. Tajā aprakstīta datu apstrāde un jūsu tiesības.
            </p>
          </section>

          <section>
            <h2 className={h2}>11. Atrunas</h2>
            <div className="space-y-3 text-sm">
              <p>Pakalpojums tiek sniegts “tāds, kāds tas ir” un “kā pieejams”. Ciktāl to pieļauj likums, mēs nesniedzam garantiju, ka:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Pakalpojums darbosies nepārtraukti, droši vai būs pieejams jebkurā laikā vai vietā;</li>
                <li>jebkuras kļūdas vai defekti tiks novērsti;</li>
                <li>Pakalpojums nesatur vīrusus vai citus kaitīgus komponentus.</li>
              </ul>
              <p>Tas neietekmē tiesības, kas jums kā patērētājam ir saskaņā ar likumu.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>12. Atbildības ierobežojums</h2>
            <div className="space-y-3 text-sm">
              <p><strong>Nekas šajos Noteikumos neierobežo atbildību par tīšu darbību, rupju neuzmanību vai tiesībām, kas patērētājiem ir saskaņā ar likumu.</strong></p>
              <p>Ievērojot to un ciktāl to pieļauj likums, kvelpo neatbild par netiešiem, nejaušiem, īpašiem, izrietošiem vai sodoša rakstura zaudējumiem, tostarp peļņas, datu, lietošanas, labas slavas vai citiem nemateriāliem zaudējumiem, kas rodas no:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>jūsu piekļuves Pakalpojumam vai tā lietošanas vai nespējas tam piekļūt vai to lietot;</li>
                <li>jebkuras trešās personas rīcības vai satura Pakalpojumā;</li>
                <li>jebkura satura, kas iegūts no Pakalpojuma.</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className={h2}>13. Zaudējumu atlīdzināšana</h2>
            <p className="text-sm">
              Ja jūs lietojat kvelpo komerciāliem nolūkiem (nevis kā patērētājs), jūs piekrītat atlīdzināt kvelpo prasības, zaudējumus un saprātīgus izdevumus (tostarp juridiskos izdevumus), kas izriet no satura, ko ievietojāt, pārkāpjot likumu vai šos Noteikumus, vai no šo Noteikumu pārkāpuma. Ja esat patērētājs, jūs atbildat tikai tiktāl, ciktāl to paredz likums.
            </p>
          </section>

          <section>
            <h2 className={h2}>14. Piemērojamie tiesību akti un jūsu kā patērētāja tiesības</h2>
            <p className="text-sm">
              Šos Noteikumus regulē Latvijas tiesību akti, neņemot vērā tiesību normu kolīziju. Strīdus izskata Latvijas tiesās. <strong>Ja esat patērētājs, jūs saglabājat savas dzīvesvietas valsts tiesību aktu aizsardzību un varat celt prasības savas valsts tiesās.</strong>
            </p>
          </section>

          <section>
            <h2 className={h2}>15. Sūdzības un strīdu risināšana</h2>
            <div className="space-y-3 text-sm">
              <p>Ja kaut kas noiet greizi, lūdzu, vispirms sazinieties ar mums, izmantojot <Link href="/support" className="text-accent-blue hover:underline">atbalsta lapu</Link> vai {COMPANY.legalEmail}, un mēs mēģināsim to atrisināt.</p>
              <p>Ja esat patērētājs Latvijā un nevaram vienoties, varat vērsties <a href={AUTHORITIES.consumerRights.url} className="text-accent-blue hover:underline" target="_blank" rel="noreferrer">Patērētāju tiesību aizsardzības centrā (PTAC)</a> un tā Patērētāju strīdu risināšanas komisijā. Varat vērsties arī tiesā.</p>
            </div>
          </section>

          <section>
            <h2 className={h2}>16. Noteikumu izmaiņas</h2>
            <p className="text-sm">
              Mēs varam mainīt šos Noteikumus. Par būtiskām izmaiņām mēs paziņojam vismaz 30 dienas iepriekš e-pastā vai lietotnē, pirms tās stājas spēkā, un publicējam atjaunotos Noteikumus šajā lapā. Ja nepiekrītat izmaiņām, varat atcelt abonementu un dzēst kontu pirms to stāšanās spēkā, un mēs atmaksājam jebkura apmaksātā perioda neizmantoto daļu. Ja turpināt lietot Pakalpojumu pēc izmaiņu stāšanās spēkā, jūs piekrītat atjauninātajiem Noteikumiem.
            </p>
          </section>

          <section>
            <h2 className={h2}>17. Pakalpojuma sniedzējs un kontaktinformācija</h2>
            <div className="mt-4 p-4 bg-dark-tertiary rounded-lg">
              <p className="text-sm"><strong>Uzņēmums:</strong> {COMPANY.name}</p>
              {COMPANY.registrationNumber ? <p className="text-sm"><strong>Reģistrācijas numurs:</strong> {COMPANY.registrationNumber}</p> : null}
              {COMPANY.vatNumber ? <p className="text-sm"><strong>PVN reģistrācijas numurs:</strong> {COMPANY.vatNumber}</p> : null}
              <p className="text-sm"><strong>Juridiskā adrese:</strong> {COMPANY.address}</p>
              <p className="text-sm"><strong>E-pasts:</strong> {COMPANY.legalEmail}</p>
            </div>
          </section>

          <section id="model-withdrawal-form">
            <h2 className={h2}>Pielikums: atteikuma tiesību īstenošanas veidlapas paraugs</h2>
            <ModelWithdrawalForm lang="lv" />
          </section>
    </LegalPageShell>
  );
}
