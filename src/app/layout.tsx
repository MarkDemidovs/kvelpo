import "~/styles/globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import Link from "next/link";

import { type Metadata, type Viewport } from "next";
import { Geist } from "next/font/google";
import TopNav from "./_components/topnav";
import { siteDescription, siteName, siteTagline, siteUrl } from "~/lib/site";
import TermsGate from "./_components/TermsGate";
import { ThemeProvider, themeInitScript } from "./_components/ThemeProvider";
import { InboxProvider } from "./_components/InboxContext";
import BottomTabBar from "./_components/BottomTabBar";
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

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  const text = dictionary[lang];
  // Latvian visitors get the Latvian versions of the legal pages.
  const legalPrefix = lang === "lv" ? "/lv" : "";

  return (
    <ClerkProvider signInUrl="/sign-in" signUpUrl="/sign-up">
      <html lang={lang} suppressHydrationWarning className={`${geist.variable} dark`}>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        </head>
        <body suppressHydrationWarning>
          <ThemeProvider>
          <LangProvider lang={lang}>
          <InboxProvider>
            <TopNav />
            <TermsGate />
            <main className="pt-14">
              {children}
            </main>
            <footer className="border-t border-dark-subtle bg-dark-primary px-4 py-8 text-sm text-fg-secondary sm:px-6 lg:px-8">
              <div className="mx-auto max-w-6xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p>{fill(text.footerRights, { company: COMPANY.name })}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-2">
                    <Link href="/support" className="hover:text-fg">{text.footerSupport}</Link>
                    <Link href={`${legalPrefix}/privacy`} className="hover:text-fg">{text.footerPrivacy}</Link>
                    <Link href={`${legalPrefix}/terms`} className="hover:text-fg">{text.footerTerms}</Link>
                    <Link href={`${legalPrefix}/cookies`} className="hover:text-fg">{text.footerCookies}</Link>
                    <Link href={`${legalPrefix}/withdrawal`} className="hover:text-fg">{text.footerWithdrawal}</Link>
                    <Link href="/consent" className="hover:text-fg">{text.footerChoices}</Link>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-dark-muted">
                  <p>
                    {companyIdentityLine(lang)}. {COMPANY.address}.{" "}
                    <a href={`mailto:${COMPANY.legalEmail}`} className="hover:text-fg">{COMPANY.legalEmail}</a>
                  </p>
                  <LanguageSwitch />
                </div>
              </div>
            </footer>
            <BottomTabBar />
            <AnalyticsBeacon />
          </InboxProvider>
          </LangProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
