import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

// Root metadata: defaults for every page. Pages override or extend it.
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Vercel Daily",
    template: "%s | Vercel Daily",
  },
  description:
    "News and insights for modern web developers. Changelogs, engineering deep dives, customer stories and community updates.",
  openGraph: {
    type: "website",
    siteName: "Vercel Daily",
    title: "Vercel Daily",
    description: "News and insights for modern web developers.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
