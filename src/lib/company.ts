/**
 * Who operates kvelpo. Shown in the footer and in the legal pages.
 *
 * Fill in `registrationNumber` (and `vatNumber` if Kvelpo SIA is VAT-registered)
 * as soon as you have them: they only appear once they are set, so nothing
 * made-up is ever published.
 */
export const COMPANY: {
  name: string;
  registrationNumber: string;
  vatNumber: string;
  address: string;
  legalEmail: string;
  privacyEmail: string;
} = {
  name: "Kvelpo SIA",
  /** Latvian company registration number (reģistrācijas numurs), e.g. "40203xxxxxx". */
  registrationNumber: "",
  /** EU VAT number, e.g. "LV40203xxxxxx". Leave empty if not VAT-registered. */
  vatNumber: "",
  address: "\"Melnāji\", Suntažu pagasts, Ogres novads, LV-5060, Latvia",
  legalEmail: "legal@kvelpo.com",
  privacyEmail: "privacy@kvelpo.com",
};

/** "Kvelpo SIA, reg. no. 40203…, VAT no. LV40203…" built from whatever is filled in. */
export function companyIdentityLine(lang: "en" | "lv" = "en"): string {
  const parts: string[] = [COMPANY.name];
  if (COMPANY.registrationNumber) parts.push(`${lang === "lv" ? "reģ. Nr." : "reg. no."} ${COMPANY.registrationNumber}`);
  if (COMPANY.vatNumber) parts.push(`${lang === "lv" ? "PVN reģ. Nr." : "VAT no."} ${COMPANY.vatNumber}`);
  return parts.join(", ");
}

/** Authorities and consumer bodies named in the legal pages. */
export const AUTHORITIES = {
  dataProtection: { name: "Datu valsts inspekcija (Data State Inspectorate)", url: "https://www.dvi.gov.lv" },
  consumerRights: { name: "Patērētāju tiesību aizsardzības centrs (PTAC, Consumer Rights Protection Centre)", url: "https://www.ptac.gov.lv" },
  disputeCommission: { name: "Patērētāju strīdu risināšanas komisija (Consumer Dispute Resolution Commission)", url: "https://www.ptac.gov.lv" },
} as const;
