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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <div className="border-b border-line bg-panel">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3">
            <Link href="/" className="font-semibold">
              Campaign Budget Planner
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/">Planner</Link>
              <Link href="/methodology">Methodology</Link>
            </nav>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
