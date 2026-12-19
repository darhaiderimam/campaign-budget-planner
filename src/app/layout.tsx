import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Campaign Budget Planner",
  description:
    "Split a marketing budget across channels and project conversions, revenue, ROAS, and profit.",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="border-b border-line bg-panel">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="font-semibold">
              Campaign Budget Planner
            </Link>
            <nav className="flex gap-4 text-sm" aria-label="Primary">
              <Link href="/">Planner</Link>
              <Link href="/methodology">Methodology</Link>
            </nav>
          </div>
        </div>
        <div id="main" className="flex-1">
          {children}
        </div>
      </body>
    </html>
  );
}
