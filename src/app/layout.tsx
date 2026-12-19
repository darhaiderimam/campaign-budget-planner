import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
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
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="masthead">
          <div className="masthead-inner">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                CB
              </span>
              <span>
                <strong>Campaign Budget Planner</strong>
                <em>media planning</em>
              </span>
            </Link>
            <nav aria-label="Primary">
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
