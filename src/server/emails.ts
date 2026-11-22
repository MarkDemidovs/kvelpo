import "server-only";
import { COMPANY, companyIdentityLine } from "~/lib/company";
import type { Lang } from "~/lib/i18n";
import { siteUrl } from "~/lib/site";
import { sendEmail } from "~/server/email";

const money = (cents: number | null | undefined, currency: string | null | undefined, lang: Lang): string => {
  if (cents == null || !currency) return "";
  return new Intl.NumberFormat(lang === "lv" ? "lv-LV" : "en-GB", { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);
};

const day = (date: Date, lang: Lang): string =>
  date.toLocaleDateString(lang === "lv" ? "lv-LV" : "en-GB", { year: "numeric", month: "long", day: "numeric" });

export type PurchaseDetails =
  | { kind: "pro"; yearly: boolean; amountTotal: number | null; currency: string | null; renewsOn: Date | null }
  | { kind: "boost"; days: number; projectName: string; amountTotal: number | null; currency: string | null; endsOn: Date };

/** The confirmation every buyer gets: what was bought, the price, the Terms and how to withdraw. */
export async function sendPurchaseConfirmation(to: string, lang: Lang, details: PurchaseDetails): Promise<boolean> {
  const prefix = lang === "lv" ? `${siteUrl}/lv` : siteUrl;
  const price = money(details.amountTotal, details.currency, lang);
  const company = `${companyIdentityLine(lang)}, ${COMPANY.address}`;

  if (lang === "lv") {
    const item =
      details.kind === "pro"
        ? `kvelpo Pro (${details.yearly ? "ikgadējs" : "ikmēneša"} abonements)`
        : `kvelpo Boost, ${details.days} dienas, projektam “${details.projectName}”`;
    const lines = [
      "Paldies par pirkumu kvelpo.",
      "",
      `Ko jūs iegādājāties: ${item}`,
      `Cena: ${price} (ietver PVN, ja tas ir piemērojams)`,
      details.kind === "pro"
        ? `Abonements atjaunojas automātiski ${details.yearly ? "katru gadu" : "katru mēnesi"}${details.renewsOn ? `, nākamā reize: ${day(details.renewsOn, lang)}` : ""}. Atcelt var jebkurā laikā sadaļā Dalība, Pārvaldīt norēķinus: ${siteUrl}/profile/subscription`
        : `Projekts ir izcelts Explore augšgalā līdz ${day(details.endsOn, lang)} ar atzīmi “Sponsorēts”.`,
      "",
      "Atteikuma tiesības",
      details.kind === "pro"
        ? `Jums ir tiesības 14 dienu laikā atteikties no šī līguma, nenorādot iemeslu. Izmantojiet pogu “Atteikties no līguma” sadaļā Dalība (${siteUrl}/profile/subscription): mēs izbeidzam Pro un atmaksājam neizmantoto daļu. Veidlapas paraugs: ${prefix}/withdrawal`
        : `Jūs lūdzāt sākt Boost nekavējoties un apliecinājāt, ka zaudējat atteikuma tiesības, kad Boost ir pilnībā sniegts. Veidlapas paraugs un informācija: ${prefix}/withdrawal`,
      "",
      `Lietošanas noteikumi: ${prefix}/terms`,
      `Privātuma politika: ${prefix}/privacy`,
      "",
      `Jautājumi? Rakstiet uz ${COMPANY.legalEmail}.`,
      company,
    ];
    return sendEmail({ to, subject: "Jūsu kvelpo pirkums", text: lines.join("\n") });
  }

  const item =
    details.kind === "pro"
      ? `kvelpo Pro (${details.yearly ? "yearly" : "monthly"} subscription)`
      : `kvelpo Boost, ${details.days} days, for the project "${details.projectName}"`;
  const lines = [
    "Thank you for your purchase on kvelpo.",
    "",
    `What you bought: ${item}`,
    `Price: ${price} (includes VAT where it applies)`,
    details.kind === "pro"
      ? `Your subscription renews automatically every ${details.yearly ? "year" : "month"}${details.renewsOn ? `, next on ${day(details.renewsOn, lang)}` : ""}. You can cancel any time under Membership, Manage billing: ${siteUrl}/profile/subscription`
      : `Your project is at the top of Explore until ${day(details.endsOn, lang)}, with a "Sponsored" label.`,
    "",
    "Right of withdrawal",
    details.kind === "pro"
      ? `You can withdraw from this contract within 14 days without giving a reason. Use the "Withdraw from contract" button on the Membership page (${siteUrl}/profile/subscription): we end Pro and refund the unused part. Model form: ${prefix}/withdrawal`
      : `You asked us to start the Boost immediately and confirmed that you lose your right of withdrawal once it has been fully delivered. Model form and information: ${prefix}/withdrawal`,
    "",
    `Terms of Service: ${prefix}/terms`,
    `Privacy Policy: ${prefix}/privacy`,
    "",
    `Questions? Write to ${COMPANY.legalEmail}.`,
    company,
  ];
  return sendEmail({ to, subject: "Your kvelpo purchase", text: lines.join("\n") });
}

export type ModerationNotice = {
  action: "ban" | "warn" | "remove";
  reason: string;
  projectName?: string | null;
};

/** The statement of reasons for a suspension, so it reaches people who can no longer sign in. */
export async function sendModerationNotice(to: string, notice: ModerationNotice): Promise<boolean> {
  const what = {
    ban: { en: "Your kvelpo account has been suspended.", lv: "Jūsu kvelpo konts ir apturēts." },
    warn: { en: "You have received a warning from the kvelpo team.", lv: "Jūs esat saņēmis brīdinājumu no kvelpo komandas." },
    remove: { en: "Content of yours has been removed from kvelpo.", lv: "Jūsu saturs ir noņemts no kvelpo." },
  }[notice.action];

  const lines = [
    what.en,
    notice.projectName ? `About: ${notice.projectName}` : "",
    `Reason: ${notice.reason}`,
    "",
    `If you think this was a mistake, you can appeal within 6 months by writing to ${COMPANY.legalEmail} and saying which decision you mean and why you disagree. A member of the team reviews it, and we aim to answer within 14 days. More: ${siteUrl}/terms#moderation`,
    "",
    "-----",
    "",
    what.lv,
    notice.projectName ? `Par: ${notice.projectName}` : "",
    `Iemesls: ${notice.reason}`,
    "",
    `Ja uzskatāt, ka tā ir kļūda, varat iesniegt apelāciju 6 mēnešu laikā, rakstot uz ${COMPANY.legalEmail} un norādot, par kuru lēmumu ir runa un kāpēc nepiekrītat. Apelāciju izskata komandas loceklis, un mēs cenšamies atbildēt 14 dienu laikā. Sīkāk: ${siteUrl}/lv/terms#moderation`,
    "",
    companyIdentityLine("en"),
  ].filter((line, index, all) => line !== "" || all[index - 1] !== "");

  return sendEmail({ to, subject: "kvelpo: moderation decision / moderācijas lēmums", text: lines.join("\n") });
}

/** Confirms to someone who is not signed in that their report arrived. */
export async function sendReportReceived(to: string, target: string): Promise<boolean> {
  return sendEmail({
    to,
    subject: "kvelpo: we received your report / mēs saņēmām jūsu ziņojumu",
    text: [
      `Thank you. We received your report about ${target}. A member of the kvelpo team will review it, and we will email you when we have.`,
      "",
      `Paldies. Mēs saņēmām jūsu ziņojumu par ${target}. kvelpo komandas loceklis to izskatīs, un, kad tas būs izdarīts, mēs jums rakstīsim.`,
      "",
      companyIdentityLine("en"),
    ].join("\n"),
  });
}

/** Tells a reporter (without an account) that their report has been reviewed. */
export async function sendReportResolved(to: string, target: string): Promise<boolean> {
  return sendEmail({
    to,
    subject: "kvelpo: we reviewed your report / mēs izskatījām jūsu ziņojumu",
    text: [
      `We have reviewed your report about ${target} and closed it. Thank you for helping keep kvelpo safe. We can't always share what was decided about other people, but you can write to ${COMPANY.legalEmail} with any questions.`,
      "",
      `Mēs izskatījām jūsu ziņojumu par ${target} un to slēdzām. Paldies, ka palīdzat uzturēt kvelpo drošu. Ne vienmēr varam atklāt, kas izlemts par citām personām, bet jautājumu gadījumā rakstiet uz ${COMPANY.legalEmail}.`,
      "",
      "We have now deleted the email address you gave us. / Jūsu norādīto e-pasta adresi mēs tagad esam dzēsuši.",
      "",
      companyIdentityLine("en"),
    ].join("\n"),
  });
}
