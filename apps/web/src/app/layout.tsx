import type { Metadata } from "next";
import { Be_Vietnam_Pro, Charm, Josefin_Sans } from "next/font/google";

import { ChatWidget } from "@/components/chat/chat-widget";
import { BackToTop } from "@/components/layout/back-to-top";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { OrganizationData } from "@/components/seo/organization";
import { getContactLinks } from "@/lib/contact-links";
import { SITE_URL } from "@/lib/site-url";
import { getSiteSetting } from "@/lib/strapi/site-setting";
import { toTheme } from "@/lib/theme";

import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
});

const josefin = Josefin_Sans({
  variable: "--font-josefin",
  subsets: ["latin", "vietnamese"],
});

const charm = Charm({
  variable: "--font-charm",
  subsets: ["latin", "vietnamese"],
  weight: "400",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const { brandName, seoTitle, seoDescription } = await getSiteSetting();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seoTitle, template: `%s | ${brandName}` },
    description: seoDescription,
    // Titles, descriptions and the share image are filled in per page by Next.js.
    openGraph: { type: "website", siteName: brandName, locale: "vi_VN" },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const setting = await getSiteSetting();
  const chatContacts = getContactLinks(setting)
    .filter(({ kind }) => kind === "Zalo" || kind === "Điện thoại")
    .map(({ kind, href }) => ({ kind, href }));

  return (
    <html
      lang="vi"
      data-scroll-behavior="smooth"
      data-theme={toTheme(setting.theme)}
      className={`${beVietnam.variable} ${josefin.variable} ${charm.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <OrganizationData setting={setting} />
        <SiteHeader brandName={setting.brandName} />
        <main className="flex-1">{children}</main>
        <SiteFooter setting={setting} />
        <BackToTop />
        <ChatWidget brandName={setting.brandName} contacts={chatContacts} />
      </body>
    </html>
  );
}
