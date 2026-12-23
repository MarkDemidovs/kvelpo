import "~/styles/globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Link from "next/link";

import { type Metadata, type Viewport } from "next";
import { Archivo } from "next/font/google";
import { clerkTheme } from "~/lib/clerkLook";
import TopNav from "./_components/topnav";
import { siteDescription, siteName, siteTagline, siteUrl } from "~/lib/site";
import TermsGate from "./_components/TermsGate";
import { ThemeProvider, themeInitScript } from "./_components/ThemeProvider";
import { InboxProvider } from "./_components/InboxContext";
import AnalyticsBeacon from "./_components/AnalyticsBeacon";
import { LangProvider } from "./_components/LangProvider";
import LanguageSwitch from "./_components/LanguageSwitch";
import { COMPANY, companyIdentityLine } from "~/lib/company";
import { dictionary } from "~/lib/dictionary";
import { fill } from "~/lib/i18n";
import { getLang } from "~/server/lang";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteName}: ${siteTagline}`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  applicationName: siteName,
  openGraph: {
    type: "website",
    siteName,
    url: siteUrl,
    title: `${siteName}: ${siteTagline}`,
    description: siteDescription,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteName}: ${siteTagline}`,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Lets the tab bar pad for the iPhone home indicator (env(safe-area-inset-bottom)).
  viewportFit: "cover",
};

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  const text = dictionary[lang];
  // Latvian visitors get the Latvian versions of the legal pages.
  const legalPrefix = lang === "lv" ? "/lv" : "";

  return (
    <ClerkProvider appearance={clerkTheme} signInUrl="/sign-in" signUpUrl="/sign-up">
      <html lang={lang} data-scroll-behavior="smooth" suppressHydrationWarning className={`${archivo.variable} system`}>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body suppressHydrationWarning>
          <ThemeProvider>
          <LangProvider lang={lang}>
          <InboxProvider>
            <TopNav />
            <TermsGate />
            <div className="shell">{children}</div>
            <footer className="border-t border-[#33405F] bg-[var(--footer)] pb-11 pt-10 text-[16px] leading-relaxed text-[#C6CFE6] [--focus:#FFC83D]">
              <div className="wrap flex flex-wrap justify-between gap-x-10 gap-y-4">
                <div>
                  <p>{fill(text.footerRights, { company: COMPANY.name })}</p>
                  <a href={`mailto:${COMPANY.legalEmail}`} className="hover:text-white">{COMPANY.legalEmail}</a>
                </div>
                <div className="flex flex-wrap content-start gap-x-5.5 gap-y-0.5">
                  {[
                    ["/support", text.footerSupport],
                    [`${legalPrefix}/privacy`, text.footerPrivacy],
                    [`${legalPrefix}/terms`, text.footerTerms],
                    [`${legalPrefix}/cookies`, text.footerCookies],
                    [`${legalPrefix}/withdrawal`, text.footerWithdrawal],
                    ["/consent", text.footerChoices],
                  ].map(([href, label]) => (
                    <Link key={href} href={href!} className="inline-flex min-h-8 items-center hover:text-white">{label}</Link>
                  ))}
                </div>
                <LanguageSwitch />
              </div>
              <p className="wrap mt-4">{companyIdentityLine(lang)}. {COMPANY.address}.</p>
            </footer>
            <AnalyticsBeacon />
          </InboxProvider>
          </LangProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
